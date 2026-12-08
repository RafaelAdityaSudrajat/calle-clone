import type { ReactNode } from "react";
import { Link } from "react-router-dom"; // v7: dari "react-router"
import {
  OrderCard,
  useOrders,
  type OrderPagination,
} from "@/entities/order";
import {
  OrderFilterTabs,
  useOrderFilters,
} from "@/features/order/order-filter";
import { getErrorMessage, isApiError } from "@/shared/api";
import { Button, EmptyState, ErrorState, Skeleton } from "@/shared/ui";

const PageShell = ({ children }: { children: ReactNode }) => (
  <main className="max-w-4xl px-4 py-8 mx-auto space-y-6 sm:px-6 lg:px-8">
    {children}
  </main>
);

const OrderHistorySkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Memuat riwayat pesanan"
    className="space-y-4"
  >
    {Array.from({ length: 3 }).map((_, idx) => (
      <Skeleton key={idx} className="w-full h-40 rounded-xl" />
    ))}
  </div>
);

const OrderListPagination = ({
  pagination,
  onPageChange,
}: {
  pagination: OrderPagination;
  onPageChange: (page: number) => void;
}) => {
  const { page, limit, total, total_pages } = pagination;
  if (total_pages <= 1) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 pt-5 border-t border-gray-200 sm:flex-row">
      <p className="text-xs text-gray-500">
        Menampilkan <span className="font-medium text-gray-900">{from}</span>–
        <span className="font-medium text-gray-900">{to}</span> dari{" "}
        <span className="font-medium text-gray-900">{total}</span> pesanan
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Sebelumnya
        </button>
        <span className="px-2 text-xs font-medium text-gray-700">
          Hal. {page} / {total_pages}
        </span>
        <button
          type="button"
          disabled={page >= total_pages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
};

export const OrderHistoryPage = () => {
  const { filters, setFilters, setPage, resetFilters, hasActiveFilter } =
    useOrderFilters(10);

  const {
    data,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useOrders(filters);

  return (
    <PageShell>
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Pesanan Saya
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Pantau status pembayaran dan riwayat transaksi Anda.
          </p>
        </div>

        <Link
          to="/products"
          className="text-sm font-medium text-gray-700 hover:text-gray-900 hover:underline"
        >
          ← Lanjut Belanja
        </Link>
      </header>

      <OrderFilterTabs
        activeStatus={filters.status}
        onChangeStatus={(status) => setFilters({ status })}
      />

      {isPending ? (
        <OrderHistorySkeleton />
      ) : isError || !data ? (
        <div className="bg-white border border-gray-200 rounded-xl">
          {isApiError(error) && error.status === 401 ? (
            <EmptyState
              title="Silakan login untuk melihat pesanan"
              description="Masuk ke akun Anda untuk memantau status pembayaran dan riwayat belanja."
              action={
                <Link
                  to="/login"
                  state={{ from: "/orders" }}
                  className="inline-flex px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
                >
                  Login Sekarang
                </Link>
              }
            />
          ) : (
            <ErrorState
              message={getErrorMessage(error)}
              onRetry={() => void refetch()}
            />
          )}
        </div>
     ) : data.orders.length === 0 ? ( // BARU: sebelumnya data.items.length
        <div className="bg-white border border-gray-200 rounded-xl">
          <EmptyState
            title={
              hasActiveFilter
                ? "Tidak ada pesanan dengan status ini"
                : "Belum ada riwayat pesanan"
            }
            description={
              hasActiveFilter
                ? "Coba pilih tab status lain atau tampilkan semua pesanan Anda."
                : "Pesanan yang Anda buat melalui proses checkout akan muncul di halaman ini."
            }
            action={
              hasActiveFilter ? (
                <Button variant="secondary" onClick={resetFilters}>
                  Tampilkan Semua Pesanan
                </Button>
              ) : (
                <Link
                  to="/products"
                  className="inline-flex px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
                >
                  Mulai Belanja
                </Link>
              )
            }
          />
        </div>
      ) : (
        <div className="space-y-6">
          <section
            aria-label="Daftar pesanan"
            className={isFetching ? "space-y-4 opacity-60 transition-opacity" : "space-y-4"}
          >
            {data.orders.map((order) => ( // BARU: sebelumnya data.items.map
              <OrderCard key={order.id} order={order} />
            ))}
          </section>

          <OrderListPagination
            pagination={data.pagination}
            onPageChange={setPage}
          />
        </div>
      )}
    </PageShell>
  );
};