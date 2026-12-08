import { formatRupiah } from "@/shared/utils/formatRupiah";
import type { OrderStatus, PaymentStatus } from "./order.schema";

export const parseOrderMoney = (value: string): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const formatOrderMoney = (value: string): string =>
  formatRupiah(parseOrderMoney(value));

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  PENDING_PAYMENT: {
    label: "Menunggu Pembayaran",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  PAID: {
    label: "Dibayar / Diproses",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  CANCELLED: {
    label: "Dibatalkan",
    className: "bg-gray-100 text-gray-700 border-gray-200",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  UNPAID: {
    label: "Belum Dibayar",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  PAID: {
    label: "Lunas",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  FAILED: {
    label: "Gagal",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  REFUNDED: {
    label: "Dikembalikan (Refund)",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
};