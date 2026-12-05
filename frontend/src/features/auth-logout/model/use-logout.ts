import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { logout, useSessionStore } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      useSessionStore.getState().clear();
      queryClient.clear();
    },
    // Gagal di server = refresh token belum dicabut: jangan pura-pura sudah keluar.
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};