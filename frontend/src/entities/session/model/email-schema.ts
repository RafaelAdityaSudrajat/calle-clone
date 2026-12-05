import z from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email wajib diisi")
  .max(254, "Email terlalu panjang")
  .pipe(z.email("Format email tidak valid"));
