import { Link } from "react-router-dom"; // v7: dari "react-router"
import {
  formatOrderMoney,
  OrderStatusBadge,
  PaymentStatusBadge,
  type AdminOrderSummary,
  type OrderPagination,
} from "@/entities/order";
import { cn } from "@/shared/lib/cn";
import { formatDate } from "@/shared/lib/format-date";
import { Button, EmptyState, Skeleton } from "@/shared/ui";

export interface AdminOrderTableProps {
  orders: AdminOrderSummary[];
  pagination: OrderPagination;
  isFetching?: boolean;
  hasActiveFilter?: boolean;
  onPageChange: (page: number) => void;
  onResetFilters?: () => void;
}

export const AdminOrderTableSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Memuat daftar pesanan admin"
    className="p-4 space-y-3 bg-white border border-gray-200 rounded-xl"
  >
    {Array.from({ length: 5 }).map((_, idx) => (
      <Skeleton key={idx} className="w-full rounded-lg h-14" />
    ))}
  </div>
);

export const AdminOrderTable = ({
  orders,
  pagination,
  isFetching = false,
  hasActiveFilter = false,
  onPageChange,
  onResetFilters,
}: AdminOrderTableProps) => {
  if (orders.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl">
        <EmptyState
          title={
            hasActiveFilter
              ? "Tidak ada pesanan yang cocok"
              : "Belum ada pesanan masuk"
          }
          description={
            hasActiveFilter
              ? "Coba ubah filter status, rentang tanggal, atau kata kunci pencarian."
              : "Pesanan yang dibuat oleh pembeli melalui checkout akan tampil di sini."
          }
          action={
            hasActiveFilter && onResetFilters ? (
              <Button variant="secondary" onClick={onResetFilters}>
                Reset Filter
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  const { page, limit, total, total_pages } = pagination;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-gray-200 bg-white transition-opacity",
        isFetching && "opacity-60",
      )}
    >
      {/* Tabel Desktop */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-xs text-left divide-y divide-gray-200">
          <thead className="font-semibold tracking-wider text-gray-600 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3.5">ID Pesanan</th>
              <th className="px-4 py-3.5">Pembeli & Penerima</th>
              <th className="px-4 py-3.5">Item</th>
              <th className="px-4 py-3.5">Total Tagihan</th>
              <th className="px-4 py-3.5">Status Pesanan</th>
              <th className="px-4 py-3.5">Pembayaran</th>
              <th className="px-4 py-3.5">Pengiriman / Waktu</th>
              <th className="px-4 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-100">
            {orders.map((order) => {
              const shortId = order.id.slice(0, 8).toUpperCase();

              return (
                <tr key={order.id} className="hover:bg-gray-50/80">
                  <td className="px-4 py-3.5 font-mono font-semibold text-gray-900">
                    #{shortId}
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-medium text-gray-900">
                      {order.customer.email}
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {order.shipping_recipient_name} ·{" "}
                      <span className="font-mono">
                        {order.shipping_phone_masked}
                      </span>
                    </p>
                  </td>

                  <td className="px-4 py-3.5 text-gray-700">
                    {order.total_items} jenis
                  </td>

                  <td className="px-4 py-3.5 font-semibold text-gray-900">
                    {formatOrderMoney(order.total_amount)}
                  </td>

                  <td className="px-4 py-3.5">
                    <OrderStatusBadge status={order.status} />
                  </td>

                  <td className="px-4 py-3.5">
                    <PaymentStatusBadge status={order.payment_status} />
                  </td>

                  <td className="px-4 py-3.5 text-gray-500">
                    <p>{formatDate(order.created_at)}</p>
                    {order.tracking_number ? (
                      <p className="font-mono text-[11px] font-medium text-sky-700">
                        {order.courier}: {order.tracking_number}
                      </p>
                    ) : order.paid_at ? (
                      <p className="text-[11px] text-emerald-700">
                        Lunas: {formatDate(order.paid_at)}
                      </p>
                    ) : order.status === "PENDING_PAYMENT" ? (
                      <p className="text-[11px] text-amber-700">
                        Exp: {formatDate(order.expires_at)}
                      </p>
                    ) : null}
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className="inline-flex rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-semibold text-gray-800 hover:border-gray-900 hover:bg-gray-50"
                    >
                      Detail
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Daftar Kartu Mobile */}
      <ul className="divide-y divide-gray-100 md:hidden">
        {orders.map((order) => {
          const shortId = order.id.slice(0, 8).toUpperCase();

          return (
            <li key={order.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-gray-900">
                  #{shortId}
                </span>
                <div className="flex items-center gap-1.5">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.payment_status} />
                </div>
              </div>

              <div className="text-xs">
                <p className="font-medium text-gray-900">
                  {order.customer.email}
                </p>
                <p className="text-gray-500">
                  {order.shipping_recipient_name} ({order.shipping_phone_masked}
                  ) · {order.total_items} jenis produk
                </p>
                {order.tracking_number && (
                  <p className="mt-1 font-mono text-[11px] text-sky-700">
                    {order.courier}: {order.tracking_number}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-[11px] text-gray-400">
                    {formatDate(order.created_at)}
                  </p>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatOrderMoney(order.total_amount)}
                  </p>
                </div>

                <Link
                  to={`/admin/orders/${order.id}`}
                  className="rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
                >
                  Detail
                </Link>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Pagination Footer */}
      {total_pages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 px-4 py-3 border-t border-gray-200 bg-gray-50/60 sm:flex-row">
          <p className="text-xs text-gray-500">
            Menampilkan <span className="font-medium text-gray-900">{from}</span>
            –<span className="font-medium text-gray-900">{to}</span> dari{" "}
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
      )}
    </div>
  );
};