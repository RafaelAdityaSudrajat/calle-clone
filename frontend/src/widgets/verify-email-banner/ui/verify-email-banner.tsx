import { syncSessionUser, useSessionStore } from "@/entities/session";
import { useResendVerification } from "@/features/auth-resend-verification";
import { useCooldown } from "@/shared/lib/use-cooldown";
import { Button } from "@/shared/ui";

// Tampil hanya untuk user yang sudah login tapi emailnya belum diverifikasi.
export const VerifyEmailBanner = () => {
  const user = useSessionStore((s) => s.user);
  const { mutate, isPending } = useResendVerification();
  const { remaining, start } = useCooldown();

  if (user?.status !== "UNVERIFIED") return null;

  return (
    <div role="status" className="p-3 border rounded-lg border-amber-200 bg-amber-50 text-amber-900">
      <p className="text-sm font-medium">Email kamu belum diverifikasi</p>
      <p className="mt-0.5 text-xs">
        Verifikasi dibutuhkan sebelum checkout. Cek kotak masuk {user.email}, atau kirim ulang tautannya.
      </p>
      <div className="flex flex-wrap items-center gap-3 mt-2">
        <Button
          className="px-3 py-1.5"
          isLoading={isPending}
          disabled={remaining > 0}
          onClick={() => mutate(undefined, { onSuccess: () => start(60) })}
        >
          {remaining > 0 ? `Kirim ulang (${remaining})` : "Kirim ulang email"}
        </Button>
        <button
          type="button"
          onClick={() => void syncSessionUser()}
          className="text-xs font-medium underline"
        >
          Saya sudah verifikasi
        </button>
      </div>
    </div>
  );
};