import {
  formatOrderMoney,
  OrderStatusBadge,
  PaymentStatusBadge,
  type OrderDetail,
} from "@/entities/order";
import { formatDate } from "@/shared/lib/format-date";
import { Card } from "@/shared/ui";

export interface OrderPaymentPanelProps {
  order: OrderDetail;
}

export const OrderPaymentPanel = ({ order }: OrderPaymentPanelProps) => {
  return (
    <Card title="Status & Pembayaran">
      <div className="space-y-5">
        {/* Ringkasan Tagihan & Status */}
        <div className="flex items-start justify-between gap-3 rounded-xl bg-gray-50 p-3.5">
          <div>
            <p className="text-xs text-gray-500">Total Tagihan</p>
            <p className="mt-0.5 text-lg font-semibold text-gray-900">
              {formatOrderMoney(order.total_amount)}
            </p>
          </div>
          <PaymentStatusBadge status={order.payment_status} />
        </div>

        {/* Metadata Waktu & Status Order */}
        <dl className="space-y-2.5 border-y border-gray-100 py-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-gray-500">Status Pesanan</dt>
            <dd>
              <OrderStatusBadge status={order.status} />
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-gray-500">Dibuat Pada</dt>
            <dd className="font-medium text-gray-900">
              {formatDate(order.created_at)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-gray-500">Terakhir Diperbarui</dt>
            <dd className="font-medium text-gray-900">
              {formatDate(order.updated_at)}
            </dd>
          </div>

          {order.paid_at && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500">Waktu Pembayaran</dt>
              <dd className="font-medium text-emerald-700">
                {formatDate(order.paid_at)}
              </dd>
            </div>
          )}
        </dl>

        {/* Banner Informasi Berdasarkan Status */}
        {order.status === "PENDING_PAYMENT" && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900"
          >
            <p className="font-semibold">Menunggu Pembayaran</p>
            <p className="mt-1 leading-relaxed text-amber-800">
              Pesanan Anda telah dicatat dengan stok yang sudah diamankan.
              Silakan selesaikan pembayaran sebesar{" "}
              <span className="font-semibold">
                {formatOrderMoney(order.total_amount)}
              </span>{" "}
              untuk memproses pengiriman.
            </p>
          </div>
        )}

        {order.status === "PAID" && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900"
          >
            <p className="font-semibold">Pembayaran Telah Diterima</p>
            <p className="mt-1 leading-relaxed text-emerald-800">
              Pesanan Anda sudah lunas dan sedang dipersiapkan untuk pengiriman
              ke alamat tujuan.
            </p>
          </div>
        )}

        {order.status === "CANCELLED" && (
          <div
            role="status"
            className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-xs text-gray-700"
          >
            <p className="font-semibold text-gray-900">Pesanan Dibatalkan</p>
            <p className="mt-1 leading-relaxed text-gray-600">
              {order.payment_status === "REFUNDED"
                ? "Dana pembayaran telah dikembalikan ke metode pembayaran awal."
                : "Pesanan ini telah dibatalkan dan tidak lagi memerlukan pembayaran."}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};