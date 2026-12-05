import type { Role, SessionUser } from "@/entities/session";

// Sementara: BUYER ke "/" sampai storefront ada.
const ROLE_HOME: Record<Role, string> = { ADMIN: "/admin/products", BUYER: "/" };

// ProtectedRoute menyimpan lokasi asal di router state (bukan URL), jadi tidak bisa diisi dari luar.
const getRedirectTarget = (state: unknown): string | null => {
  const from = (state as { from?: { pathname?: string; search?: string; hash?: string } } | null)
    ?.from;
  if (!from?.pathname) return null;
  return `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
};

// Hanya path internal, dan bukan /login (hindari loop).
const isSafeInternalPath = (path: string) =>
  path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/login");

export const getPostLoginPath = (user: SessionUser, state: unknown): string => {
  const target = getRedirectTarget(state);
  const allowed = target && isSafeInternalPath(target) && (user.role === "ADMIN" || !target.startsWith("/admin"));
  return allowed ? target : ROLE_HOME[user.role];
};