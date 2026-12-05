import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { forgotPassword } from "@/entities/session";
import { getErrorMessage, isApiError } from "@/shared/api";
import { applyApiErrorToForm } from "@/shared/lib/form-errors";
import { getRateLimitMessage } from "@/shared/lib/rate-limit";
import {
  FORGOT_PASSWORD_FIELD_MAP,
  forgotPasswordFormSchema,
  type ForgotPasswordFormValues,
} from "./forgot-password-form-schema";

interface Options {
  onSuccess?: (email: string) => void;
}

export const useForgotPasswordForm = ({ onSuccess }: Options = {}) => {
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: "" },
  });

  const mutation = useMutation({
    mutationFn: ({ email }: ForgotPasswordFormValues) => forgotPassword(email),
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values);
    } catch (error) {
      if (applyApiErrorToForm(error, form.setError, {}, FORGOT_PASSWORD_FIELD_MAP)) return;
      if (isApiError(error) && error.status === 429) {
        // Batas: 5 permintaan per 15 menit.
        form.setError("root.server", { type: "server", message: getRateLimitMessage(error) });
        return;
      }
      toast.error(getErrorMessage(error));
      return;
    }

    onSuccess?.(values.email);
  });

  return { form, onSubmit, isPending: mutation.isPending };
};