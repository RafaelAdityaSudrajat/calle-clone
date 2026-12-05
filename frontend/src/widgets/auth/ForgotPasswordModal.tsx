import { useState } from "react";
import { useAuthDialogStore } from "@/features/auth/model/auth-dialog.store";
import { ForgotPasswordForm, ForgotPasswordSent } from "@/features/auth-forgot-password";
import { Modal } from "@/shared/ui";

const ForgotPasswordModal = () => {
  const open = useAuthDialogStore((s) => s.activeAuthPopup === "forgot-password");
  const setPopup = useAuthDialogStore((s) => s.setPopup);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (next) return;
    setPopup(null);
    setSentTo(null); // dibuka lagi = mulai dari form kosong
  };

  const backToLogin = () => {
    setSentTo(null);
    setPopup("login");
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={sentTo ? "Cek email kamu" : "Lupa password"}
      description={
        sentTo
          ? "Instruksi untuk membuat password baru sudah dikirim."
          : "Masukkan email akunmu. Kami kirim tautan untuk membuat password baru."
      }
    >
      {sentTo ? (
        <ForgotPasswordSent email={sentTo} onBack={backToLogin} />
      ) : (
        <>
          <ForgotPasswordForm onSuccess={setSentTo} />
          <p className="mt-5 text-sm text-center text-gray-600">
            Ingat passwordnya?{" "}
            <button
              type="button"
              onClick={backToLogin}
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

export default ForgotPasswordModal;