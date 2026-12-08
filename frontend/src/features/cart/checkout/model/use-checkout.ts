import { useCallback, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  cartKeys,
  checkoutCart,
  priceChangedDetailsSchema,
  type CheckoutPayload,
  type CheckoutResult,
  type PriceChangeItem,
} from "@/entities/cart";
import { getErrorMessage, isApiError } from "@/shared/api";

export interface UseCheckoutOptions {
  onSuccess?: (result: CheckoutResult) => void;
}

export const useCheckout = (options: UseCheckoutOptions = {}) => {
  const queryClient = useQueryClient();

  // Satu Idempotency-Key per sesi/percobaan checkout agar retry jaringan aman
  const idempotencyKeyRef = useRef<string>(crypto.randomUUID());

  const [priceChanges, setPriceChanges] = useState<PriceChangeItem[] | null>(
    null,
  );
  const [pendingPayload, setPendingPayload] = useState<CheckoutPayload | null>(
    null,
  );

  const mutation = useMutation({
    mutationFn: (payload: CheckoutPayload) =>
      checkoutCart(payload, { idempotencyKey: idempotencyKeyRef.current }),

    onSuccess: async (result) => {
      setPriceChanges(null);
      setPendingPayload(null);
      // Rotasi key setelah order berhasil dibuat
      idempotencyKeyRef.current = crypto.randomUUID();

      await queryClient.invalidateQueries({ queryKey: cartKeys.all });

      toast.success(
        result.idempotent_replay
          ? "Pesanan Anda sudah tercatat sebelumnya"
          : "Pesanan berhasil dibuat!",
      );
      options.onSuccess?.(result);
    },

    onError: (error, variables) => {
      // Tangkap 409 PRICE_CHANGED dari backend untuk menampilkan dialog konfirmasi
      if (isApiError(error) && error.code === "PRICE_CHANGED") {
        const parsed = priceChangedDetailsSchema.safeParse(error.details);
        setPriceChanges(parsed.success ? parsed.data.price_changes : []);
        setPendingPayload(variables);
        // Rotasi key untuk percobaan konfirmasi berikutnya
        idempotencyKeyRef.current = crypto.randomUUID();
        return;
      }

      toast.error(getErrorMessage(error));
    },
  });

  const submitCheckout = useCallback(
    (payload: CheckoutPayload) => {
      mutation.mutate(payload);
    },
    [mutation],
  );

  const confirmPriceChangeAndCheckout = useCallback(() => {
    if (!pendingPayload) return;
    mutation.mutate({
      ...pendingPayload,
      confirm_price_change: true,
    });
  }, [mutation, pendingPayload]);

  const dismissPriceChange = useCallback(() => {
    setPriceChanges(null);
    setPendingPayload(null);
    // Refresh cart agar harga terbaru langsung sinkron di ringkasan belanja
    void queryClient.invalidateQueries({ queryKey: cartKeys.all });
  }, [queryClient]);

  return {
    ...mutation,
    submitCheckout,
    priceChanges,
    confirmPriceChangeAndCheckout,
    dismissPriceChange,
  };
};