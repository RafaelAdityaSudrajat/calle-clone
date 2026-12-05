import { z } from "zod";
import { passwordSchema } from "@/entities/session";

export const changePasswordFormSchema = z
  .object({
    // Password lama hanya perlu "terisi": aturan kekuatan berlaku untuk password BARU.
    currentPassword: z
      .string()
      .min(1, "Password saat ini wajib diisi")
      .max(72, "Password terlalu panjang"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  })
  // Backend tidak memeriksa ini; hanya kemudahan di sisi klien.
  .refine((v) => v.newPassword !== v.currentPassword, {
    message: "Password baru harus berbeda dari password saat ini",
    path: ["newPassword"],
  });
export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;

// Siap untuk kode khusus dari backend (saran di bagian akhir).
export const CHANGE_PASSWORD_ERROR_MAP = { INVALID_CURRENT_PASSWORD: "currentPassword" } as const;
export const CHANGE_PASSWORD_FIELD_MAP = {
  currentPassword: "currentPassword",
  newPassword: "newPassword",
} as const;