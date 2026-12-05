import { getMe } from "../api/session-api";
import { useSessionStore } from "./session-store";

// Best-effort: dipakai setelah verifikasi email agar status UNVERIFIED → ACTIVE ikut berubah.
export const syncSessionUser = async (): Promise<void> => {
  try {
    useSessionStore.getState().setUser(await getMe());
  } catch {
    // Kegagalan sesi sudah ditangani interceptor; sisanya diperbarui saat pemuatan berikutnya.
  }
};