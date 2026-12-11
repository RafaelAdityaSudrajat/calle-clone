import { useId, useState, type FormEvent } from "react";
import { CheckCircle2, PackageCheck, Truck } from "lucide-react";
import type { AdminOrderDetail } from "@/entities/order";
import { Button } from "@/shared/ui";
import { useUpdateAdminOrderStatus } from "../model/use-update-admin-order-status";

const COURIER_PRESETS = [
  "JNE Regular",
  "J&T Express",
  "SiCepat REG",
  "AnterAja",
  "GoSend Instant",
] as const;

export interface AdminOrderStatusActionProps {
  order: AdminOrderDetail;
  onUpdated?: (updatedOrder: AdminOrderDetail) => void;
}

export const AdminOrderStatusAction = ({
  order,
  onUpdated,
}: AdminOrderStatusActionProps) => {
  const [courier, setCourier] = useState("JNE Regular");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmDelivered, setConfirmDelivered] = useState(false);

  const courierInputId = useId();
  const trackingInputId = useId();

  const { mutate, isPending } = useUpdateAdminOrderStatus(order.id, {
    onSuccess: (updated) => {
      setTrackingNumber("");
      setValidationError(null);
      setConfirmDelivered(false);
      onUpdated?.(updated);
    },
  });

  // Tahap 1: PAID -> PROCESSING
  if (order.status === "PAID") {
    return (
      <div className="space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-indigo-950">
            Langkah Berikutnya: Kemas Pesanan
          </p>
          <p className="text-[11px] text-indigo-800">
            Tandai pesanan sedang disiapkan oleh tim gudang sebelum pengiriman.
          </p>
        </div>

        <Button
          type="button"
          disabled={isPending}
          onClick={() => mutate({ status: "PROCESSING" })}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
        >
          <PackageCheck className="size-4" aria-hidden="true" />
          {isPending ? "Memperbarui..." : "Proses & Kemas Pesanan"}
        </Button>
      </div>
    );
  }

  // Tahap 2: PROCESSING -> SHIPPED (Wajib Kurir & Nomor Resi)
  if (order.status === "PROCESSING") {
    const handleShipSubmit = (e: FormEvent) => {
      e.preventDefault();
      const trimmedCourier = courier.trim();
      const trimmedTracking = trackingNumber.trim();

      if (trimmedCourier.length < 2) {
        setValidationError("Nama kurir minimal 2 karakter.");
        return;
      }
      if (trimmedTracking.length < 4) {
        setValidationError("Nomor resi minimal 4 karakter.");
        return;
      }

      setValidationError(null);
      mutate({
        status: "SHIPPED",
        courier: trimmedCourier,
        tracking_number: trimmedTracking,
      });
    };

    return (
      <form
        onSubmit={handleShipSubmit}
        className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5"
      >
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-sky-950">
            Langkah Berikutnya: Input Resi Pengiriman
          </p>
          <p className="text-[11px] text-sky-800">
            Setelah dikirim, pesanan tidak lagi dapat dibatalkan atau di-refund.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={courierInputId}
            className="block text-[11px] font-medium text-gray-700"
          >
            Jasa Pengiriman / Kurir
          </label>
          <input
            id={courierInputId}
            type="text"
            maxLength={60}
            value={courier}
            disabled={isPending}
            onChange={(e) => setCourier(e.target.value)}
            placeholder="Contoh: JNE Regular"
            className="w-full px-3 py-2 text-xs text-gray-900 bg-white border border-gray-300 rounded-lg focus:border-gray-900 focus:outline-none disabled:opacity-60"
          />

          <div className="flex flex-wrap gap-1 pt-0.5">
            {COURIER_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={isPending}
                onClick={() => setCourier(preset)}
                className="rounded-md border border-gray-200 bg-white px-2 py-0.5 text-[10px] font-medium text-gray-600 hover:border-gray-400 hover:text-gray-900"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={trackingInputId}
            className="block text-[11px] font-medium text-gray-700"
          >
            Nomor Resi (AWB)
          </label>
          <input
            id={trackingInputId}
            type="text"
            maxLength={100}
            value={trackingNumber}
            disabled={isPending}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="Masukkan nomor resi pengiriman"
            className="w-full px-3 py-2 font-mono text-xs text-gray-900 bg-white border border-gray-300 rounded-lg focus:border-gray-900 focus:outline-none disabled:opacity-60"
          />
        </div>

        {validationError && (
          <p role="alert" className="text-[11px] font-medium text-red-600">
            {validationError}
          </p>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
        >
          <Truck className="size-4" aria-hidden="true" />
          {isPending ? "Menyimpan Resi..." : "Kirim Pesanan (SHIPPED)"}
        </Button>
      </form>
    );
  }

  // Tahap 3: SHIPPED -> DELIVERED
  if (order.status === "SHIPPED") {
    return (
      <div className="space-y-2.5 rounded-xl border border-teal-200 bg-teal-50/50 p-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-teal-950">
            Langkah Berikutnya: Konfirmasi Diterima
          </p>
          <p className="text-[11px] text-teal-800">
            Tandai pesanan selesai setelah paket terkonfirmasi tiba di alamat
            pembeli.
          </p>
        </div>

        {!confirmDelivered ? (
          <Button
            type="button"
            disabled={isPending}
            onClick={() => setConfirmDelivered(true)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
          >
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Tandai Sudah Diterima (DELIVERED)
          </Button>
        ) : (
          <div className="flex items-center gap-2 pt-1">
            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={() => setConfirmDelivered(false)}
              className="flex-1 py-2 text-xs rounded-xl"
            >
              Batal
            </Button>
            <Button
              type="button"
              disabled={isPending}
              onClick={() => mutate({ status: "DELIVERED" })}
              className="flex-1 py-2 text-xs font-semibold rounded-xl"
            >
              {isPending ? "Menyimpan..." : "Ya, Selesaikan"}
            </Button>
          </div>
        )}
      </div>
    );
  }

  return null;
};