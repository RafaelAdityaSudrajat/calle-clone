import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { catalogKeys } from "@/entities/catalog";
import {
  initiateOrderPayment,
  orderKeys,
  simulatePayment,
  type InitiatePaymentPayload,
  type OrderDetail,
  type PaymentAttempt,
  type SimulatePaymentPayload,
} from "@/entities/order";
import { getErrorMessage } from "@/shared/api";

export interface UseInitiatePaymentOptions {
  onSuccess?: (payment: PaymentAttempt) => void;
}

export const useInitiatePayment = (
  orderId: string,
  options: UseInitiatePaymentOptions = {},
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: InitiatePaymentPayload) =>
      initiateOrderPayment(orderId, payload),
    onSuccess: async (payment) => {
      queryClient.setQueryData<OrderDetail>(
        orderKeys.detail(orderId),
        (prev) => (prev ? { ...prev, active_payment: payment } : prev),
      );
      await queryClient.invalidateQueries({
        queryKey: orderKeys.detail(orderId),
      });
      toast.success("Kode pembayaran berhasil dibuat");
      options.onSuccess?.(payment);
    },
    onError: async (error) => {
      toast.error(getErrorMessage(error));
      // Sinkronkan ulang jika backend mengembalikan ORDER_EXPIRED / ORDER_NOT_PAYABLE
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) }),
        queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
      ]);
    },
  });
};

export interface UseSimulatePaymentOptions {
  onSuccess?: (updatedOrder: OrderDetail, action: "PAY" | "FAIL") => void;
}

export const useSimulatePayment = (
  orderId: string,
  options: UseSimulatePaymentOptions = {},
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      paymentId,
      action,
    }: SimulatePaymentPayload & { paymentId: string }) =>
      simulatePayment(paymentId, { action }),
    onSuccess: async (updatedOrder, variables) => {
      queryClient.setQueryData(orderKeys.detail(orderId), updatedOrder);

      if (variables.action === "PAY" && updatedOrder.status === "PAID") {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
          // soldCount varian bertambah saat PAID sehingga urutan best_sellers katalog terbarui
          queryClient.invalidateQueries({ queryKey: catalogKeys.all }),
        ]);
        toast.success("Simulasi pembayaran berhasil! Pesanan telah lunas.");
      } else if (variables.action === "FAIL") {
        toast.warning(
          "Simulasi pembayaran gagal. Silakan coba lagi atau pilih metode pembayaran lain.",
        );
      }

      options.onSuccess?.(updatedOrder, variables.action);
    },
    onError: async (error) => {
      toast.error(getErrorMessage(error));
      await queryClient.invalidateQueries({
        queryKey: orderKeys.detail(orderId),
      });
    },
  });
};