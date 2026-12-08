import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  productKeys,
  updateProductImageColor,
  type UpdateImageColorPayload,
} from "@/entities/product";
import { getErrorMessage } from "@/shared/api";

export const useUpdateImageColor = (productId: string, imageId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateImageColorPayload) =>
      updateProductImageColor(productId, imageId, payload),
    onSuccess: async (updated) => {
      await queryClient.invalidateQueries({ queryKey: productKeys.all });
      toast.success(
        updated.color
          ? `Warna gambar diubah ke ${updated.color}`
          : "Label warna gambar dilepas",
      );
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
};