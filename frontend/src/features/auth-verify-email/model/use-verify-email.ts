import { useQuery } from "@tanstack/react-query";
import { syncSessionUser, useSessionStore, verifyEmail } from "@/entities/session";

/**
 * Memverifikasi saat halaman dibuka. Memakai useQuery (bukan useEffect + mutation) karena
 * token SEKALI PAKAI: StrictMode di dev memasang komponen dua kali, dan query dengan key yang
 * sama hanya mengirim satu request. Semua refetch otomatis dimatikan supaya token tidak
 * pernah terkirim dua kali.
 */
export const useVerifyEmail = (token: string | null) =>
  useQuery({
    queryKey: ["auth", "verify-email", token],
    queryFn: async () => {
      const result = await verifyEmail(token!);
      // Jika user sedang login di browser ini, perbarui statusnya (UNVERIFIED → ACTIVE).
      if (useSessionStore.getState().status === "authenticated") await syncSessionUser();
      return result;
    },
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });