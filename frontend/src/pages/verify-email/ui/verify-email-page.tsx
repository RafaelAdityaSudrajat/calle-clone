import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom"; // v7: dari "react-router"
import { useSessionStore } from "@/entities/session";
import { useAuthDialogStore } from "@/features/auth/model/auth-dialog.store";
import { useVerifyEmail } from "@/features/auth-verify-email";
import { isApiError } from "@/shared/api";
import { Button } from "@/shared/ui";
import { VerifyEmailBanner } from "@/widgets/verify-email-banner";
import LayoutSecondary from "@/widgets/layout/LayoutSecondary";

const ResultCard = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) => (
  <div className="w-full max-w-md p-6 mx-auto mt-10 space-y-4 text-center bg-white border border-gray-200 shadow-sm rounded-xl">
    <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
    <p className="text-sm text-gray-600">{description}</p>
    {children}
  </div>
);

export const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // Dibaca sekali. State bertahan walau URL dibersihkan di bawah.
  const [token] = useState(() => searchParams.get("token"));

  const user = useSessionStore((s) => s.user);
  const setPopup = useAuthDialogStore((s) => s.setPopup);
  const { isSuccess, isError, error, refetch } = useVerifyEmail(token);

  // Token adalah rahasia sekali pakai: hapus dari URL (riwayat browser, header Referer, screenshot).
  useEffect(() => {
    if (token) setSearchParams({}, { replace: true });
  }, [token, setSearchParams]);

  const goToAccount = (openLogin: boolean) => {
    if (openLogin) setPopup("login");
    navigate("/account");
  };

  let content: ReactNode;

  if (!token) {
    content = (
      <ResultCard
        title="Tautan tidak valid"
        description="Tautan verifikasi tidak lengkap. Buka tautan langsung dari email yang kami kirim."
      >
        <Button className="w-full" onClick={() => goToAccount(false)}>
          Ke halaman akun
        </Button>
      </ResultCard>
    );
  } else if (isSuccess) {
    content = (
      <ResultCard title="Email terverifikasi" description="Akunmu sudah aktif dan siap dipakai.">
        <Button className="w-full" onClick={() => goToAccount(!user)}>
          {user ? "Lanjutkan" : "Masuk"}
        </Button>
      </ResultCard>
    );
  } else if (isError) {
    // 409 = token salah, sudah dipakai, atau kedaluwarsa. 400 = format token rusak.
    const invalidLink = isApiError(error) && (error.status === 409 || error.status === 400);

    content = invalidLink ? (
      <ResultCard
        title="Tautan tidak valid atau sudah kedaluwarsa"
        description={
          user?.status === "ACTIVE"
            ? "Akunmu sudah terverifikasi, tidak perlu tindakan lagi."
            : "Tautan verifikasi hanya berlaku 24 jam dan sekali pakai. Masuk untuk meminta tautan baru."
        }
      >
        {user?.status === "UNVERIFIED" && <VerifyEmailBanner />}
        {!user && (
          <Button className="w-full" onClick={() => goToAccount(true)}>
            Masuk
          </Button>
        )}
        {user?.status === "ACTIVE" && (
          <Button className="w-full" onClick={() => goToAccount(false)}>
            Lanjutkan
          </Button>
        )}
      </ResultCard>
    ) : (
      <ResultCard
        title="Verifikasi gagal"
        description="Tidak dapat menghubungi server. Periksa koneksi, lalu coba lagi."
      >
        <Button className="w-full" onClick={() => void refetch()}>
          Coba lagi
        </Button>
      </ResultCard>
    );
  } else {
    content = (
      <div role="status" aria-live="polite" className="mt-16 text-sm text-center text-gray-600">
        Memverifikasi email…
      </div>
    );
  }

  return (
    <LayoutSecondary>
      <div className="min-h-screen px-4 pt-3 bg-gray-100">{content}</div>
    </LayoutSecondary>
  );
};