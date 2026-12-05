import { create } from "zustand";

export type AuthPopup = "login" | "register" | "forgot-password";

interface AuthDialogStore {
  activeAuthPopup: AuthPopup | null;
  setPopup: (popup: AuthPopup | null) => void;
}

export const useAuthDialogStore = create<AuthDialogStore>()((set) => ({
  activeAuthPopup: null,
  setPopup: (popup) => set({ activeAuthPopup: popup }),
}));

// Kompatibilitas: API sama dengan context lama.
export const useAuthModal = () => {
  const activeAuthPopup = useAuthDialogStore((s) => s.activeAuthPopup);
  const setPopup = useAuthDialogStore((s) => s.setPopup);

  return {
    activeAuthPopup,
    handleActiveAuthPopup: setPopup,
    closeAuthPopup: () => setPopup(null),
  };
};