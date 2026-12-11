import {
  PaymentAttemptStatus,
  Prisma,
  type Order,
  type OrderItem,
} from "../../generated/prisma";
import { prisma } from "../../lib/prisma";
import { toMoneyString } from "../cart/money";
import { toOrderWithPaymentDetailDto } from "../payments/payment.service"; // BARU
import { OrderErrors } from "./order.errors";
import type { CancelOrderInput, ListOrdersQuery } from "./order.schema"; // BARU
import type {
  OrderDetailDto,
  OrderListDto,
  OrderSummaryDto,
} from "./order.dto";

// BARU: Helper lock baris Order (mencegah race condition antara pay, cancel, dan expiry)
async function lockOrderRow(
  tx: Prisma.TransactionClient,
  orderId: string,
): Promise<void> {
  await tx.$queryRaw`
    SELECT id
    FROM "Order"
    WHERE id = ${orderId}
    FOR UPDATE
  `;
}

// BARU: Helper internal pembatalan order + pemulihan stok varian (wajib dipanggil dalam transaksi terkunci)
async function cancelLockedOrderAndRestoreStock(
  tx: Prisma.TransactionClient,
  order: Order & { items: OrderItem[] },
  options: {
    cancelReason: string;
    paymentAttemptStatus: Extract<
      PaymentAttemptStatus,
      "CANCELLED" | "EXPIRED"
    >;
  },
): Promise<void> {
  const now = new Date();

  await tx.order.update({
    where: { id: order.id },
    data: {
      status: "CANCELLED",
      cancelledAt: now,
      cancelReason: options.cancelReason,
    },
  });

  await tx.payment.updateMany({
    where: { orderId: order.id, status: "PENDING" },
    data: { status: options.paymentAttemptStatus },
  });

  // Urutkan berdasarkan productVariantId ASC agar urutan lock baris konsisten (anti-deadlock)
  const sortedItems = [...order.items].sort((a, b) =>
    a.productVariantId.localeCompare(b.productVariantId),
  );

  for (const item of sortedItems) {
    await tx.productVariant.update({
      where: { id: item.productVariantId },
      data: { stock: { increment: item.quantity } },
    });
  }
}

export async function getOrdersService(
  userId: string,
  query: ListOrdersQuery,
): Promise<OrderListDto> {
  const { page, limit, status } = query;
  const skip = (page - 1) * limit;

  const where = {
    userId,
    ...(status ? { status } : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take: limit,
      select: {
        id: true,
        status: true,
        paymentStatus: true,
        courier: true,
        trackingNumber: true,
        totalAmount: true,
        expiresAt: true, // BARU
        paidAt: true,
        createdAt: true,
        _count: { select: { items: true } },
      },
    }),
  ]);

  const orders: OrderSummaryDto[] = rows.map((o) => ({
    id: o.id,
    status: o.status,
    payment_status: o.paymentStatus,
    courier: o.courier,
    tracking_number: o.trackingNumber,
    total_amount: toMoneyString(o.totalAmount),
    total_items: o._count.items,
    expires_at: o.expiresAt.toISOString(), // BARU
    created_at: o.createdAt.toISOString(),
    paid_at: o.paidAt ? o.paidAt.toISOString() : null,
  }));

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      total_pages: totalPages,
    },
  };
}

