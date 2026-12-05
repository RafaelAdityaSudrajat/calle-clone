import { create } from "zustand";
import type { SessionUser } from "./session-schema";

export type SessionStatus = "loading" | "authenticated" | "unauthenticated";

interface SessionStore {
  status: SessionStatus;
  user: SessionUser | null;
  setUser: (user: SessionUser) => void;
  clear: () => void;
}

export const useSessionStore = create<SessionStore>()((set) => ({
  status: "loading", // belum tahu sampai /auth/me selesai
  user: null,
  setUser: (user) => set({ user, status: "authenticated" }),
  clear: () => set({ user: null, status: "unauthenticated" }),
}));