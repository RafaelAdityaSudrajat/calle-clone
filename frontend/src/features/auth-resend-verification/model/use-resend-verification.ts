import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { resendVerification, syncSessionUser } from "@/entities/session";
import { getErrorMessage, isApiError } from "@/shared/api";
import { getRateLimitMessage } from "@/shared/lib/rate-limit";

export const useResendVerification = () =>
  useMutation({
    mutationFn: resendVerification,
    onSuccess: () => toast.success("Email verifikasi dikirim ulang. Cek kotak masuk dan folder spam."),
    onError: (error) => {
      if (isApiError(error) && error.status === 429) {
        toast.error(getRateLimitMessage(error)); // batas: 3 kali per 15 menit
        return;
      }
      if (isApiError(error) && error.status === 409) {
        // "Email sudah diverifikasi": status di browser ini basi, sinkronkan.
        toast.info(error.message);
        void syncSessionUser();
        return;
      }
      toast.error(getErrorMessage(error));
    },
  });