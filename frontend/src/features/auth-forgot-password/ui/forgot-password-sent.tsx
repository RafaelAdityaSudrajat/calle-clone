import { useEffect } from "react";
import { useCooldown } from "@/shared/lib/use-cooldown";
import { Button } from "@/shared/ui";
import { useResendForgotPassword } from "../model/use-resend-forgot-password";

interface ForgotPasswordSentProps {
  email: string;
  onBack: () => void;
}

export const ForgotPasswordSent = ({ email, onBack }: ForgotPasswordSentProps) => {
  const { mutate, isPending } = useResendForgotPassword();
  const { remaining, start } = useCooldown();

  // Tombol kirim ulang baru aktif setelah 60 detik (menjaga batas 5 permintaan / 15 menit).
  useEffect(() => start(60), [start]);

  return (
    <div className="space-y-4">
      {/* Pesan sengaja tidak mengonfirmasi apakah email terdaftar. */}
      <p className="text-sm text-gray-700">
        Jika <strong>{email}</strong> terdaftar, kami telah mengirim tautan untuk membuat password
        baru. Tautan berlaku 30 menit. Cek juga folder spam.
      </p>

      <Button
        variant="secondary"
        className="w-full"
        isLoading={isPending}
        disabled={remaining > 0}
        onClick={() => mutate(email, { onSuccess: () => start(60) })}
      >
        {remaining > 0 ? `Kirim ulang (${remaining})` : "Kirim ulang tautan"}
      </Button>

      <button
        type="button"
        onClick={onBack}
        className="block w-full text-sm font-medium text-center text-indigo-600 hover:underline"
      >
        Kembali ke login
      </button>
    </div>
  );
};