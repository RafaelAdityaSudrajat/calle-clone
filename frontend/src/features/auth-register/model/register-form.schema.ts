import { z } from "zod";
import { passwordSchema } from "@/entities/session";
import { emailSchema } from "@/entities/session/model/email-schema";

export const registerFormSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });
export type RegisterFormValues = z.infer<typeof registerFormSchema>;

// Kode error bisnis → field. ConflictError("Email sudah terdaftar") = 409 code CONFLICT.
export const REGISTER_FORM_ERROR_MAP = { CONFLICT: "email" } as const;
// Nama field backend (error validasi Zod) → field form.
export const REGISTER_FORM_FIELD_MAP = {
  email: "email",
  password: "password",
} as const;
