import LayoutSecondary from "@/widgets/layout/LayoutSecondary";
// import AccountAction from "../../widgets/account/AccountAction";
import LoginModal from "@/widgets/auth/LoginModal";
import RegisterModal from "@/widgets/auth/RegisterModal";
import { useSessionStore } from "@/entities/session";
import { LogoutButton } from "@/features/auth-logout";
import { useAuthDialogStore } from "@/features/auth/model/auth-dialog.store";
import { VerifyEmailBanner } from "@/widgets/verify-email-banner";
import ForgotPasswordModal from "@/widgets/auth/ForgotPasswordModal";
import TabsCard from "@/widgets/account/TabsCard";
import { Link } from "react-router-dom";

export default function AccountPage() {
  const user = useSessionStore((s) => s.user);
  const setPopup = useAuthDialogStore((s) => s.setPopup);

  return (
    <LayoutSecondary>
      <div className="flex justify-center min-h-screen pt-3 bg-gray-100">
        <div className="px-4 lg:w-[55%] mx-auto">
          {/* Title */}
          <h1 className="mb-6 text-xl font-semibold text-gray-800">
            My Account
          </h1>

          <div className="mb-4">
            <VerifyEmailBanner />
          </div>

          <div className="flex flex-col gap-4 p-3 bg-white border border-gray-200 rounded-lg shado w-sm md:flex-row md:items-center md:justify-between">
            {/* Promo Card */}
            <div>
              <h2 className="text-xs font-semibold text-gray-800">
                Enjoy Special Discounts and Stay Connected
              </h2>
              <p className="max-w-xl mt-1 text-xs text-gray-500">
                Get access to exclusive discounts while keeping track of your
                orders and chats with ease. Stay updated on your purchases and
                engage with us seamlessly, all in one place.
              </p>
            </div>

            {/* Account Action */}

            {user ? (
              <div className="flex items-center justify-between max-w-md gap-3 p-3 mx-auto mt-4 text-sm bg-white border rounded-lg">
                <span>Masuk sebagai {user.email}</span>
                <Link
                  to="/account/security"
                  className="px-4 py-1 text-sm font-medium transition border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  Keamanan
                </Link>
                <LogoutButton />
              </div>
            ) : (
              <div className="flex gap-3 text-xs">
                <button
                  className="px-5 py-2 font-medium transition border border-gray-300 rounded-full hover:bg-gray-100"
                  onClick={() => setPopup("login")}
                >
                  Login
                </button>
                <button
                  className="px-5 py-2 font-medium text-white transition bg-black rounded-full hover:opacity-90"
                  onClick={() => setPopup("register")}
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Orders Card */}
          <TabsCard />
        </div>
      </div>
      {/* login modal pop up */}
      <LoginModal /> {/* tidak lagi bersyarat */}
      {/* Register modal pop up */}
      <RegisterModal />
      <ForgotPasswordModal />
    </LayoutSecondary>
  );
}
