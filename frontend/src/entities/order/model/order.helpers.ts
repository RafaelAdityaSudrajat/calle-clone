import type { OrderStatus, PaymentMethod, PaymentStatus } from "./order.schema";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  PENDING_PAYMENT: {
    label: "Menunggu Pembayaran",
    badgeClass: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  },
  PAID: {
    label: "Dibayar",
    badgeClass: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  },
  PROCESSING: {
    // BARU
    label: "Sedang Dikemas",
    badgeClass: "bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200",
  },
  SHIPPED: {
    // BARU
    label: "Dalam Pengiriman",
    badgeClass: "bg-sky-50 text-sky-800 ring-1 ring-sky-200",
  },
  DELIVERED: {
    // BARU
    label: "Selesai / Diterima",
    badgeClass: "bg-teal-50 text-teal-800 ring-1 ring-teal-200",
  },
  CANCELLED: {
    label: "Dibatalkan",
    badgeClass: "bg-gray-100 text-gray-700 ring-1 ring-gray-200",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; badgeClass: string }
> = {
  UNPAID: {
    label: "Belum Dibayar",
    badgeClass: "bg-amber-50 text-amber-700",
  },
  PAID: {
    label: "Lunas",
    badgeClass: "bg-emerald-50 text-emerald-700",
  },
  FAILED: {
    label: "Gagal",
    badgeClass: "bg-red-50 text-red-700",
  },
  REFUNDED: {
    label: "Dana Dikembalikan",
    badgeClass: "bg-sky-50 text-sky-700",
  },
};

// BARU: Metadata metode pembayaran simulator
export const PAYMENT_METHOD_OPTIONS: Array<{
  id: PaymentMethod;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: "VIRTUAL_ACCOUNT_BCA",
    label: "BCA Virtual Account",
    shortLabel: "BCA VA",
    description: "Nomor Virtual Account otomatis (prefix 8801)",
  },
  {
    id: "VIRTUAL_ACCOUNT_MANDIRI",
    label: "Mandiri Virtual Account",
    shortLabel: "Mandiri VA",
    description: "Nomor Virtual Account otomatis (prefix 8902)",
  },
  {
    id: "QRIS",
    label: "QRIS Instan",
    shortLabel: "QRIS",
    description: "Kode referensi QRIS untuk semua e-wallet & mobile banking",
  },
  {
    id: "EWALLET_GOPAY",
    label: "GoPay / E-Wallet",
    shortLabel: "GoPay",
    description: "Pembayaran instan via kode referensi e-wallet",
  },
];

export const getPaymentMethodLabel = (method: PaymentMethod): string => {
  return (
    PAYMENT_METHOD_OPTIONS.find((item) => item.id === method)?.label ?? method
  );
};

const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const parseOrderMoney = (value: string | number): number => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const formatOrderMoney = (value: string | number): string => {
  return idrFormatter.format(parseOrderMoney(value));
};
