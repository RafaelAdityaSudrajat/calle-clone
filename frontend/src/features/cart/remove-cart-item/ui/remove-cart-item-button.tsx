import { useRemoveCartItem } from "../model/use-remove-cart-item";

export interface RemoveCartItemButtonProps {
  cartItemId: string;
  productName: string;
}

export const RemoveCartItemButton = ({
  cartItemId,
  productName,
}: RemoveCartItemButtonProps) => {
  const { mutate, isPending } = useRemoveCartItem(cartItemId);

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => mutate()}
      aria-label={`Hapus ${productName} dari keranjang`}
      className="text-xs font-medium text-red-600 hover:text-red-700 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPending ? "Menghapus..." : "Hapus"}
    </button>
  );
};