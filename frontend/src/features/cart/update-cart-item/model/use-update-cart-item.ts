import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  cartKeys,
  updateCartItem,
  type UpdateCartItemPayload,
} from "@/entities/cart";
import { getErrorMessage } from "@/shared/api";

export const useUpdateCartItem = (cartItemId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCartItemPayload) =>
      updateCartItem(cartItemId, payload),
    onSuccess: (updatedCart, variables) => {
      queryClient.setQueryData(cartKeys.detail(), updatedCart);
      if (variables.quantity === 0) {
        toast.success("Item dihapus dari keranjang");
      }
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
};