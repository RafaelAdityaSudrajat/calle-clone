import { useId, useState, type FormEvent } from "react";
import type { OrderDetail } from "@/entities/order";
import { Button } from "@/shared/ui";
import { useCancelOrder } from "../model/use-cancel-order";

const CANCELLATION_REASONS = [
  "Ingin mengubah ukuran atau warna produk",
  "Ingin mengubah alamat pengiriman",
  "Ingin mengganti metode pembayaran",
  "Berubah pikiran",
] as const;

export interface CancelOrderDialogProps {
  order: OrderDetail;
  open: boolean;
  onClose: () => void;
  onCancelled?: (updatedOrder: OrderDetail) => void;
}

export const CancelOrderDialog = ({
  order,
  open,
  onClose,
  onCancelled,
}: CancelOrderDialogProps) => {
  const [selectedReason, setSelectedReason] = useState<string>(
    CANCELLATION_REASONS[0],
  );
  const reasonSelectId = useId();

  const { mutate, isPending } = useCancelOrder(order.id, {
    onSuccess: (updated) => {
      onClose();
      onCancelled?.(updated);
    },
  });

  if (!open) return null;

  const shortOrderId = order.id.slice(0, 8).toUpperCase();

  const handleConfirm = (e: FormEvent) => {
    e.preventDefault();
    mutate({ reason: selectedReason });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-order-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    >
      <form
        onSubmit={handleConfirm}
        className="w-full max-w-md p-6 space-y-4 bg-white shadow-xl rounded-2xl"
      >
        <div className="space-y-1">
          <h2
            id="cancel-order-dialog-title"
            className="text-lg font-semibold text-gray-900"
          >
            Batalkan Pesanan #{shortOrderId}?
          </h2>
          <p className="text-sm text-gray-600">
            Pesanan yang sudah dibatalkan tidak dapat diaktifkan kembali dan stok
            produk akan dikembalikan ke katalog.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={reasonSelectId}
            className="block text-xs font-medium text-gray-700"
          >
            Alasan pembatalan
          </label>
          <select
            id={reasonSelectId}
            value={selectedReason}
            disabled={isPending}
            onChange={(e) => setSelectedReason(e.target.value)}
            className="w-full px-3 py-2 text-xs text-gray-800 bg-white border border-gray-300 rounded-lg focus:border-gray-900 focus:outline-none disabled:opacity-60"
          >
            {CANCELLATION_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            disabled={isPending}
            onClick={onClose}
          >
            Kembali
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="text-white bg-red-600 hover:bg-red-700"
          >
            {isPending ? "Membatalkan..." : "Ya, Batalkan Pesanan"}
          </Button>
        </div>
      </form>
    </div>
  );
};