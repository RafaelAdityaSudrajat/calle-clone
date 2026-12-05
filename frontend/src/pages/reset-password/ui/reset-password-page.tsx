import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom"; // v7: dari "react-router"
import { useAuthDialogStore } from "@/features/auth/model/auth-dialog.store";
import { RESET_TOKEN_PATTERN, ResetPasswordForm } from "@/features/auth-reset-password";
import { Button, ResultCard } from "@/shared/ui";
import LayoutSecondary from "@/widgets/layout/LayoutSecondary";

type Phase = "form" | "rejected" | "done";

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Dibaca sekali dan divalidasi formatnya. State bertahan walau URL dibersihkan di bawah.
  const [token] = useState(() => {
    const value = searchParams.get("token");
    return value && RESET_TOKEN_PATTERN.test(value) ? value : null;
  });
  const [phase, setPhase] = useState<Phase>("form");
  const setPopup = useAuthDialogStore((s) => s.setPopup);

  // Token adalah rahasia sekali pakai: hapus dari URL (riwayat browser, screenshot, bagikan layar).
  useEffect(() => {
    if (searchParams.has("token")) setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  const openPopupOnAccount = (popup: "login" | "forgot-password") => {
    setPopup(popup);
    navigate("/account");
  };

  let content;

  if (!token || phase === "rejected") {
    content = (
      <ResultCard
        title="Tautan reset tidak valid"
        description="Tautan reset berlaku 30 menit dan hanya bisa dipakai sekali. Minta tautan baru untuk melanjutkan."
      >
        <Button className="w-full" onClick={() => openPopupOnAccount("forgot-password")}>
          Minta tautan baru
        </Button>
      </ResultCard>
    );
  } else if (phase === "done") {
    content = (
      <ResultCard
        title="Password berhasil diubah"
        description="Demi keamanan, semua sesi login lama sudah dikeluarkan. Masuk dengan password barumu."
      >
        <Button className="w-full" onClick={() => openPopupOnAccount("login")}>
          Masuk
        </Button>
      </ResultCard>
    );
  } else {
    content = (
      <div className="w-full max-w-md p-6 mx-auto mt-10 space-y-5 bg-white border border-gray-200 shadow-sm rounded-xl">
        <header className="text-center">
          <h1 className="text-xl font-semibold text-gray-900">Buat password baru</h1>
          <p className="mt-1 text-sm text-gray-600">Pilih password yang belum pernah kamu pakai di tempat lain.</p>
        </header>
        <ResetPasswordForm
          token={token}
          onSuccess={() => setPhase("done")}
          onTokenRejected={() => setPhase("rejected")}
        />
      </div>
    );
  }

  return (
    <LayoutSecondary>
      <div className="min-h-screen px-4 pt-3 bg-gray-100">{content}</div>
    </LayoutSecondary>
  );
};