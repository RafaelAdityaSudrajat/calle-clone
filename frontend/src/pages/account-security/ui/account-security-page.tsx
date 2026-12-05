import { Link } from "react-router-dom"; // v7: dari "react-router"
import { AccountSecurityCard } from "@/widgets/account-security";
import LayoutSecondary from "@/widgets/layout/LayoutSecondary";

export const AccountSecurityPage = () => (
  <LayoutSecondary>
    <div className="flex justify-center min-h-screen pt-3 bg-gray-100">
      <div className="w-full px-4 mx-auto lg:w-[55%]">
        <nav aria-label="Breadcrumb" className="mb-3">
          <Link to="/account" className="text-xs text-gray-500 hover:text-gray-900">
            ← Akun saya
          </Link>
        </nav>

        <h1 className="mb-6 text-xl font-semibold text-gray-800">Keamanan akun</h1>

        <AccountSecurityCard />
      </div>
    </div>
  </LayoutSecondary>
);