import { z } from "zod";

// Selaras auth.validation.ts di backend: 8..72 karakter, minimal satu huruf dan satu angka.
export const PASSWORD_RULES = [
  { id: "length", label: "Minimal 8 karakter", test: (v: string) => v.length >= 8 },
  { id: "letter", label: "Mengandung huruf", test: (v: string) => /[A-Za-z]/.test(v) },
  { id: "digit", label: "Mengandung angka", test: (v: string) => /[0-9]/.test(v) },
] as const;

export const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .max(72, "Password maksimal 72 karakter")
  .regex(/[A-Za-z]/, "Password harus mengandung minimal satu huruf")
  .regex(/[0-9]/, "Password harus mengandung minimal satu angka");