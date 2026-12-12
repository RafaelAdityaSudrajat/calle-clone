import type { ReactNode } from "react";
import { Outlet } from "react-router-dom"; // v7: dari "react-router"
import { AdminNavbar, type AdminNavbarProps } from "./admin-navbar";

export interface AdminLayoutProps extends AdminNavbarProps {
  children?: ReactNode;
}

export const AdminLayout = ({
  children,
  adminEmail,
  onLogout,
  isLoggingOut,
}: AdminLayoutProps) => {
  return (
    <div className="min-h-screen text-gray-900 bg-gray-50/50">
      <AdminNavbar
        adminEmail={adminEmail}
        onLogout={onLogout}
        isLoggingOut={isLoggingOut}
      />
      {children ?? <Outlet />}
    </div>
  );
};