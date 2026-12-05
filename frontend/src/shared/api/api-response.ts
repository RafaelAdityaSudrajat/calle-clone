import { z } from "zod";

// Backend punya dua penanda sukses: `success: true` (product, category)
// dan `status: "success"` (auth). Terima keduanya.
export const apiResponseSchema = <T extends z.ZodType>(data: T) =>
  z.union([
    z.object({ success: z.literal(true), message: z.string(), data }),
    z.object({ status: z.literal("success"), message: z.string(), data }),
  ]);

// Untuk endpoint yang hanya mengembalikan pesan (tanpa `data`).
export const apiMessageSchema = z.union([
  z.object({ success: z.literal(true), message: z.string() }),
  z.object({ status: z.literal("success"), message: z.string() }),
]);