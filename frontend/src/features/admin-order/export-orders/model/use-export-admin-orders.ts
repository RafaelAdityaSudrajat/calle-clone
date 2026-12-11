import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  exportAdminOrdersCsv,
  type AdminOrderFilterParams,
} from "@/entities/order";
import { getErrorMessage } from "@/shared/api";

export const useExportAdminOrders = () => {
  return useMutation({
    mutationFn: (filters: AdminOrderFilterParams) =>
      exportAdminOrdersCsv(filters),
    onSuccess: ({ filename }) => {
      toast.success(`File ${filename} berhasil diunduh`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
};