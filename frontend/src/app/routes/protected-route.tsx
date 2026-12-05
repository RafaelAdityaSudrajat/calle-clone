import { Navigate, Outlet, useLocation } from "react-router-dom"; // v7: dari "react-router"
import { useSessionStore, type Role } from "@/entities/session";
import { EmptyState, FullScreenLoader } from "@/shared/ui";

interface ProtectedRouteProps {
  /** Kosongkan jika cukup login saja. */
  allowedRoles?: readonly Role[];
  /** Tujuan jika belum login. Untuk login berbasis modal: halaman yang memuat modal. */
  redirectTo?: string;
}

export const ProtectedRoute = ({ allowedRoles, redirectTo = "/account" }: ProtectedRouteProps) => {
  const location = useLocation();
  const status = useSessionStore((s) => s.status);
  const user = useSessionStore((s) => s.user);

  if (status === "loading") return <FullScreenLoader label="Memuat sesi…" />;

  if (status === "unauthenticated" || !user) {
    // Simpan lokasi asal agar setelah login user kembali ke halaman ini.
    return <Navigate to={redirectTo} replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Login tapi tidak berhak: 403, bukan 401.
    return (
      <EmptyState
        title="Akses ditolak"
        description="Kamu tidak memiliki izin untuk membuka halaman ini."
      />
    );
  }

  return <Outlet />;
};