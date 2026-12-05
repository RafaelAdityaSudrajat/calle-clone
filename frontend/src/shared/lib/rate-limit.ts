import type { ApiError } from "../api/api-error";
import { formatWait } from "./format-duration";

export const getRateLimitMessage = (error: ApiError): string =>
  error.retryAfterSeconds
    ? `Terlalu banyak percobaan. Coba lagi dalam ${formatWait(error.retryAfterSeconds)}.`
    : error.message;