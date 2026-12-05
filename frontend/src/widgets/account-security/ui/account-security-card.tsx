import { useSessionStore } from "@/entities/session";
import { useAuthDialogStore } from "@/features/auth/model/auth-dialog.store";
import { ChangePasswordForm } from "@/features/auth-change-password";
import { LogoutAllButton } from "@/features/auth-logout-all";

// Hanya untuk user yang sedang login.
export const AccountSecurityCard = () => {
  const status = useSessionStore((s) => s.status);
  const setPopup = useAuthDialogStore((s) => s.setPopup);

  if (status !== "authenticated") return null;

  return (
    <section
      aria-labelledby="security-heading"
      className="p-4 space-y-6 bg-white border border-gray-200 rounded-lg"
    >
      <h2 id="security-heading" className="text-sm font-semibold text-gray-800">
        Keamanan akun
      </h2>

      <div className="space-y-3">
        <div>
          <h3 className="text-xs font-semibold text-gray-700">Ubah password</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            Setelah password diubah, kamu akan keluar dari semua perangkat dan perlu masuk kembali.
          </p>
        </div>
        {/* Sesi sudah dibersihkan di hook; buka modal login agar user bisa langsung masuk lagi. */}
        <ChangePasswordForm onSuccess={() => setPopup("login")} />
      </div>

      <div className="pt-4 space-y-3 border-t border-gray-100">
        <div>
          <h3 className="text-xs font-semibold text-gray-700">Sesi login</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            Akhiri semua sesi yang sedang aktif di perangkat mana pun.
          </p>
        </div>
        <LogoutAllButton />
      </div>
    </section>
  );
};