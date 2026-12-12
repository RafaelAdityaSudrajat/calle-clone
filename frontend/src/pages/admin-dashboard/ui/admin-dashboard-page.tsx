import { useAdminAnalytics } from "@/entities/analytics";
import {
  AnalyticsToolbar,
  useAnalyticsFilters,
} from "@/features/admin-analytics/analytics-filter";
import { getErrorMessage } from "@/shared/api";
import { ErrorState, Skeleton } from "@/shared/ui";
import { AdminKpiGrid } from "@/widgets/admin-kpi-grid";
import { AdminLowStockAlert } from "@/widgets/admin-low-stock-alert";
import { AdminOrderStatusBreakdown } from "@/widgets/admin-order-status-breakdown";
import { AdminRevenueChart } from "@/widgets/admin-revenue-chart";
import { AdminTopProducts } from "@/widgets/admin-top-products";

const DashboardSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Memuat analitik toko"
    className="space-y-6"
  >
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="w-full h-32 rounded-xl" />
      ))}
    </div>
    <div className="grid gap-6 lg:grid-cols-12">
      <Skeleton className="w-full h-80 rounded-xl lg:col-span-8" />
      <Skeleton className="w-full h-80 rounded-xl lg:col-span-4" />
    </div>
    <div className="grid gap-6 lg:grid-cols-12">
      <Skeleton className="w-full h-72 rounded-xl lg:col-span-6" />
      <Skeleton className="w-full h-72 rounded-xl lg:col-span-6" />
    </div>
  </div>
);

export const AdminDashboardPage = () => {
  const { filters, setPeriod, setThreshold } = useAnalyticsFilters();
  const { data, isPending, isFetching, isError, error, refetch } =
    useAdminAnalytics(filters);

  return (
    <main className="px-4 py-8 mx-auto space-y-6 max-w-7xl sm:px-6 lg:px-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-gray-900">
          Dashboard Ringkasan Toko
        </h1>
        <p className="text-sm text-gray-500">
          Pantau performa penjualan bersih, status pemenuhan pesanan, produk
          terlaris, dan peringatan stok menipis.
        </p>
      </header>

      <AnalyticsToolbar
        period={filters.period}
        threshold={filters.low_stock_threshold}
        range={data?.range}
        onChangePeriod={setPeriod}
        onChangeThreshold={setThreshold}
      />

      {isPending ? (
        <DashboardSkeleton />
      ) : isError || !data ? (
        <div className="bg-white border border-gray-200 rounded-xl">
          <ErrorState
            message={getErrorMessage(error)}
            onRetry={() => void refetch()}
          />
        </div>
      ) : (
        <div className="space-y-6">
          <AdminKpiGrid
            kpi={data.kpi}
            period={data.period}
            isFetching={isFetching}
          />

          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <AdminRevenueChart data={data.daily_revenue} />
            </div>
            <div className="lg:col-span-4">
              <AdminOrderStatusBreakdown items={data.status_breakdown} />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <AdminTopProducts products={data.top_products} />
            </div>
            <div className="lg:col-span-6">
              <AdminLowStockAlert
                totalCount={data.low_stock.total_count}
                items={data.low_stock.items}
                threshold={data.low_stock_threshold}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
};