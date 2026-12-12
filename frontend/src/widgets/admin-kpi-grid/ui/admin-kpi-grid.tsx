import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  Minus,
  PackageCheck,
  Receipt,
  ShoppingBag,
} from "lucide-react";
import { Link } from "react-router-dom"; // v7: dari "react-router"
import {
  formatAnalyticsMoney,
  type AdminAnalyticsKpi,
  type AnalyticsPeriod,
} from "@/entities/analytics";
import { cn } from "@/shared/lib/cn";

const PERIOD_LABEL: Record<AnalyticsPeriod, string> = {
  "7d": "7 hari lalu",
  "30d": "30 hari lalu",
  "90d": "90 hari lalu",
};

interface GrowthBadgeProps {
  growthPct: number | null;
  currentNumeric: number;
  periodLabel: string;
}

const GrowthBadge = ({
  growthPct,
  currentNumeric,
  periodLabel,
}: GrowthBadgeProps) => {
  if (growthPct === null) {
    if (currentNumeric > 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <ArrowUpRight className="size-3" aria-hidden="true" />
          Baru vs {periodLabel}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
        <Minus className="size-3" aria-hidden="true" />
        0% vs {periodLabel}
      </span>
    );
  }

  if (growthPct > 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
        <ArrowUpRight className="size-3" aria-hidden="true" />+{growthPct}% vs{" "}
        {periodLabel}
      </span>
    );
  }

  if (growthPct < 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 ring-1 ring-red-200">
        <ArrowDownRight className="size-3" aria-hidden="true" />
        {growthPct}% vs {periodLabel}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
      <Minus className="size-3" aria-hidden="true" />
      0% vs {periodLabel}
    </span>
  );
};

export interface AdminKpiGridProps {
  kpi: AdminAnalyticsKpi;
  period: AnalyticsPeriod;
  isFetching?: boolean;
}

export const AdminKpiGrid = ({
  kpi,
  period,
  isFetching = false,
}: AdminKpiGridProps) => {
  const prevLabel = PERIOD_LABEL[period];
  const revenueNum = Number(kpi.net_revenue.current);
  const aovNum = Number(kpi.average_order_value.current);

  return (
    <section
      aria-label="Ringkasan KPI Utama"
      className={cn(
        "grid gap-4 sm:grid-cols-2 xl:grid-cols-4 transition-opacity",
        isFetching && "opacity-70",
      )}
    >
      {/* 1. Omzet Bersih */}
      <article className="flex flex-col justify-between p-5 space-y-3 bg-white border border-gray-200 rounded-xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-gray-500">Omzet Bersih</p>
          <span className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
            <Banknote className="size-4" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-2xl font-bold tracking-tight text-gray-900">
            {formatAnalyticsMoney(kpi.net_revenue.current)}
          </p>
          <GrowthBadge
            growthPct={kpi.net_revenue.growth_pct}
            currentNumeric={revenueNum}
            periodLabel={prevLabel}
          />
        </div>
      </article>

      {/* 2. Pesanan Lunas */}
      <article className="flex flex-col justify-between p-5 space-y-3 bg-white border border-gray-200 rounded-xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-gray-500">Pesanan Lunas</p>
          <span className="p-2 text-indigo-700 rounded-lg bg-indigo-50">
            <ShoppingBag className="size-4" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-2xl font-bold tracking-tight text-gray-900">
            {kpi.paid_orders.current.toLocaleString("id-ID")}{" "}
            <span className="text-sm font-normal text-gray-500">order</span>
          </p>
          <GrowthBadge
            growthPct={kpi.paid_orders.growth_pct}
            currentNumeric={kpi.paid_orders.current}
            periodLabel={prevLabel}
          />
        </div>
      </article>

      {/* 3. Rata-rata Nilai Order (AOV) */}
      <article className="flex flex-col justify-between p-5 space-y-3 bg-white border border-gray-200 rounded-xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-gray-500">
            Rata-rata Nilai Order
          </p>
          <span className="p-2 rounded-lg bg-sky-50 text-sky-700">
            <Receipt className="size-4" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-2xl font-bold tracking-tight text-gray-900">
            {formatAnalyticsMoney(kpi.average_order_value.current)}
          </p>
          <GrowthBadge
            growthPct={kpi.average_order_value.growth_pct}
            currentNumeric={aovNum}
            periodLabel={prevLabel}
          />
        </div>
      </article>

      {/* 4. Antrean Siap Kirim (Real-time Gudang) */}
      <article className="flex flex-col justify-between p-5 space-y-3 bg-white border border-gray-200 rounded-xl">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-gray-500">Antrean Gudang</p>
          <span className="p-2 rounded-lg bg-amber-50 text-amber-700">
            <PackageCheck className="size-4" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-bold tracking-tight text-gray-900">
              {kpi.fulfillment_queue.total}{" "}
              <span className="text-sm font-normal text-gray-500">aktif</span>
            </p>
            <Link
              to="/admin/orders?status=PAID"
              className="text-xs font-semibold text-gray-900 underline hover:text-gray-600"
            >
              Proses →
            </Link>
          </div>

          <p className="text-[11px] text-gray-600">
            <span className="font-semibold text-emerald-700">
              {kpi.fulfillment_queue.paid_count}
            </span>{" "}
            perlu dikemas ·{" "}
            <span className="font-semibold text-indigo-700">
              {kpi.fulfillment_queue.processing_count}
            </span>{" "}
            siap input resi
          </p>
        </div>
      </article>
    </section>
  );
};