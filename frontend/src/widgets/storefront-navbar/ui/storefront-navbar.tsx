import { useEffect, useState, type ReactNode } from "react";
import { Menu, Package, ShoppingBag, X } from "lucide-react"; // BARU: tambah Package
import { Link, Outlet, useLocation, useSearchParams } from "react-router-dom"; // v7: dari "react-router"
import { useCart } from "@/entities/cart";
import { isApiError } from "@/shared/api";
import { cn } from "@/shared/lib/cn";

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
  /** Set false untuk sesi guest agar tidak memicu request GET /cart yang menghasilkan 401 */
  isAuthenticated?: boolean;
  /** Slot opsional di sisi kanan untuk tombol akun / logout */
  accountSlot?: ReactNode;
}

export const StorefrontLayout = () => (
  <div className="min-h-screen bg-gray-50/40">
    <StorefrontNavbar />
    <Outlet />
  </div>
);

export const StorefrontNavbar = ({
  brandName = "CALLE",
  isAuthenticated = true,
  accountSlot,
}: StorefrontNavbarProps) => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    data: cart,
    isError,
    error,
  } = useCart({
    enabled: isAuthenticated,
  });

  // Tutup menu mobile otomatis saat rute atau filter koleksi berubah
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const isUnauthorized = isError && isApiError(error) && error.status === 401;
  const showBuyerLinks = isAuthenticated && !isUnauthorized; // BARU
  const totalQuantity = showBuyerLinks ? (cart?.total_quantity ?? 0) : 0; // BARU
  const badgeLabel = totalQuantity > 99 ? "99+" : String(totalQuantity);

  const activeCollection = searchParams.get("collection");
  const isCatalogPath = location.pathname === "/products";
  const isCartPath = location.pathname === "/cart";
  const isOrdersPath = location.pathname.startsWith("/orders"); // BARU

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
            aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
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

        {/* Kanan: Aksi Akun + Pesanan Saya + Ikon Keranjang dengan Badge Real-time */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {accountSlot ??
            (!showBuyerLinks ? ( // BARU
              <Link
                to="/login"
                state={{ from: `${location.pathname}${location.search}` }}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
              >
                Masuk
              </Link>
            ) : null)}

          {/* BARU: Link Pesanan Saya */}
          {showBuyerLinks && (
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

            {/* BARU: Link Pesanan Saya di menu mobile */}
            {showBuyerLinks && (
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
          </ul>
        </nav>
      )}
    </header>
  );
};