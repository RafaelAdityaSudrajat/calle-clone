    import { z } from "zod";
import { passwordSchema } from "@/entities/session";

export const resetPasswordFormSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });
export type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;

export const RESET_PASSWORD_FIELD_MAP = { newPassword: "newPassword" } as const;

// Format token dari backend: 32 byte dalam hex = 64 karakter.
export const RESET_TOKEN_PATTERN = /^[a-f0-9]{64}$/i;