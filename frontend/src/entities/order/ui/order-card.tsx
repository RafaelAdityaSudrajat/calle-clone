import { Link } from "react-router-dom"; // v7: dari "react-router"
import { formatDate } from "@/shared/lib/format-date";
import { formatOrderMoney } from "../model/order.helpers";
import type { OrderSummary } from "../model/order.schema";
import { OrderStatusBadge, PaymentStatusBadge } from "./order-status-badge";

export interface OrderCardProps {
  order: OrderSummary;
}

export const OrderCard = ({ order }: OrderCardProps) => {
  const shortOrderId = order.id.slice(0, 8).toUpperCase();

  return (
    <article className="p-4 transition-shadow bg-white border border-gray-200 rounded-xl hover:shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div className="flex flex-wrap items-center text-xs text-gray-500 gap-x-3 gap-y-1">
          <span className="font-mono font-semibold text-gray-900">
            #{shortOrderId}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formatDate(order.created_at)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.payment_status} />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 mt-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-gray-900">
            {order.total_items} jenis produk
          </p>
          <p className="text-xs text-gray-500">
            {order.paid_at
              ? `Dibayar pada ${formatDate(order.paid_at)}`
              : order.status === "PENDING_PAYMENT"
                ? `Bayar sebelum ${formatDate(order.expires_at)}` // BARU
                : "Transaksi dibatalkan"}
          </p>

          {/* BARU: Ringkasan status fulfillment & nomor resi */}
          {order.status === "SHIPPED" && order.tracking_number ? (
            <p className="text-xs text-sky-700">
              Dikirim via{" "}
              <span className="font-semibold">{order.courier ?? "Kurir"}</span>{" "}
              · Resi:{" "}
              <code className="rounded bg-sky-50 px-1.5 py-0.5 font-mono font-semibold text-sky-900">
                {order.tracking_number}
              </code>
            </p>
          ) : order.status === "DELIVERED" ? (
            <p className="text-xs text-teal-700">
              Pesanan telah diterima{order.courier ? ` (${order.courier})` : ""}
            </p>
          ) : order.status === "PROCESSING" ? (
            <p className="text-xs text-indigo-700">
              Pesanan sedang dikemas oleh tim gudang
            </p>
          ) : order.paid_at ? (
            <p className="text-xs text-gray-500">
              Dibayar pada {formatDate(order.paid_at)}
            </p>
          ) : order.status === "PENDING_PAYMENT" ? (
            <p className="text-xs text-gray-500">
              Bayar sebelum {formatDate(order.expires_at)}
            </p>
          ) : (
            <p className="text-xs text-gray-500">
              {order.payment_status === "REFUNDED"
                ? "Dibatalkan (Dana dikembalikan)"
                : "Transaksi dibatalkan"}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-gray-100 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <div className="text-left sm:text-right">
            <p className="text-xs text-gray-400">Total Tagihan</p>
            <p className="text-sm font-semibold text-gray-900">
              {formatOrderMoney(order.total_amount)}
            </p>
          </div>

          <Link
            to={`/orders/${order.id}`}
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-800 hover:border-gray-900 hover:bg-gray-50"
          >
            Lihat Detail Pesanan
          </Link>
        </div>
      </div>
    </article>
  );
};