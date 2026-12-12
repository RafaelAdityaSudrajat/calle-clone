import { OrderStatus, PaymentStatus, Prisma } from "../../generated/prisma";
import { prisma } from "../../lib/prisma";
import type { GetAdminAnalyticsQuery } from "./admin-analytics.schema";
import type {
  AdminAnalyticsDto,
  AnalyticsPeriod,
  DailyRevenuePointDto,
  OrderStatusBreakdownItemDto,
  TopSellingProductDto,
} from "./admin-analytics.dto";

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_LOW_STOCK_ITEMS = 25;

const PERIOD_DAYS: Record<AnalyticsPeriod, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

const VALID_REVENUE_STATUSES: OrderStatus[] = [
  OrderStatus.PAID,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

const ALL_ORDER_STATUSES_PIPELINE: OrderStatus[] = [
  OrderStatus.PENDING_PAYMENT,
  OrderStatus.PAID,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

// ── Timezone & Accounting Helpers ────────────────────────────────

function toWibDateString(utcDate: Date): string {
  return new Date(utcDate.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

function addDaysToWibDate(wibDateStr: string, deltaDays: number): string {
  const baseUtc = new Date(`${wibDateStr}T00:00:00.000Z`);
  const shifted = new Date(baseUtc.getTime() + deltaDays * DAY_MS);
  return shifted.toISOString().slice(0, 10);
}

function buildWibPeriodWindows(
  period: AnalyticsPeriod,
  now: Date = new Date(),
) {
  const days = PERIOD_DAYS[period];
  const todayWib = toWibDateString(now);

  const currentFromWib = addDaysToWibDate(todayWib, -(days - 1));
  const currentToWib = todayWib;

  const prevFromWib = addDaysToWibDate(todayWib, -(2 * days - 1));
  const prevToWib = addDaysToWibDate(todayWib, -days);

  return {
    days,
    currentFromWib,
    currentToWib,
    currentStartUtc: new Date(`${currentFromWib}T00:00:00.000+07:00`),
    currentEndUtc: new Date(`${currentToWib}T23:59:59.999+07:00`),
    prevStartUtc: new Date(`${prevFromWib}T00:00:00.000+07:00`),
    prevEndUtc: new Date(`${prevToWib}T23:59:59.999+07:00`),
  };
}

function toFixedMoney(
  value: Prisma.Decimal | string | number | null | undefined,
): string {
  const num = Number(value ?? 0);
  return Number.isFinite(num) ? num.toFixed(2) : "0.00";
}

function computeGrowthPct(current: number, previous: number): number | null {
  if (previous === 0) {
    return current > 0 ? null : 0;
  }
  const rawPct = ((current - previous) / previous) * 100;
  return Math.round(rawPct * 10) / 10;
}

// ── Raw Query Types ──────────────────────────────────────────────

type DailyRevenueRow = {
  day: string;
  revenue: string;
  orders_count: number;
};

// ── Main Analytics Service ───────────────────────────────────────

export async function getAdminAnalyticsService(
  query: GetAdminAnalyticsQuery,
): Promise<AdminAnalyticsDto> {
  const { period, low_stock_threshold } = query;
  const win = buildWibPeriodWindows(period);

  const validCurrentOrderWhere: Prisma.OrderWhereInput = {
    paymentStatus: PaymentStatus.PAID,
    status: { in: VALID_REVENUE_STATUSES },
    paidAt: {
      gte: win.currentStartUtc,
      lte: win.currentEndUtc,
    },
  };

  const validPrevOrderWhere: Prisma.OrderWhereInput = {
    paymentStatus: PaymentStatus.PAID,
    status: { in: VALID_REVENUE_STATUSES },
    paidAt: {
      gte: win.prevStartUtc,
      lte: win.prevEndUtc,
    },
  };

  const lowStockWhere: Prisma.ProductVariantWhereInput = {
    stock: { lte: low_stock_threshold },
    product: { status: "ACTIVE" },
  };

  const [
    currentAgg,
    prevAgg,
    statusGroups,
    dailyRows,
    soldByVariantRows,
    lowStockTotalCount,
    lowStockVariants,
  ] = await Promise.all([
    // 1. Agregasi KPI periode aktif
    prisma.order.aggregate({
      where: validCurrentOrderWhere,
      _sum: { totalAmount: true },
      _count: { _all: true },
    }),

    // 2. Agregasi KPI periode pembanding
    prisma.order.aggregate({
      where: validPrevOrderWhere,
      _sum: { totalAmount: true },
      _count: { _all: true },
    }),

    // 3. Distribusi status seluruh pesanan
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),

    // 4. Deret pendapatan harian dalam zona waktu Asia/Jakarta (WIB)
    prisma.$queryRaw<DailyRevenueRow[]>`
      SELECT
        TO_CHAR("paidAt" AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS day,
        COALESCE(SUM("totalAmount"), 0)::text AS revenue,
        COUNT(*)::int AS orders_count
      FROM "Order"
      WHERE "paymentStatus"::text = 'PAID'
        AND "status"::text IN ('PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED')
        AND "paidAt" >= ${win.currentStartUtc}
        AND "paidAt" <= ${win.currentEndUtc}
      GROUP BY day
      ORDER BY day ASC
    `,

    // 5. Agregasi penjualan per varian (type-safe mengikuti @map schema.prisma)
    prisma.orderItem.groupBy({
      by: ["productVariantId"],
      where: {
        order: validCurrentOrderWhere,
      },
      _sum: {
        quantity: true,
        subtotal: true,
      },
    }),

    // 6. Total varian produk ACTIVE yang menyentuh batas stok menipis
    prisma.productVariant.count({
      where: lowStockWhere,
    }),

    // 7. Daftar varian stok menipis (stock = 0 / habis selalu di posisi teratas)
    prisma.productVariant.findMany({
      where: lowStockWhere,
      orderBy: [{ stock: "asc" }, { updatedAt: "asc" }],
      take: MAX_LOW_STOCK_ITEMS,
      select: {
        id: true,
        sku: true,
        color: true,
        size: true,
        stock: true,
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
  ]);

  // ── Hitung KPI & Growth Delta ──────────────────────────────────
  const currentRevenueNum = Number(currentAgg._sum.totalAmount ?? 0);
  const prevRevenueNum = Number(prevAgg._sum.totalAmount ?? 0);

  const currentPaidOrders = currentAgg._count._all;
  const prevPaidOrders = prevAgg._count._all;

  const currentAovNum =
    currentPaidOrders > 0 ? currentRevenueNum / currentPaidOrders : 0;
  const prevAovNum = prevPaidOrders > 0 ? prevRevenueNum / prevPaidOrders : 0;

  // ── Distribusi Status & Antrean Siap Kirim ─────────────────────
  const statusCountMap = new Map<OrderStatus, number>();
  for (const row of statusGroups) {
    statusCountMap.set(row.status, row._count._all);
  }

  const paidQueueCount = statusCountMap.get(OrderStatus.PAID) ?? 0;
  const processingQueueCount = statusCountMap.get(OrderStatus.PROCESSING) ?? 0;

  const status_breakdown: OrderStatusBreakdownItemDto[] =
    ALL_ORDER_STATUSES_PIPELINE.map((status) => ({
      status,
      count: statusCountMap.get(status) ?? 0,
    }));

  // ── Zero-Filling Daily Revenue Series ──────────────────────────
  const dailyMap = new Map<string, DailyRevenueRow>();
  for (const row of dailyRows) {
    dailyMap.set(row.day, row);
  }

  const daily_revenue: DailyRevenuePointDto[] = [];
  for (let i = 0; i < win.days; i += 1) {
    const dateStr = addDaysToWibDate(win.currentFromWib, i);
    const matched = dailyMap.get(dateStr);

    daily_revenue.push({
      date: dateStr,
      revenue: matched ? toFixedMoney(matched.revenue) : "0.00",
      orders_count: matched ? Number(matched.orders_count) : 0,
    });
  }

  // ── Top 5 Products (Agregasi per Product dari groupBy varian) ──
  const variantIds = soldByVariantRows.map((row) => row.productVariantId);
  const variantsWithProduct =
    variantIds.length > 0
      ? await prisma.productVariant.findMany({
          where: { id: { in: variantIds } },
          select: {
            id: true,
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        })
      : [];

  const variantToProductMap = new Map(
    variantsWithProduct.map((v) => [v.id, v.product]),
  );

  const productSalesMap = new Map<
    string,
    {
      product_id: string;
      product_name: string;
      product_slug: string;
      units_sold: number;
      revenue: number;
    }
  >();

  for (const row of soldByVariantRows) {
    const product = variantToProductMap.get(row.productVariantId);
    if (!product) continue;

    const units = Number(row._sum.quantity ?? 0);
    const rev = Number(row._sum.subtotal ?? 0);

    const existing = productSalesMap.get(product.id);
    if (existing) {
      existing.units_sold += units;
      existing.revenue += rev;
    } else {
      productSalesMap.set(product.id, {
        product_id: product.id,
        product_name: product.name,
        product_slug: product.slug,
        units_sold: units,
        revenue: rev,
      });
    }
  }

  const top_products: TopSellingProductDto[] = Array.from(
    productSalesMap.values(),
  )
    .sort((a, b) => b.units_sold - a.units_sold || b.revenue - a.revenue)
    .slice(0, 5)
    .map((item) => ({
      product_id: item.product_id,
      product_name: item.product_name,
      product_slug: item.product_slug,
      units_sold: item.units_sold,
      revenue: toFixedMoney(item.revenue),
    }));

  return {
    period,
    low_stock_threshold,
    range: {
      from: win.currentFromWib,
      to: win.currentToWib,
      timezone: "Asia/Jakarta",
    },
    kpi: {
      net_revenue: {
        current: toFixedMoney(currentRevenueNum),
        previous: toFixedMoney(prevRevenueNum),
        growth_pct: computeGrowthPct(currentRevenueNum, prevRevenueNum),
      },
      paid_orders: {
        current: currentPaidOrders,
        previous: prevPaidOrders,
        growth_pct: computeGrowthPct(currentPaidOrders, prevPaidOrders),
      },
      average_order_value: {
        current: toFixedMoney(currentAovNum),
        previous: toFixedMoney(prevAovNum),
        growth_pct: computeGrowthPct(currentAovNum, prevAovNum),
      },
      fulfillment_queue: {
        total: paidQueueCount + processingQueueCount,
        paid_count: paidQueueCount,
        processing_count: processingQueueCount,
      },
    },
    daily_revenue,
    status_breakdown,
    top_products,
    low_stock: {
      total_count: lowStockTotalCount,
      items: lowStockVariants.map((v) => ({
        variant_id: v.id,
        product_id: v.product.id,
        product_name: v.product.name,
        sku: v.sku,
        color: v.color,
        size: v.size,
        stock: v.stock,
      })),
    },
  };
}
