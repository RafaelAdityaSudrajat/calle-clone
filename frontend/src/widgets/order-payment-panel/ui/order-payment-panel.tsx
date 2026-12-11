import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Clock } from "lucide-react";
import { catalogKeys } from "@/entities/catalog";
import {
  formatOrderMoney,
  orderKeys,
  OrderStatusBadge,
  PaymentStatusBadge,
  type OrderDetail,
} from "@/entities/order";
import { CancelOrderButton } from "@/features/order/cancel-order";
import { PayOrderPanel } from "@/features/order/pay-order";
import { cn } from "@/shared/lib/cn";
import { formatDate } from "@/shared/lib/format-date";
import { Card } from "@/shared/ui";
import { useExpiryCountdown } from "../model/use-expiry-countdown";

export interface OrderPaymentPanelProps {
  order: OrderDetail;
  onOrderUpdated?: (updatedOrder: OrderDetail) => void;
}

export const OrderPaymentPanel = ({
  order,
  onOrderUpdated,
}: OrderPaymentPanelProps) => {
  const queryClient = useQueryClient();

  const handleAutoExpireSync = useCallback(() => {
    // Memicu GET /orders/:orderId agar backend menjalankan lazy expiration & restore stok
    void Promise.all([
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(order.id) }),
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: catalogKeys.all }),
    ]);
  }, [queryClient, order.id]);

  const countdown = useExpiryCountdown(
    order.expires_at,
    order.status === "PENDING_PAYMENT",
    handleAutoExpireSync,
  );

  const isUrgent =
    !countdown.isExpired && countdown.remainingMs < 10 * 60 * 1000;

  return (
    <Card title="Status & Pembayaran">
      <div className="space-y-5">
        {/* Ringkasan Tagihan & Status Pembayaran */}
        <div className="flex items-start justify-between gap-3 rounded-xl bg-gray-50 p-3.5">
          <div>
            <p className="text-xs text-gray-500">Total Tagihan</p>
            <p className="mt-0.5 text-lg font-semibold text-gray-900">
              {formatOrderMoney(order.total_amount)}
            </p>
          </div>
          <PaymentStatusBadge status={order.payment_status} />
        </div>

        {/* Countdown Batas Waktu Pembayaran 1 Jam (khusus PENDING_PAYMENT) */}
        {order.status === "PENDING_PAYMENT" && (
          <div
            role="timer"
            aria-live="off"
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border p-3.5 text-xs",
              countdown.isExpired
                ? "border-red-200 bg-red-50 text-red-900"
                : isUrgent
                  ? "border-amber-300 bg-amber-50 text-amber-950"
                  : "border-amber-200 bg-amber-50/70 text-amber-900",
            )}
          >
            <div className="flex items-center gap-2">
              <Clock className="size-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  {countdown.isExpired
                    ? "Batas Waktu Habis"
                    : "Selesaikan Pembayaran Dalam"}
                </p>
                <p className="text-[11px] opacity-80">
                  Jatuh tempo {formatDate(order.expires_at)}
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-white/90 px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-gray-900 shadow-2xs">
              {countdown.formatted}
            </span>
          </div>
        )}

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

          {order.paid_at && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500">Waktu Pembayaran</dt>
              <dd className="font-medium text-emerald-700">
                {formatDate(order.paid_at)}
              </dd>
            </div>
          )}

          {order.cancelled_at && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500">Waktu Dibatalkan</dt>
              <dd className="font-medium text-gray-700">
                {formatDate(order.cancelled_at)}
              </dd>
            </div>
          )}

          {/* BARU: Timestamp refund jika dibatalkan setelah bayar */}
          {order.refunded_at && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500">Waktu Refund</dt>
              <dd className="font-medium text-sky-700">
                {formatDate(order.refunded_at)}
              </dd>
            </div>
          )}
        </dl>

        {/* State 1: PENDING_PAYMENT -> Pilih Metode, Simulasi Bayar/Gagal, & Batalkan */}
        {order.status === "PENDING_PAYMENT" && (
          <div className="space-y-4">
            <PayOrderPanel
              order={order}
              isExpired={countdown.isExpired}
              onOrderUpdated={onOrderUpdated}
            />

            <div className="pt-3 border-t border-gray-100">
              <CancelOrderButton
                order={order}
                disabled={countdown.isExpired}
                onCancelled={onOrderUpdated}
              />
            </div>
          </div>
        )}

        {/* BARU: State PROCESSING */}
        {order.status === "PROCESSING" && (
          <div
            role="status"
            className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs text-indigo-900"
          >
            <p className="font-semibold">Pesanan Sedang Dikemas</p>
            <p className="mt-1 leading-relaxed text-indigo-800">
              Tim gudang kami sedang menyiapkan dan mengecek kualitas produk
              Anda sebelum diserahkan ke kurir.
            </p>
          </div>
        )}

        {/* BARU: State SHIPPED */}
        {order.status === "SHIPPED" && (
          <div
            role="status"
            className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-sky-900"
          >
            <p className="font-semibold">Pesanan Dalam Perjalanan</p>
            <p className="mt-1 leading-relaxed text-sky-800">
              Paket telah diserahkan ke{" "}
              <span className="font-semibold">{order.courier ?? "kurir"}</span>.
              Gunakan nomor resi di bagian pengiriman untuk melacak paket Anda.
            </p>
          </div>
        )}

        {/* BARU: State DELIVERED */}
        {order.status === "DELIVERED" && (
          <div
            role="status"
            className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs text-teal-900"
          >
            <p className="font-semibold">Pesanan Selesai</p>
            <p className="mt-1 leading-relaxed text-teal-800">
              Terima kasih telah berbelanja! Pesanan Anda telah berhasil
              diterima di alamat tujuan.
            </p>
          </div>
        )}

        {/* State 2: PAID */}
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

        {/* State 3: CANCELLED (baik karena PAYMENT_EXPIRED maupun pembatalan pembeli) */}
        {order.status === "CANCELLED" && (
          <div
            role="status"
            className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-xs text-gray-700"
          >
            <p className="font-semibold text-gray-900">
              {order.cancel_reason === "PAYMENT_EXPIRED"
                ? "Pesanan Kedaluwarsa"
                : "Pesanan Dibatalkan"}
            </p>
            <p className="mt-1 leading-relaxed text-gray-600">
              {order.payment_status === "REFUNDED"
                ? "Dana pembayaran telah dikembalikan ke metode pembayaran awal."
                : order.cancel_reason === "PAYMENT_EXPIRED"
                  ? "Batas waktu pembayaran 1 jam telah berakhir. Pesanan otomatis dibatalkan dan stok produk telah dikembalikan ke katalog."
                  : order.cancel_reason
                    ? `Alasan: ${order.cancel_reason}. Stok produk telah dikembalikan ke katalog.`
                    : "Pesanan ini telah dibatalkan dan stok produk telah dikembalikan."}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};
