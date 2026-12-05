import type { QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSessionStore } from "@/entities/session";
import { setSessionExpiredHandler } from "@/shared/api";

export const registerSessionHandlers = (queryClient: QueryClient) => {
  setSessionExpiredHandler(() => {
    const { status, clear } = useSessionStore.getState();
    if (status === "unauthenticated") return; // idempotent

    clear();
    queryClient.clear(); // buang cache data sesi sebelumnya
    // Tanpa toast saat bootstrap (pengunjung yang belum pernah login).
    if (status === "authenticated") {
      toast.info("Sesi kamu telah berakhir. Silakan login kembali.");
    }
  });
};