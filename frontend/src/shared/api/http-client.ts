import axios, { isAxiosError, type AxiosError } from "axios";
import { apiErrorFrom, isApiError } from "./api-error";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Lewati auto-refresh saat 401 (dipakai login, logout, dan refresh itu sendiri). */
    skipAuthRefresh?: boolean;
    /** Internal: penanda request sudah pernah di-retry. */
    _retry?: boolean;
  }
}

const REFRESH_URL = "/auth/refresh";

// Tanpa default Content-Type: Axios mengisinya sendiri (JSON untuk object, multipart untuk FormData).
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true, // wajib agar cookie httpOnly ikut terkirim
  headers: {
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
  },
  timeout: 15_000,
});

// Callback dari layer app (hapus state sesi, dll.)
let sessionExpiredHandler: (() => void) | null = null;
export const setSessionExpiredHandler = (handler: (() => void) | null) => {
  sessionExpiredHandler = handler;
};

// Status refresh yang berarti sesi benar-benar berakhir: 401 (token tidak valid, kedaluwarsa,
// dicabut) dan 409 (akun ditangguhkan). Jaringan putus, 429, dan 5xx BUKAN alasan untuk logout.
const SESSION_ENDED_STATUSES = [400, 401, 403, 409];

// Rotasi refresh token: dua refresh serentak dengan cookie yang sama dianggap pencurian dan
// MENCABUT SEMUA SESI. Web Locks menyerialkan refresh antar tab; tab kedua lalu memakai cookie
// yang sudah dirotasi tab pertama.
const withRefreshLock = async <T>(task: () => Promise<T>): Promise<T> =>
  typeof navigator !== "undefined" && "locks" in navigator
    ? await navigator.locks.request("auth-refresh", task)
    : await task();

// Single-flight: banyak request 401 bersamaan hanya memicu SATU refresh.
let refreshPromise: Promise<void> | null = null;

const refreshSession = (): Promise<void> => {
  if (!refreshPromise) {
    refreshPromise = withRefreshLock(() =>
      http.post(REFRESH_URL, {}, { skipAuthRefresh: true }),
    )
      .then(() => undefined)
      .catch((error: unknown) => {
        if (
          isApiError(error) &&
          SESSION_ENDED_STATUSES.includes(error.status)
        ) {
          sessionExpiredHandler?.();
        }
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const shouldRefresh = (error: AxiosError): boolean =>
  error.response?.status === 401 &&
  !!error.config &&
  !error.config._retry &&
  !error.config.skipAuthRefresh;

http.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (isAxiosError(error) && shouldRefresh(error)) {
      const original = error.config!;
      original._retry = true;

      try {
        await refreshSession();
        return await http(original);
      } catch (retryOrRefreshError: unknown) {
        return Promise.reject(apiErrorFrom(retryOrRefreshError));
      }
    }
    return Promise.reject(apiErrorFrom(error));
  },
);