import { formatRupiah } from "@/shared/utils/formatRupiah";
import type { UnavailableReason } from "./cart.schema";

export const parseMoneyString = (value: string): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const formatCartMoney = (value: string): string =>
  formatRupiah(parseMoneyString(value));

export const UNAVAILABLE_REASON_LABELS: Record<UnavailableReason, string> = {
  PRODUCT_NOT_ACTIVE: "Produk sedang tidak aktif atau ditarik dari katalog.",
  PRODUCT_DELETED: "Produk sudah dihapus dan tidak lagi tersedia.",
  VARIANT_DELETED: "Varian ukuran/warna ini sudah tidak tersedia.",
  OUT_OF_STOCK: "Stok varian ini sedang habis.",
  INSUFFICIENT_STOCK: "Jumlah di keranjang melebihi stok yang tersisa.",
};