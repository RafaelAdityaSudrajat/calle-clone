import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { catalogKeys } from "@/entities/catalog";
import {
  cancelOrder,
  orderKeys,
  type CancelOrderPayload,
  type OrderDetail,
} from "@/entities/order";
import { getErrorMessage } from "@/shared/api";

export interface UseCancelOrderOptions {
  onSuccess?: (updatedOrder: OrderDetail) => void;
}

export const useCancelOrder = (
  orderId: string,
  options: UseCancelOrderOptions = {},
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CancelOrderPayload = {}) =>
      cancelOrder(orderId, payload),
    onSuccess: async (updatedOrder) => {
      queryClient.setQueryData(orderKeys.detail(orderId), updatedOrder);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
        // Pembatalan mengembalikan stok varian sehingga status sold out di katalog terbarui
        queryClient.invalidateQueries({ queryKey: catalogKeys.all }),
      ]);
      toast.success("Pesanan berhasil dibatalkan");
      options.onSuccess?.(updatedOrder);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
};