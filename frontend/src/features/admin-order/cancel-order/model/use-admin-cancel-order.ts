import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { catalogKeys } from "@/entities/catalog";
import {
  adminOrderKeys,
  cancelAdminOrder,
  orderKeys,
  type AdminCancelOrderPayload,
  type AdminOrderDetail,
} from "@/entities/order";
import { getErrorMessage } from "@/shared/api";

export interface UseAdminCancelOrderOptions {
  onSuccess?: (updatedOrder: AdminOrderDetail) => void;
}

export const useAdminCancelOrder = (
  orderId: string,
  options: UseAdminCancelOrderOptions = {},
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AdminCancelOrderPayload) =>
      cancelAdminOrder(orderId, payload),
    onSuccess: async (updatedOrder) => {
      queryClient.setQueryData(adminOrderKeys.detail(orderId), updatedOrder);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) }),
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
        // Stok dipulihkan & soldCount dikurangi (jika refund) sehingga katalog ikut terbarui
        queryClient.invalidateQueries({ queryKey: catalogKeys.all }),
      ]);
      toast.success(
        updatedOrder.payment_status === "REFUNDED"
          ? "Pesanan dibatalkan dan dana di-refund"
          : "Pesanan berhasil dibatalkan",
      );
      options.onSuccess?.(updatedOrder);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
};