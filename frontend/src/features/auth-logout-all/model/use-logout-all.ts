import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { logoutAll, useSessionStore } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";

interface Options {
  onSuccess?: () => void;
}

export const useLogoutAll = ({ onSuccess }: Options = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutAll,
    onSuccess: () => {
      useSessionStore.getState().clear();
      queryClient.clear();
      toast.success("Berhasil keluar dari semua perangkat.");
      onSuccess?.();
    },
    // Gagal = sesi belum dicabut di server: jangan pura-pura sudah keluar.
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};