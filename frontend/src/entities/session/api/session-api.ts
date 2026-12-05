import { z } from "zod";
import { http, apiMessageSchema, apiResponseSchema } from "@/shared/api";
import {
  accountStatusSchema,
  sessionUserEnvelopeSchema,
  sessionUserSchema,
} from "../model/session-schema";

const BASE = "/auth";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string; // dari tautan email (64 karakter hex), sekali pakai, berlaku 30 menit
  newPassword: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export type RegisterPayload = LoginPayload;

export const login = async (payload: LoginPayload) => {
  // skipAuthRefresh: 401 di sini berarti kredensial salah, bukan token kedaluwarsa.
  const res = await http.post(`${BASE}/login`, payload, {
    skipAuthRefresh: true,
  });
  return apiResponseSchema(sessionUserEnvelopeSchema).parse(res.data).data.user;
};

export const logout = async (): Promise<void> => {
  // Idempotent di backend; tanpa body, dan tidak boleh memicu refresh.
  const res = await http.post(`${BASE}/logout`, undefined, {
    skipAuthRefresh: true,
  });
  apiMessageSchema.parse(res.data);
};

// Kalau access token kedaluwarsa, interceptor otomatis refresh lalu mengulang request ini.
export const getMe = async (signal?: AbortSignal) => {
  const res = await http.get(`${BASE}/me`, { signal });
  return apiResponseSchema(sessionUserEnvelopeSchema).parse(res.data).data.user;
};

// Backend mengembalikan user langsung di `data` (tidak dibungkus { user }) dan TIDAK menyetel cookie.
export const registerAccount = async (payload: RegisterPayload) => {
  const res = await http.post(`${BASE}/register`, payload, {
    skipAuthRefresh: true,
  });
  return apiResponseSchema(sessionUserSchema).parse(res.data).data;
};

// Token berasal dari tautan email (64 karakter hex), sekali pakai.
export const verifyEmail = async (token: string) => {
  const res = await http.post(
    `${BASE}/verify-email`,
    { token },
    { skipAuthRefresh: true },
  );
  return apiResponseSchema(z.object({ status: accountStatusSchema })).parse(
    res.data,
  ).data;
};

// Butuh login (authenticate), jadi TANPA skipAuthRefresh: access token kedaluwarsa tetap di-refresh.
export const resendVerification = async (): Promise<void> => {
  const res = await http.post(`${BASE}/resend-verification`);
  apiMessageSchema.parse(res.data);
};

export const forgotPassword = async (email: string): Promise<void> => {
  const res = await http.post(
    `${BASE}/forgot-password`,
    { email },
    { skipAuthRefresh: true },
  );
  apiMessageSchema.parse(res.data);
};

export const resetPassword = async (
  payload: ResetPasswordPayload,
): Promise<void> => {
  const res = await http.post(`${BASE}/reset-password`, payload, {
    skipAuthRefresh: true,
  });
  apiMessageSchema.parse(res.data);
};

export const changePassword = async (payload: ChangePasswordPayload): Promise<void> => {
  const res = await http.patch(`${BASE}/change-password`, payload);
  apiMessageSchema.parse(res.data);
};

export const logoutAll = async (): Promise<void> => {
  const res = await http.post(`${BASE}/logout-all`);
  apiMessageSchema.parse(res.data);
};