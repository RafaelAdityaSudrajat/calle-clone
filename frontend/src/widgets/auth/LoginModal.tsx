import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom"; // v7: dari "react-router"
import {
  getPostLoginPath,
  useSessionStore,
  type SessionUser,
} from "@/entities/session";
import { useAuthDialogStore } from "@/features/auth/model/auth-dialog.store";
import { LoginForm } from "@/features/auth-login";
import { Modal } from "@/shared/ui";

const LoginModal = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const open = useAuthDialogStore((s) => s.activeAuthPopup === "login");
  const setPopup = useAuthDialogStore((s) => s.setPopup);
  const sessionStatus = useSessionStore((s) => s.status);

  // ProtectedRoute menyimpan halaman tujuan di router state saat mengalihkan ke /account.
  const hasRedirectIntent = Boolean(
    (location.state as { from?: unknown } | null)?.from,
  );

  // Dialihkan oleh guard: buka dialog login otomatis.
  useEffect(() => {
    if (hasRedirectIntent && sessionStatus === "unauthenticated")
      setPopup("login");
  }, [hasRedirectIntent, sessionStatus, setPopup]);

  const handleSuccess = (user: SessionUser) => {
    setPopup(null);
    // Dari guard: lanjut ke halaman tujuan. Login biasa: tetap di halaman ini.
    if (hasRedirectIntent) {
      navigate(getPostLoginPath(user, location.state), { replace: true });
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => !next && setPopup(null)}
      title="Masuk"
      description="Masuk ke akunmu untuk melanjutkan."
    >
      <LoginForm onSuccess={handleSuccess} />

      <div className="mt-5 space-y-2 text-sm text-center text-gray-600">
        <button
          type="button"
          onClick={() => setPopup("forgot-password")}
          className="font-medium text-indigo-600 hover:underline"
        >
          Lupa password?
        </button>
        <p>
          Belum punya akun?{" "}
          <button
            type="button"
            onClick={() => setPopup("register")}
            className="font-semibold text-indigo-600 hover:underline"
          >
            Daftar di sini
          </button>
        </p>
      </div>
    </Modal>
  );
};

export default LoginModal;
