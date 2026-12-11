import { useId, useState, type FormEvent } from "react";
import {
  formatOrderMoney,
  type AdminOrderDetail,
} from "@/entities/order";
import { Button } from "@/shared/ui";
import { useAdminCancelOrder } from "../model/use-admin-cancel-order";

const PRESET_REASONS_UNPAID = [
  "Pembeli meminta pembatalan sebelum pembayaran",
  "Pesanan terindikasi duplikat",
] as const;

const PRESET_REASONS_REFUND = [
  "Stok fisik ditemukan cacat saat quality control",
  "Pembeli meminta pembatalan & refund sebelum pengiriman",
  "Alamat pengiriman di luar jangkauan kurir",
] as const;

export interface AdminCancelOrderButtonProps {
  order: AdminOrderDetail;
  onCancelled?: (updatedOrder: AdminOrderDetail) => void;
}

export const AdminCancelOrderButton = ({
  order,
  onCancelled,
}: AdminCancelOrderButtonProps) => {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputId = useId();

  const { mutate, isPending } = useAdminCancelOrder(order.id, {
    onSuccess: (updated) => {
      setOpen(false);
      setReason("");
      setValidationError(null);
      onCancelled?.(updated);
    },
  });

  // BR-ADM-ORD-02: Hanya diizinkan sebelum SHIPPED
  const isCancellable =
    order.status === "PENDING_PAYMENT" ||
    order.status === "PAID" ||
    order.status === "PROCESSING";

  if (!isCancellable) {
    return null;
  }

  const isRefundFlow =
    order.status === "PAID" || order.status === "PROCESSING";
  const presets = isRefundFlow ? PRESET_REASONS_REFUND : PRESET_REASONS_UNPAID;
  const shortOrderId = order.id.slice(0, 8).toUpperCase();

  const handleConfirm = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();

    if (trimmed.length < 5) {
      setValidationError("Alasan audit wajib diisi minimal 5 karakter.");
      return;
    }

    setValidationError(null);
    mutate({ reason: trimmed });
  };

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
      >
        {isRefundFlow
          ? "Batalkan & Refund Pesanan"
          : "Batalkan Pesanan (Admin)"}
      </Button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-cancel-order-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
        >
          <form
            onSubmit={handleConfirm}
            className="w-full max-w-md p-6 space-y-4 bg-white shadow-xl rounded-2xl"
          >
            <div className="space-y-1.5">
              <h2
                id="admin-cancel-order-title"
                className="text-lg font-semibold text-gray-900"
              >
                {isRefundFlow
                  ? `Batalkan & Refund #${shortOrderId}?`
                  : `Batalkan Pesanan #${shortOrderId}?`}
              </h2>

              {isRefundFlow ? (
                <p className="text-xs leading-relaxed text-gray-600">
                  Pesanan ini sudah dibayar sebesar{" "}
                  <span className="font-semibold text-gray-900">
                    {formatOrderMoney(order.total_amount)}
                  </span>
                  . Status akan berubah menjadi{" "}
                  <span className="font-semibold">CANCELLED (REFUNDED)</span>,
                  stok produk dipulihkan, dan statistik penjualan (
                  <code className="text-[11px]">soldCount</code>) dikurangi
                  secara atomik.
                </p>
              ) : (
                <p className="text-xs leading-relaxed text-gray-600">
                  Pesanan belum dibayar akan dibatalkan dan seluruh stok varian
                  produk akan dikembalikan ke katalog.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor={inputId}
                className="block text-xs font-medium text-gray-700"
              >
                Alasan pembatalan (wajib untuk Audit Log, min. 5 karakter)
              </label>

              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      setReason(preset);
                      setValidationError(null);
                    }}
                    className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-left text-[11px] text-gray-700 hover:border-gray-400 hover:bg-gray-100"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <textarea
                id={inputId}
                rows={3}
                maxLength={255}
                value={reason}
                disabled={isPending}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Tuliskan alasan pembatalan atau refund secara jelas..."
                className="w-full px-3 py-2 text-xs text-gray-900 bg-white border border-gray-300 rounded-lg placeholder:text-gray-400 focus:border-gray-900 focus:outline-none disabled:opacity-60"
              />

              {validationError && (
                <p
                  role="alert"
                  className="text-[11px] font-medium text-red-600"
                >
                  {validationError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="secondary"
                disabled={isPending}
                onClick={() => {
                  setOpen(false);
                  setValidationError(null);
                }}
              >
                Kembali
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="text-white bg-red-600 hover:bg-red-700"
              >
                {isPending
                  ? "Memproses..."
                  : isRefundFlow
                    ? "Konfirmasi Batal & Refund"
                    : "Konfirmasi Batalkan"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};