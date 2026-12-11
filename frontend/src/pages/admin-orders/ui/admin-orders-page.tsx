import { useAdminOrders } from "@/entities/order";
import { ExportOrdersCsvButton } from "@/features/admin-order/export-orders";
import {
  AdminOrderFilterToolbar,
  useAdminOrderFilters,
} from "@/features/admin-order/order-filter";
import { getErrorMessage } from "@/shared/api";
import { ErrorState } from "@/shared/ui";
import {
  AdminOrderTable,
  AdminOrderTableSkeleton,
} from "@/widgets/admin-order-table";

export const AdminOrdersPage = () => {
  const { filters, setFilters, setPage, resetFilters, hasActiveFilter } =
    useAdminOrderFilters(15);

  const { data, isPending, isFetching, isError, error, refetch } =
    useAdminOrders(filters);

  return (
    <main className="px-4 py-8 mx-auto space-y-6 max-w-7xl sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Manajemen Pesanan
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Pantau pesanan masuk, proses pengemasan, input resi pengiriman, dan
            ekspor laporan transaksi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {data && (
            <p className="text-xs font-medium text-gray-500">
              Total:{" "}
              <span className="font-semibold text-gray-900">
                {data.pagination.total}
              </span>{" "}
              pesanan
            </p>
          )}

          <ExportOrdersCsvButton
            filters={{
              status: filters.status,
              payment_status: filters.payment_status,
              date_from: filters.date_from,
              date_to: filters.date_to,
              search: filters.search,
            }}
            disabled={isPending || (data?.pagination.total ?? 0) === 0}
          />
        </div>
      </header>

      <AdminOrderFilterToolbar
        status={filters.status}
        paymentStatus={filters.payment_status}
        dateFrom={filters.date_from}
        dateTo={filters.date_to}
        search={filters.search}
        onChangeFilters={setFilters}
      />

      {isPending ? (
        <AdminOrderTableSkeleton />
      ) : isError || !data ? (
        <div className="bg-white border border-gray-200 rounded-xl">
          <ErrorState
            message={getErrorMessage(error)}
            onRetry={() => void refetch()}
          />
        </div>
      ) : (
        <AdminOrderTable
          orders={data.orders}
          pagination={data.pagination}
          isFetching={isFetching}
          hasActiveFilter={hasActiveFilter}
          onPageChange={setPage}
          onResetFilters={resetFilters}
        />
      )}
    </main>
  );
};