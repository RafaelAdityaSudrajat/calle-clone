import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { forgotPassword } from "@/entities/session";
import { getErrorMessage, isApiError } from "@/shared/api";
import { getRateLimitMessage } from "@/shared/lib/rate-limit";

export const useResendForgotPassword = () =>
  useMutation({
    mutationFn: forgotPassword,
    onSuccess: () => toast.success("Permintaan dikirim ulang. Cek kotak masuk dan folder spam."),
    onError: (error) =>
      toast.error(
        isApiError(error) && error.status === 429 ? getRateLimitMessage(error) : getErrorMessage(error),
      ),
  });