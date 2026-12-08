import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom"; // v7: dari "react-router"
import { toast } from "sonner";
import {
  addToCart,
  cartKeys,
  type AddToCartPayload,
  type Cart,
} from "@/entities/cart";
import { getErrorMessage, isApiError } from "@/shared/api";

export interface UseAddToCartOptions {
  onSuccess?: (cart: Cart) => void;
  loginRedirectPath?: string;
}

export const useAddToCart = (options: UseAddToCartOptions = {}) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationFn: (payload: AddToCartPayload) => addToCart(payload),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(cartKeys.detail(), updatedCart);
      toast.success("Produk ditambahkan ke keranjang");
      options.onSuccess?.(updatedCart);
    },
    onError: (error) => {
      if (isApiError(error) && error.status === 401) {
        toast.info("Silakan login terlebih dahulu untuk berbelanja");
        navigate(options.loginRedirectPath ?? "/account", {
          state: { from: `${location.pathname}${location.search}` },
        });
        return;
      }

      toast.error(getErrorMessage(error));
    },
  });
};