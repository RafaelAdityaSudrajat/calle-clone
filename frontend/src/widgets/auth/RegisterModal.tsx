import { useState } from "react";
import { useAuthDialogStore } from "@/features/auth/model/auth-dialog.store";
import { RegisterForm } from "@/features/auth-register";
import { Button, Modal } from "@/shared/ui";

const RegisterModal = () => {
  const open = useAuthDialogStore((s) => s.activeAuthPopup === "register");
  const setPopup = useAuthDialogStore((s) => s.setPopup);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (next) return;
    setPopup(null);
    setRegisteredEmail(null); // dialog dibuka lagi = mulai dari form kosong
  };

  const switchToLogin = () => {
    setRegisteredEmail(null);
    setPopup("login");
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={registeredEmail ? "Cek email kamu" : "Buat akun"}
      description={
        registeredEmail
          ? "Satu langkah lagi untuk mengaktifkan akunmu."
          : "Daftar untuk mengumpulkan poin, mendapat voucher, dan kabar terbaru lebih awal."
      }
    >
      {registeredEmail ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            Kami mengirim tautan verifikasi ke{" "}
            <strong>{registeredEmail}</strong>. Cek kotak masuk dan folder spam.
            Tautan berlaku 24 jam.
          </p>
          <p className="text-xs text-gray-500">
            Belum menerima email? Masuk dengan akunmu, lalu kirim ulang dari
            halaman akun.
          </p>
          <Button className="w-full" onClick={switchToLogin}>
            Masuk
          </Button>
        </div>
      ) : (
        <>
          <RegisterForm onSuccess={(user) => setRegisteredEmail(user.email)} />
          <p className="mt-5 text-sm text-center text-gray-600">
            Sudah punya akun?{" "}
            <button
              type="button"
              onClick={switchToLogin}
              className="font-semibold text-indigo-600 hover:underline"
            >
              Masuk di sini
            </button>
          </p>
        </>
      )}
    </Modal>
  );
};

export default RegisterModal;