export async function getOrderByIdService(
  userId: string,
  orderId: string,
): Promise<OrderDetailDto> {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      items: { orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "desc" } }, // BARU
    },
  });

  if (!order) {
    throw OrderErrors.notFound();
  }

  // BARU: Lazy Expiration — jika PENDING_PAYMENT dan melewati expiresAt, hanguskan & pulihkan stok
  if (order.status === "PENDING_PAYMENT" && order.expiresAt <= new Date()) {
    return prisma.$transaction(async (tx) => {
      await lockOrderRow(tx, order.id);

      const lockedOrder = await tx.order.findFirst({
        where: { id: order.id, userId },
        include: {
          items: { orderBy: { createdAt: "asc" } },
          payments: { orderBy: { createdAt: "desc" } },
        },
      });

      if (!lockedOrder) {
        throw OrderErrors.notFound();
      }

      // Guard ulang setelah lock: bisa jadi webhook PAID baru saja masuk tepat sebelum lock didapat
      if (
        lockedOrder.status === "PENDING_PAYMENT" &&
        lockedOrder.expiresAt <= new Date()
      ) {
        await cancelLockedOrderAndRestoreStock(tx, lockedOrder, {
          cancelReason: "PAYMENT_EXPIRED",
          paymentAttemptStatus: "EXPIRED",
        });

        const refreshed = await tx.order.findUniqueOrThrow({
          where: { id: lockedOrder.id },
          include: {
            items: { orderBy: { createdAt: "asc" } },
            payments: { orderBy: { createdAt: "desc" } },
          },
        });
        return toOrderWithPaymentDetailDto(refreshed);
      }

      return toOrderWithPaymentDetailDto(lockedOrder);
    });
  }

  return toOrderWithPaymentDetailDto(order);
}

// BARU: POST /orders/:orderId/cancel — Pembatalan mandiri oleh pembeli saat PENDING_PAYMENT
export async function cancelOrderService(
  userId: string,
  orderId: string,
  input: CancelOrderInput = {},
): Promise<OrderDetailDto> {
  return prisma.$transaction(async (tx) => {
    const candidate = await tx.order.findFirst({
      where: { id: orderId, userId },
      select: { id: true },
    });

    if (!candidate) {
      throw OrderErrors.notFound();
    }

    await lockOrderRow(tx, candidate.id);

    const order = await tx.order.findFirst({
      where: { id: candidate.id, userId },
      include: {
        items: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!order) {
      throw OrderErrors.notFound();
    }

    if (order.status !== "PENDING_PAYMENT") {
      throw OrderErrors.cannotBeCancelled();
    }

    const isAlreadyExpired = order.expiresAt <= new Date();

    await cancelLockedOrderAndRestoreStock(tx, order, {
      cancelReason: isAlreadyExpired
        ? "PAYMENT_EXPIRED"
        : (input.reason ?? "Cancelled by buyer"),
      paymentAttemptStatus: isAlreadyExpired ? "EXPIRED" : "CANCELLED",
    });

    const updatedOrder = await tx.order.findUniqueOrThrow({
      where: { id: order.id },
      include: {
        items: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "desc" } },
      },
    });

    return toOrderWithPaymentDetailDto(updatedOrder);
  });
}

// BARU: Dipanggil oleh background sweep worker setiap 5 menit (maks. 50 order per batch)
export async function expireOverdueOrdersBatch(
  batchSize = 50,
): Promise<{ scanned: number; expiredCount: number }> {
  const overdueCandidates = await prisma.order.findMany({
    where: {
      status: "PENDING_PAYMENT",
      expiresAt: { lte: new Date() },
    },
    orderBy: { expiresAt: "asc" },
    take: batchSize,
    select: { id: true },
  });

  let expiredCount = 0;

  // Satu transaksi pendek per order agar row lock hanya berlangsung beberapa milidetik
  for (const { id } of overdueCandidates) {
    const didExpire = await prisma.$transaction(async (tx) => {
      await lockOrderRow(tx, id);

      const order = await tx.order.findUnique({
        where: { id },
        include: { items: { orderBy: { createdAt: "asc" } } },
      });

      if (
        !order ||
        order.status !== "PENDING_PAYMENT" ||
        order.expiresAt > new Date()
      ) {
        return false;
      }

      await cancelLockedOrderAndRestoreStock(tx, order, {
        cancelReason: "PAYMENT_EXPIRED",
        paymentAttemptStatus: "EXPIRED",
      });

      return true;
    });

    if (didExpire) {
      expiredCount++;
    }
  }

  return { scanned: overdueCandidates.length, expiredCount };
}
