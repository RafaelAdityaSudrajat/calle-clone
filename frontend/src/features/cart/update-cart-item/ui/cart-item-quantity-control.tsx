import type { CartItem } from "@/entities/cart";
import { useUpdateCartItem } from "../model/use-update-cart-item";

export interface CartItemQuantityControlProps {
  item: CartItem;
}

export const CartItemQuantityControl = ({
  item,
}: CartItemQuantityControlProps) => {
  const { mutate, isPending } = useUpdateCartItem(item.id);

  // Sesuai aturan backend: produk non-ACTIVE / deleted / stok 0 tidak boleh di-update quantity-nya
  const isBlockedFromUpdate =
    item.unavailable_reason === "PRODUCT_NOT_ACTIVE" ||
    item.unavailable_reason === "PRODUCT_DELETED" ||
    item.unavailable_reason === "VARIANT_DELETED" ||
    item.unavailable_reason === "OUT_OF_STOCK" ||
    item.available_stock <= 0;

  const canDecrement = !isBlockedFromUpdate && !isPending && item.quantity > 1;
  const canIncrement =
    !isBlockedFromUpdate &&
    !isPending &&
    item.quantity < item.available_stock;

  const showQuickAdjustStock =
    item.unavailable_reason === "INSUFFICIENT_STOCK" &&
    item.available_stock > 0;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        aria-label={`Jumlah untuk ${item.product_name}`}
        className="inline-flex items-center bg-white border border-gray-300 rounded-lg"
      >
        <button
          type="button"
          disabled={!canDecrement}
          onClick={() => mutate({ quantity: item.quantity - 1 })}
          aria-label="Kurangi jumlah"
          className="px-2.5 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          −
        </button>

        <span className="text-xs font-semibold text-center text-gray-900 min-w-8">
          {item.quantity}
        </span>

        <button
          type="button"
          disabled={!canIncrement}
          onClick={() => mutate({ quantity: item.quantity + 1 })}
          aria-label="Tambah jumlah"
          className="px-2.5 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>

      {!isBlockedFromUpdate && item.available_stock < 5 && (
        <span className="text-xs text-amber-700">
          Maks. {item.available_stock} pcs
        </span>
      )}

      {showQuickAdjustStock && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => mutate({ quantity: item.available_stock })}
          className="text-xs font-medium text-indigo-600 hover:underline disabled:opacity-50"
        >
          Sesuaikan ke {item.available_stock} pcs
        </button>
      )}
    </div>
  );
};