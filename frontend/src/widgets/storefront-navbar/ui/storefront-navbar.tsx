import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { Link, Outlet, useLocation, useSearchParams } from "react-router-dom"; // v7: dari "react-router"
import { useCart } from "@/entities/cart";
// Ganti import ini dengan hook/store /auth/me yang sudah ada di proyek Bos (misal dari @/entities/user atau @/features/auth)
import { useLogout } from "@/features/auth-logout";

import { cn } from "@/shared/lib/cn";
import { useSessionStore } from "@/entities/session";

interface NavItem {
  label: string;
  to: string;
  collection: string | null;
}

const STOREFRONT_NAV_ITEMS: NavItem[] = [
  { label: "Semua Koleksi", to: "/products", collection: null },
  {
    label: "New Arrivals",
    to: "/products?collection=new_arrivals",
    collection: "new_arrivals",
  },
  {
    label: "Best Sellers",
    to: "/products?collection=best_sellers",
    collection: "best_sellers",
  },
];

export interface StorefrontNavbarProps {
  brandName?: string;
}

export const StorefrontLayout = () => (
  <div className="min-h-screen bg-gray-50/40">
    <StorefrontNavbar />
    <Outlet />
  </div>
);

export const StorefrontNavbar = ({
  brandName = "CALLE",
}: StorefrontNavbarProps) => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Langsung baca session user dari entity/feature auth (GET /api/v1/auth/me)
  const user = useSessionStore((s) => s.user);
  const userStatus = useSessionStore((s) => s.status);
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const isAuthenticated = Boolean(user);
  const isAdmin = user?.role === "ADMIN";

  // Query cart hanya jalan jika user sudah terautentikasi (tidak tembak 401 saat guest)
  const { data: cart } = useCart({
    enabled: isAuthenticated,
  });

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const totalQuantity = isAuthenticated ? (cart?.total_quantity ?? 0) : 0;
  const badgeLabel = totalQuantity > 99 ? "99+" : String(totalQuantity);

  const activeCollection = searchParams.get("collection");
  const isCatalogPath = location.pathname === "/products";
  const isCartPath = location.pathname === "/cart";
  const isOrdersPath = location.pathname.startsWith("/orders");

  const isNavItemActive = (item: NavItem) => {
    if (!isCatalogPath) return false;
    if (item.collection === null) return !activeCollection;
    return activeCollection === item.collection;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
      <div className="flex items-center justify-between h-16 gap-4 px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {/* Kiri: Tombol Menu Mobile + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="storefront-mobile-nav"
            aria-label={
              mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
            }
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center p-2 text-gray-700 rounded-lg hover:bg-gray-100 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>

          <Link
            to="/products"
            className="text-lg font-bold tracking-wider text-gray-900"
          >
            {brandName}
          </Link>
        </div>

        {/* Tengah: Navigasi Katalog Desktop */}
        <nav
          aria-label="Navigasi utama toko"
          className="items-center hidden gap-6 md:flex"
        >
          {STOREFRONT_NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-sm font-medium transition-colors",
                  active
                    ? "text-gray-900 underline decoration-2 underline-offset-8"
                    : "text-gray-500 hover:text-gray-900",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Kanan: Admin Panel (ADMIN) + Pesanan Saya + Keranjang + Auth */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {isAdmin && (
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gray-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-gray-800"
            >
              <LayoutDashboard className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Admin Panel</span>
            </Link>
          )}

          {isAuthenticated && (
            <Link
              to="/orders"
              aria-current={isOrdersPath ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                isOrdersPath
                  ? "border-gray-900 bg-gray-900 text-white"
                  : "border-gray-200 bg-white text-gray-800 hover:border-gray-300 hover:bg-gray-50",
              )}
            >
              <Package className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Pesanan Saya</span>
            </Link>
          )}

          <Link
            to="/cart"
            aria-label={
              totalQuantity > 0
                ? `Keranjang belanja, ${totalQuantity} item`
                : "Keranjang belanja kosong"
            }
            aria-current={isCartPath ? "page" : undefined}
            className={cn(
              "relative inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
              isCartPath
                ? "border-gray-900 bg-gray-900 text-white"
                : "border-gray-200 bg-white text-gray-800 hover:border-gray-300 hover:bg-gray-50",
            )}
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Keranjang</span>

            {totalQuantity > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none",
                  isCartPath
                    ? "bg-white text-gray-900"
                    : "bg-gray-900 text-white",
                )}
              >
                {badgeLabel}
              </span>
            )}
          </Link>

          {userStatus !== "loading" &&
            (user ? (
              <div className="items-center hidden gap-2 md:flex">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 px-2.5 py-2 text-xs font-medium text-gray-700">
                  <User className="size-3.5 text-gray-500" aria-hidden="true" />
                  <span className="truncate max-w-32">{user.email}</span>
                </span>

                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={() => logout()}
                  aria-label="Keluar dari akun"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-2.5 py-2 text-xs font-medium text-gray-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                >
                  <LogOut className="size-3.5" aria-hidden="true" />
                  <span>{isLoggingOut ? "..." : "Keluar"}</span>
                </button>
              </div>
            ) : (
              <Link
                to="/account"
                state={{ from: `${location.pathname}${location.search}` }}
                className="px-3 py-2 text-xs font-semibold text-gray-800 bg-white border border-gray-300 rounded-xl hover:border-gray-900"
              >
                Masuk
              </Link>
            ))}
        </div>
      </div>

      {/* Dropdown Navigasi Mobile */}
      {mobileMenuOpen && (
        <nav
          id="storefront-mobile-nav"
          aria-label="Navigasi mobile toko"
          className="px-4 py-3 bg-white border-t border-gray-200 md:hidden"
        >
          <ul className="space-y-1">
            {STOREFRONT_NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-3 py-2 text-sm font-medium",
                      active
                        ? "bg-gray-900 text-white"
                        : "text-gray-700 hover:bg-gray-100",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}

            {isAdmin && (
              <li className="pt-1 border-t border-gray-100">
                <Link
                  to="/admin/orders"
                  className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-gray-900 rounded-lg hover:bg-gray-800"
                >
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  <span>Admin Panel</span>
                </Link>
              </li>
            )}

            {isAuthenticated && (
              <li className="pt-1 border-t border-gray-100">
                <Link
                  to="/orders"
                  aria-current={isOrdersPath ? "page" : undefined}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-sm font-medium",
                    isOrdersPath
                      ? "bg-gray-900 text-white"
                      : "text-gray-700 hover:bg-gray-100",
                  )}
                >
                  Pesanan Saya
                </Link>
              </li>
            )}

            {user && (
              <li className="flex items-center justify-between border-t border-gray-100 px-3 pt-2.5 text-xs">
                <span className="text-gray-500 truncate">{user.email}</span>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={() => logout()}
                  className="inline-flex items-center gap-1 font-semibold text-red-600 hover:underline disabled:opacity-50"
                >
                  <LogOut className="size-3.5" aria-hidden="true" />
                  <span>{isLoggingOut ? "Keluar..." : "Keluar"}</span>
                </button>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
};
