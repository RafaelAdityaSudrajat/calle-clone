import { useState, type FormEvent } from "react";
import {
  formatOrderMoney,
  type OrderDetail,
} from "@/entities/order";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui";
import { usePayOrder } from "../model/use-pay-order";

const PAYMENT_METHODS = [
  {
    id: "VIRTUAL_ACCOUNT_BCA",
    label: "BCA Virtual Account",
    description: "Verifikasi otomatis melalui transfer Virtual Account BCA",
  },
  {
    id: "VIRTUAL_ACCOUNT_MANDIRI",
    label: "Mandiri Virtual Account",
    description: "Verifikasi otomatis melalui Mandiri Virtual Account",
  },
  {
    id: "QRIS",
    label: "QRIS Instan",
    description: "Scan QRIS dari semua aplikasi mobile banking & e-wallet",
  },
  {
    id: "EWALLET_GOPAY",
    label: "GoPay / E-Wallet",
    description: "Pembayaran instan menggunakan saldo e-wallet",
  },
] as const;

export interface PayOrderFormProps {
  order: OrderDetail;
  onSuccess?: (updatedOrder: OrderDetail) => void;
}

export const PayOrderForm = ({ order, onSuccess }: PayOrderFormProps) => {
  const [selectedMethod, setSelectedMethod] = useState<string>(
    order.payment?.method ?? PAYMENT_METHODS[0].id,
  );

  const { mutate, isPending } = usePayOrder(order.id, { onSuccess });

  if (order.status !== "PENDING_PAYMENT") {
    return null;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutate({ payment_method: selectedMethod });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
          Pilih Metode Pembayaran
        </p>

        <div
          role="radiogroup"
          aria-label="Metode pembayaran"
          className="space-y-2"
        >
          {PAYMENT_METHODS.map((method) => {
            const isSelected = selectedMethod === method.id;

            return (
              <button
                key={method.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isPending}
                onClick={() => setSelectedMethod(method.id)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all",
                  isSelected
                    ? "border-gray-900 bg-gray-50 ring-1 ring-gray-900"
                    : "border-gray-200 bg-white hover:border-gray-300",
                  isPending && "cursor-not-allowed opacity-60",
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
                    {method.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    {method.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {order.payment?.payment_url && (
        <a
          href={order.payment.payment_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-center text-xs font-semibold text-gray-800 hover:bg-gray-50"
        >
          Buka Halaman Pembayaran Eksternal ↗
        </a>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="w-full py-3 text-sm font-semibold rounded-xl"
      >
        {isPending
          ? "Memverifikasi Pembayaran..."
          : `Konfirmasi Bayar ${formatOrderMoney(order.total_amount)}`}
      </Button>
    </form>
  );
};