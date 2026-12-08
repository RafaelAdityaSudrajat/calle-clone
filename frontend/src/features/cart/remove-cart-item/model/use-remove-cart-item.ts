import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cartKeys, removeCartItem } from "@/entities/cart";
import { getErrorMessage } from "@/shared/api";

export const useRemoveCartItem = (cartItemId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => removeCartItem(cartItemId),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(cartKeys.detail(), updatedCart);
      toast.success("Item dihapus dari keranjang");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
};