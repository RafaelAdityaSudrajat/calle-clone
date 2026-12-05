import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { resetPassword, useSessionStore } from "@/entities/session";
import { getErrorMessage, isApiError } from "@/shared/api";
import { applyApiErrorToForm, getValidationErrors } from "@/shared/lib/form-errors";
import { getRateLimitMessage } from "@/shared/lib/rate-limit";
import {
  RESET_PASSWORD_FIELD_MAP,
  resetPasswordFormSchema,
  type ResetPasswordFormValues,
} from "./reset-password-form-schema";

interface Options {
  token: string;
  onSuccess?: () => void;
  /** Token ditolak server (kedaluwarsa, sudah dipakai, atau salah): minta tautan baru. */
  onTokenRejected?: () => void;
}

export const useResetPasswordForm = ({ token, onSuccess, onTokenRejected }: Options) => {
  const queryClient = useQueryClient();

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const mutation = useMutation({
    // confirmPassword TIDAK dikirim: body backend .strict() menolak field asing.
    mutationFn: ({ newPassword }: ResetPasswordFormValues) => resetPassword({ token, newPassword }),
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values);
    } catch (error) {
      // 409 = token tidak valid / kedaluwarsa (satu-satunya 409 di endpoint ini).
      const tokenRejected =
        isApiError(error) &&
        (error.status === 409 || getValidationErrors(error).some((issue) => issue.field === "token"));
      if (tokenRejected) {
        onTokenRejected?.();
        return;
      }

      if (applyApiErrorToForm(error, form.setError, {}, RESET_PASSWORD_FIELD_MAP)) return;

      if (isApiError(error) && error.status === 429) {
        form.setError("root.server", { type: "server", message: getRateLimitMessage(error) });
        return;
      }
      toast.error(getErrorMessage(error));
      return;
    }

    // Backend mencabut SEMUA sesi (sessionVersion naik dan refresh token dicabut):
    // samakan state lokal supaya tidak ada rantai 401 di request berikutnya.
    useSessionStore.getState().clear();
    queryClient.clear();
    onSuccess?.();
  });

  return { form, onSubmit, isPending: mutation.isPending };
};