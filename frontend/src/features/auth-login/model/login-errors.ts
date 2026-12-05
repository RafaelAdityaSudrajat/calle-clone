import { isApiError } from "@/shared/api";
import { formatWait } from "@/shared/lib/format-duration";

/**
 * Pesan untuk error yang layak tampil di dalam form. Null = bukan error form
 * (jaringan putus, 5xx), tampilkan sebagai toast.
 */
export const describeLoginError = (error: unknown): string | null => {
  if (!isApiError(error)) return null;

  switch (error.status) {
    case 401: // kredensial salah
    case 409: // akun terkunci atau ditangguhkan (pesan dari backend)
      return error.message;
    case 429:
      return error.retryAfterSeconds
        ? `Terlalu banyak percobaan. Coba lagi dalam ${formatWait(error.retryAfterSeconds)}.`
        : error.message;
    default:
      return null;
  }
};