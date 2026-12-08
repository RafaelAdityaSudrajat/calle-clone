import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import {
  formatCartMoney,
  UNAVAILABLE_REASON_LABELS,
} from "../model/cart.helpers";
import type { CartItem } from "../model/cart.schema";

export interface CartItemCardProps {
  item: CartItem;
  actions?: ReactNode;
}

export const CartItemCard = ({ item, actions }: CartItemCardProps) => {
  const variantLabel = [item.color, item.size].filter(Boolean).join(" / ");
  const unavailableMessage = item.unavailable_reason
    ? UNAVAILABLE_REASON_LABELS[item.unavailable_reason]
    : null;

  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-white p-4 sm:flex-row sm:items-start",
        item.is_available
          ? "border-gray-200"
          : "border-amber-200 bg-amber-50/40",
      )}
    >
      {/* Thumbnail Produk */}
      <div className="aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100 sm:w-24">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.product_name}
            loading="lazy"
            className={cn(
              "size-full object-cover",
              !item.is_available && "opacity-65",
            )}
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[11px] text-gray-400">
            No image
          </div>
        )}
      </div>

      {/* Detail Item */}
      <div className="flex flex-col justify-between flex-1 gap-3">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-gray-900">
              {item.product_name}
            </h3>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
              {variantLabel && (
                <span className="font-medium text-gray-700">{variantLabel}</span>
              )}
              <span>SKU: {item.sku}</span>
            </div>

            {/* Harga Satuan & Indikator Perubahan Harga (BR Cart) */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-sm font-medium text-gray-900">
                {formatCartMoney(item.unit_price)}
              </span>

              {item.price_changed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                  Harga berubah dari{" "}
                  <span className="line-through">
                    {formatCartMoney(item.price_at_add)}
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Subtotal Item */}
          <div className="text-left sm:text-right">
            <p className="text-xs text-gray-400">Subtotal</p>
            <p
              className={cn(
                "text-sm font-semibold",
                item.is_available
                  ? "text-gray-900"
                  : "text-gray-400 line-through",
              )}
            >
              {formatCartMoney(item.subtotal)}
            </p>
          </div>
        </div>

        {/* Peringatan Item Tidak Tersedia / Stok Kurang */}
        {unavailableMessage && (
          <div
            role="status"
            className="px-3 py-2 text-xs border rounded-lg border-amber-200 bg-amber-50 text-amber-900"
          >
            <p className="font-medium">{unavailableMessage}</p>
            {item.unavailable_reason === "INSUFFICIENT_STOCK" && (
              <p className="mt-0.5 text-amber-800">
                Stok tersedia saat ini: {item.available_stock} pcs. Kurangi jumlah
                atau hapus item agar dapat checkout.
              </p>
            )}
          </div>
        )}

        {/* Slot Kontrol Kuantitas & Hapus */}
        {actions && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100">
            {actions}
          </div>
        )}
      </div>
    </article>
  );
};