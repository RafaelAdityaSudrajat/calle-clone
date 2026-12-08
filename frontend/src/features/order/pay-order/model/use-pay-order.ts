import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { catalogKeys } from "@/entities/catalog";
import {
  orderKeys,
  payOrder,
  type OrderDetail,
  type PayOrderPayload,
} from "@/entities/order";
import { getErrorMessage } from "@/shared/api";

export interface UsePayOrderOptions {
  onSuccess?: (updatedOrder: OrderDetail) => void;
}

export const usePayOrder = (
  orderId: string,
  options: UsePayOrderOptions = {},
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PayOrderPayload = {}) => payOrder(orderId, payload),
    onSuccess: async (updatedOrder) => {
      queryClient.setQueryData(orderKeys.detail(orderId), updatedOrder);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
        // soldCount varian bertambah saat PAID sehingga urutan best_sellers katalog ikut terbarui
        queryClient.invalidateQueries({ queryKey: catalogKeys.all }),
      ]);
      toast.success("Pembayaran berhasil dikonfirmasi!");
      options.onSuccess?.(updatedOrder);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
};