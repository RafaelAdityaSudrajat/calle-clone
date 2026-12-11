import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  adminOrderKeys,
  orderKeys,
  updateAdminOrderStatus,
  type AdminOrderDetail,
  type UpdateAdminOrderStatusPayload,
} from "@/entities/order";
import { getErrorMessage } from "@/shared/api";

export interface UseUpdateAdminOrderStatusOptions {
  onSuccess?: (updatedOrder: AdminOrderDetail) => void;
}

export const useUpdateAdminOrderStatus = (
  orderId: string,
  options: UseUpdateAdminOrderStatusOptions = {},
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateAdminOrderStatusPayload) =>
      updateAdminOrderStatus(orderId, payload),
    onSuccess: async (updatedOrder) => {
      queryClient.setQueryData(adminOrderKeys.detail(orderId), updatedOrder);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) }),
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
      ]);
      toast.success(`Status pesanan diperbarui ke ${updatedOrder.status}`);
      options.onSuccess?.(updatedOrder);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
};