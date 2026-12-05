import { z } from "zod";

export const roleSchema = z.enum(["BUYER", "ADMIN"]);
export type Role = z.infer<typeof roleSchema>;

export const accountStatusSchema = z.enum(["UNVERIFIED", "ACTIVE", "SUSPENDED"]);
export type AccountStatus = z.infer<typeof accountStatusSchema>;

// Field tambahan dari backend (updatedAt, sessionVersion) otomatis dibuang Zod.
export const sessionUserSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  role: roleSchema,
  status: accountStatusSchema,
  createdAt: z.iso.datetime(),
});
export type SessionUser = z.infer<typeof sessionUserSchema>;

// login dan /me sama-sama membungkus user di dalam `data.user`.
export const sessionUserEnvelopeSchema = z.object({ user: sessionUserSchema });