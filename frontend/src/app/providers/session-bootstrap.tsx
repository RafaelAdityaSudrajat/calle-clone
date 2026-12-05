import { useEffect, type ReactNode } from "react";
import { getMe, useSessionStore } from "@/entities/session";

export const SessionBootstrap = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    const controller = new AbortController();
    const { setUser, clear } = useSessionStore.getState();

    getMe(controller.signal)
      .then(setUser)
      .catch(() => {
        // Diabaikan bila efek dibatalkan (StrictMode di dev menjalankan efek dua kali).
        if (!controller.signal.aborted) clear();
      });

    return () => controller.abort();
  }, []);

  return children;
};