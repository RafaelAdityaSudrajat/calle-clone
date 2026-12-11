import { useState } from "react";
import { Check, Copy, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  formatOrderMoney,
  getPaymentMethodLabel,
  OrderStatusBadge,
  PaymentStatusBadge,
  type AdminOrderDetail,
  type PaymentAttemptStatus,
} from "@/entities/order";
import { AdminCancelOrderButton } from "@/features/admin-order/cancel-order";
import { AdminOrderStatusAction } from "@/features/admin-order/update-order-status";
import { cn } from "@/shared/lib/cn";
import { formatDate } from "@/shared/lib/format-date";
import { Card } from "@/shared/ui";

const ATTEMPT_STATUS_META: Record<
  PaymentAttemptStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "Menunggu Bayar",
    badgeClass: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  },
  PAID: {
    label: "Berhasil (PAID)",
    badgeClass: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  },
  FAILED: {
    label: "Gagal",
    badgeClass: "bg-red-50 text-red-700 ring-1 ring-red-200",
  },
  EXPIRED: {
    label: "Kedaluwarsa",
    badgeClass: "bg-gray-100 text-gray-700 ring-1 ring-gray-200",
  },
  CANCELLED: {
    label: "Diganti / Batal",
    badgeClass: "bg-gray-100 text-gray-600 ring-1 ring-gray-200",
  },
};

const AUDIT_EVENT_LABELS: Record<string, string> = {
  ADMIN_ORDER_STATUS_UPDATED: "Status Fulfillment Diperbarui",
  ADMIN_ORDER_CANCELLED: "Pesanan Dibatalkan Admin",
  ADMIN_ORDER_REFUNDED: "Pesanan Dibatalkan & Refund Admin",
};

export interface AdminOrderFulfillmentPanelProps {
  order: AdminOrderDetail;
}

export const AdminOrderFulfillmentPanel = ({
  order,
}: AdminOrderFulfillmentPanelProps) => {
  const [copiedTracking, setCopiedTracking] = useState(false);

  const handleCopyTracking = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedTracking(true);
      toast.success("Nomor resi disalin");
      setTimeout(() => setCopiedTracking(false), 2000);
    } catch {
      toast.error("Gagal menyalin nomor resi");
    }
  };

  return (
    <div className="space-y-6">
      {/* Kartu 1: Status, Aksi Fulfillment, & Cancel/Refund */}
      <Card title="Kontrol Fulfillment & Status">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3 rounded-xl bg-gray-50 p-3.5">
            <div>
              <p className="text-xs text-gray-500">Total Tagihan</p>
              <p className="mt-0.5 text-lg font-semibold text-gray-900">
                {formatOrderMoney(order.total_amount)}
              </p>
            </div>
            <PaymentStatusBadge status={order.payment_status} />
          </div>

          {/* Info Kurir & Resi jika sudah dikirim */}
          {(order.courier || order.tracking_number) && (
            <div className="space-y-1.5 rounded-xl border border-sky-200 bg-sky-50/60 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-gray-600">Kurir Pengiriman</span>
                <span className="font-semibold text-gray-900">
                  {order.courier ?? "-"}
                </span>
              </div>

              {order.tracking_number && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-600">Nomor Resi</span>
                  <div className="flex items-center gap-1.5">
                    <code className="rounded bg-white px-2 py-0.5 font-mono font-bold text-gray-900 ring-1 ring-sky-200">
                      {order.tracking_number}
                    </code>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyTracking(order.tracking_number!)
                      }
                      aria-label="Salin nomor resi"
                      className="p-1 text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-100"
                    >
                      {copiedTracking ? (
                        <Check className="size-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Timeline Metadata */}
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
              <dt className="text-gray-500">Batas Waktu Bayar</dt>
              <dd className="font-medium text-gray-900">
                {formatDate(order.expires_at)}
              </dd>
            </div>

            {order.paid_at && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-gray-500">Waktu Lunas</dt>
                <dd className="font-medium text-emerald-700">
                  {formatDate(order.paid_at)}
                </dd>
              </div>
            )}

            {order.processing_at && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-gray-500">Mulai Dikemas</dt>
                <dd className="font-medium text-indigo-700">
                  {formatDate(order.processing_at)}
                </dd>
              </div>
            )}

            {order.shipped_at && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-gray-500">Waktu Dikirim</dt>
                <dd className="font-medium text-sky-700">
                  {formatDate(order.shipped_at)}
                </dd>
              </div>
            )}

            {order.delivered_at && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-gray-500">Waktu Diterima</dt>
                <dd className="font-medium text-teal-700">
                  {formatDate(order.delivered_at)}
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

            {order.refunded_at && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-gray-500">Waktu Refund</dt>
                <dd className="font-medium text-sky-700">
                  {formatDate(order.refunded_at)}
                </dd>
              </div>
            )}

            {order.cancel_reason && (
              <div className="pt-1 space-y-1">
                <dt className="text-gray-500">Alasan Pembatalan</dt>
                <dd className="p-2 font-medium text-gray-800 rounded-lg bg-gray-50">
                  {order.cancel_reason}
                </dd>
              </div>
            )}
          </dl>

          {/* Aksi Forward Fulfillment (PAID -> PROCESSING -> SHIPPED -> DELIVERED) */}
          <AdminOrderStatusAction order={order} />

          {/* Aksi Pembatalan / Refund Pre-Ship */}
          <AdminCancelOrderButton order={order} />
        </div>
      </Card>

      {/* Kartu 2: Audit Log Percobaan Pembayaran (1:N) */}
      <Card
        title={`Percobaan Pembayaran (${order.payments.length})`}
        description="Riwayat seluruh kode referensi pembayaran untuk pesanan ini."
      >
        {order.payments.length === 0 ? (
          <p className="text-xs text-gray-500">
            Pembeli belum menginisiasi metode pembayaran.
          </p>
        ) : (
          <ul className="space-y-3">
            {order.payments.map((payment) => {
              const statusMeta = ATTEMPT_STATUS_META[payment.status];

              return (
                <li
                  key={payment.id}
                  className="space-y-2 rounded-xl border border-gray-200 bg-gray-50/50 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-gray-900">
                      {getPaymentMethodLabel(payment.method)}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
                        statusMeta.badgeClass,
                      )}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-gray-600">
                    <span>Ref / VA:</span>
                    <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-gray-900 ring-1 ring-gray-200">
                      {payment.reference_code}
                    </code>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-gray-500">
                    <span>Dibuat: {formatDate(payment.created_at)}</span>
                    <span className="font-semibold text-gray-800">
                      {formatOrderMoney(payment.amount)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {/* Kartu 3: Jejak Audit Admin */}
      <Card title={`Audit Log Admin (${order.audit_logs.length})`}>
        {order.audit_logs.length === 0 ? (
          <p className="text-xs text-gray-500">
            Belum ada catatan tindakan admin pada akun ini.
          </p>
        ) : (
          <ul className="space-y-2.5 text-xs">
            {order.audit_logs.map((log) => (
              <li
                key={log.id}
                className="flex items-start gap-2.5 rounded-lg border border-gray-100 bg-gray-50/60 p-2.5"
              >
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-gray-500"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-semibold text-gray-900">
                    {AUDIT_EVENT_LABELS[log.event] ?? log.event}
                  </p>
                  <p className="truncate text-[11px] text-gray-600">
                    Oleh: {log.actor_email ?? "System"}
                    {log.ip_address ? ` · IP ${log.ip_address}` : ""}
                  </p>
                  <p className="text-[11px] text-gray-400">
                    {formatDate(log.created_at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};