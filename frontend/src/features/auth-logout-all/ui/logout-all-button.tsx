import { useState } from "react";
import { Button, ConfirmDialog } from "@/shared/ui";
import { useLogoutAll } from "../model/use-logout-all";

export const LogoutAllButton = () => {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useLogoutAll();

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Keluar dari semua perangkat
      </Button>

      {/* Saat sukses, sesi dibersihkan dan kartu ini hilang, dialog ikut hilang bersamanya. */}
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Keluar dari semua perangkat?"
        description="Semua perangkat, termasuk perangkat ini, akan keluar dan harus login ulang. Gunakan ini jika kamu merasa akunmu diakses orang lain."
        confirmLabel="Keluar dari semua"
        isLoading={isPending}
        onConfirm={() => mutate()}
      />
    </>
  );
};