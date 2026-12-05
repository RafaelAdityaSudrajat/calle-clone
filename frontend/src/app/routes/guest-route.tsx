import { Navigate, Outlet, useLocation } from "react-router-dom"; // v7: dari "react-router"
import { useSessionStore } from "@/entities/session";
import { FullScreenLoader } from "@/shared/ui";
import { getPostLoginPath } from "../../entities/session/lib/post-login-path";

export const GuestRoute = () => {
  const location = useLocation();
  const status = useSessionStore((s) => s.status);
  const user = useSessionStore((s) => s.user);

  if (status === "loading") return <FullScreenLoader label="Memuat sesi…" />;

  // Sekaligus menangani redirect setelah login sukses: form login cukup mengisi session store.
  if (status === "authenticated" && user) {
    return <Navigate to={getPostLoginPath(user, location.state)} replace />;
  }

  return <Outlet />;
};