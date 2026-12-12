import { useState } from "react";
import {
  BarChart3,
  ExternalLink,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  X,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom"; // v7: dari "react-router"
import { useAdminOrders } from "@/entities/order";
import { cn } from "@/shared/lib/cn";

export interface AdminNavbarProps {
  /** Opsional: tampilkan email admin yang sedang login */
  adminEmail?: string;
  /** Opsional: handler logout jika ingin menampilkan tombol keluar di navbar admin */
  onLogout?: () => void;
  isLoggingOut?: boolean;
}

export const AdminNavbar = ({
  adminEmail,
  onLogout,
  isLoggingOut = false,
}: AdminNavbarProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Query ringan (limit=1) untuk mengambil jumlah pesanan PAID yang perlu segera diproses
  const { data: paidOrdersData } = useAdminOrders({
    page: 1,
    limit: 1,
    status: "PAID",
  });
  const pendingFulfillmentCount = paidOrdersData?.pagination.total ?? 0;

  const navItems = [
    {
      to: "/admin", // BARU: Menu utama Dashboard
      label: "Dashboard",
      icon: BarChart3,
      badge: 0,
      end: true, // Wajib end=true agar tidak ikut aktif saat membuka /admin/products atau /admin/orders
    },
    {
      to: "/admin/products",
      label: "Manajemen Produk",
      icon: Package,
      badge: 0,
      end: false,
    },
    {
      to: "/admin/orders",
      label: "Manajemen Pesanan",
      icon: ShoppingBag,
      badge: pendingFulfillmentCount,
      end: false,
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-xs">
      <div className="flex items-center justify-between h-16 gap-4 px-4 py-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {/* Kiri: Brand Admin + Navigasi Utama Desktop */}
        <div className="flex items-center gap-8">
          <Link to="/admin" className="flex items-center gap-2.5 text-gray-900">
            <span className="text-base font-bold tracking-tight">CALLE</span>
            <span className="rounded-md bg-gray-900 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase">
              Admin
            </span>
          </Link>

          <nav
            aria-label="Navigasi Admin"
            className="hidden items-center gap-1.5 md:flex"
          >
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors",
                      isActive
                        ? "bg-gray-900 text-white"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                      {item.badge > 0 && (
                        <span
                          title={`${item.badge} pesanan baru menunggu dikemas`}
                          className={cn(
                            "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                            isActive
                              ? "bg-white text-gray-900"
                              : "bg-emerald-100 text-emerald-800",
                          )}
                        >
                          {item.badge > 99 ? "99+" : item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Kanan: Link Storefront, Info Admin, & Tombol Mobile Menu */}
        <div className="flex items-center gap-2.5">
          {adminEmail && (
            <span className="hidden text-xs text-gray-500 truncate max-w-44 lg:inline">
              {adminEmail}
            </span>
          )}

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:border-gray-900 hover:text-gray-900"
          >
            <span>Lihat Toko</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>

          {onLogout && (
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={onLogout}
              aria-label="Keluar dari akun admin"
              className="hidden items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 md:inline-flex"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              <span>{isLoggingOut ? "Keluar..." : "Keluar"}</span>
            </button>
          )}

          {/* Tombol Hamburger Mobile */}
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="admin-mobile-nav"
            aria-label={mobileMenuOpen ? "Tutup menu admin" : "Buka menu admin"}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center p-2 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-100 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Drawer Navigasi Mobile */}
      {mobileMenuOpen && (
        <div
          id="admin-mobile-nav"
          className="px-4 py-3 bg-white border-t border-gray-200 md:hidden"
        >
          <nav aria-label="Navigasi Admin Mobile" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-semibold",
                      isActive
                        ? "bg-gray-900 text-white"
                        : "text-gray-700 hover:bg-gray-100",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5">
                        <Icon className="size-4" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>

                      {item.badge > 0 && (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-bold",
                            isActive
                              ? "bg-white text-gray-900"
                              : "bg-emerald-100 text-emerald-800",
                          )}
                        >
                          {item.badge} baru
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {(adminEmail || onLogout) && (
            <div className="flex items-center justify-between pt-3 mt-3 text-xs border-t border-gray-100">
              <span className="text-gray-500 truncate">
                {adminEmail ?? "Sesi Admin"}
              </span>

              {onLogout && (
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-red-600 hover:underline disabled:opacity-50"
                >
                  <LogOut className="size-3.5" aria-hidden="true" />
                  <span>{isLoggingOut ? "Keluar..." : "Keluar"}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
