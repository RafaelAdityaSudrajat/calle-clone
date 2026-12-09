import { useState, type FormEvent } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  formatOrderMoney,
  getPaymentMethodLabel,
  PAYMENT_METHOD_OPTIONS,
  type OrderDetail,
  type PaymentMethod,
} from "@/entities/order";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui";
import {
  useInitiatePayment,
  useSimulatePayment,
} from "../model/use-pay-order";

export interface PayOrderPanelProps {
  order: OrderDetail;
  isExpired: boolean;
  onOrderUpdated?: (updatedOrder: OrderDetail) => void;
}

export const PayOrderPanel = ({
  order,
  isExpired,
  onOrderUpdated,
}: PayOrderPanelProps) => {
  const activePending =
    order.active_payment?.status === "PENDING" ? order.active_payment : null;

  const [isChangingMethod, setIsChangingMethod] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(
    activePending?.method ?? PAYMENT_METHOD_OPTIONS[0].id,
  );
  const [copiedRef, setCopiedRef] = useState(false);

  const initiateMutation = useInitiatePayment(order.id, {
    onSuccess: () => {
      setIsChangingMethod(false);
    },
  });

  const simulateMutation = useSimulatePayment(order.id, {
    onSuccess: (updatedOrder, action) => {
      if (action === "FAIL") {
        setIsChangingMethod(false);
      }
      onOrderUpdated?.(updatedOrder);
    },
  });

  if (order.status !== "PENDING_PAYMENT" || isExpired) {
    return null;
  }

  const isBusy = initiateMutation.isPending || simulateMutation.isPending;
  const showMethodSelector = !activePending || isChangingMethod;

  const handleCopyReference = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedRef(true);
      toast.success("Kode pembayaran disalin");
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      toast.error("Gagal menyalin kode pembayaran");
    }
  };

  const handleInitiateSubmit = (e: FormEvent) => {
    e.preventDefault();
    initiateMutation.mutate({ method: selectedMethod });
  };

  if (showMethodSelector) {
    return (
      <form onSubmit={handleInitiateSubmit} className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
            {activePending
              ? "Ganti Metode Pembayaran"
              : "Pilih Metode Pembayaran"}
          </p>

          {activePending && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setIsChangingMethod(false)}
              className="text-xs font-medium text-gray-600 hover:text-gray-900 hover:underline disabled:opacity-50"
            >
              Batal
            </button>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label="Metode pembayaran"
          className="space-y-2"
        >
          {PAYMENT_METHOD_OPTIONS.map((option) => {
            const isSelected = selectedMethod === option.id;

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isBusy}
                onClick={() => setSelectedMethod(option.id)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all",
                  isSelected
                    ? "border-gray-900 bg-gray-50 ring-1 ring-gray-900"
                    : "border-gray-200 bg-white hover:border-gray-300",
                  isBusy && "cursor-not-allowed opacity-60",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                    isSelected ? "border-gray-900" : "border-gray-300",
                  )}
                >
                  {isSelected && (
                    <span className="bg-gray-900 rounded-full size-2" />
                  )}
                </span>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900">
                    {option.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <Button
          type="submit"
          disabled={isBusy}
          className="w-full py-3 text-sm font-semibold rounded-xl"
        >
          {initiateMutation.isPending
            ? "Membuat Kode Pembayaran..."
            : `Buat Kode Bayar (${formatOrderMoney(order.total_amount)})`}
        </Button>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      {/* Kartu Instruksi & Kode Referensi Pembayaran Aktif */}
      <div className="p-4 space-y-3 border border-gray-200 rounded-xl bg-gray-50/70">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">
              Metode Terpilih
            </p>
            <p className="text-sm font-semibold text-gray-900">
              {getPaymentMethodLabel(activePending.method)}
            </p>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              setSelectedMethod(activePending.method);
              setIsChangingMethod(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className="size-3" aria-hidden="true" />
            Ganti Metode
          </button>
        </div>

        <div className="pt-3 space-y-1 border-t border-gray-200/80">
          <p className="text-[11px] text-gray-500">
            Nomor Virtual Account / Kode Referensi
          </p>
          <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg">
            <code className="font-mono text-sm font-bold tracking-wider text-gray-900">
              {activePending.reference_code}
            </code>
            <button
              type="button"
              onClick={() =>
                void handleCopyReference(activePending.reference_code)
              }
              aria-label="Salin kode pembayaran"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-100"
            >
              {copiedRef ? (
                <>
                  <Check className="size-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Panel Simulator Webhook Pembayaran */}
      <div className="space-y-2.5 rounded-xl border border-dashed border-gray-300 bg-white p-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-gray-900">
            Simulator Payment Gateway
          </p>
          <p className="text-[11px] text-gray-500">
            Uji alur webhook HMAC-SHA256 secara langsung untuk pesanan ini.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            type="button"
            disabled={isBusy}
            onClick={() =>
              simulateMutation.mutate({
                paymentId: activePending.id,
                action: "PAY",
              })
            }
            className="w-full rounded-xl py-2.5 text-xs font-semibold"
          >
            {simulateMutation.isPending &&
            simulateMutation.variables?.action === "PAY"
              ? "Memproses..."
              : "Simulasi Bayar Berhasil"}
          </Button>

          <Button
            type="button"
            variant="secondary"
            disabled={isBusy}
            onClick={() =>
              simulateMutation.mutate({
                paymentId: activePending.id,
                action: "FAIL",
              })
            }
            className="w-full rounded-xl py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-50"
          >
            {simulateMutation.isPending &&
            simulateMutation.variables?.action === "FAIL"
              ? "Memproses..."
              : "Simulasi Gagal"}
          </Button>
        </div>
      </div>
    </div>
  );
};