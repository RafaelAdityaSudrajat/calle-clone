import { emailSchema } from "@/entities/session/model/email-schema";
import { z } from "zod";

// Sengaja TIDAK memeriksa kekuatan password: login hanya perlu "terisi" (selaras backend).
export const loginFormSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password wajib diisi").max(72, "Password maksimal 72 karakter"),
});
export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const LOGIN_FORM_FIELD_MAP = { email: "email", password: "password" } as const;