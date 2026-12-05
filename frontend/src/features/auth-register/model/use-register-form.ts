import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { registerAccount, type SessionUser } from "@/entities/session";
import { getErrorMessage, isApiError } from "@/shared/api";
import { applyApiErrorToForm } from "@/shared/lib/form-errors";
import { getRateLimitMessage } from "@/shared/lib/rate-limit";
import {
  REGISTER_FORM_ERROR_MAP,
  REGISTER_FORM_FIELD_MAP,
  registerFormSchema,
  type RegisterFormValues,
} from "./register-form.schema";

interface Options {
  onSuccess?: (user: SessionUser) => void;
}

export const useRegisterForm = ({ onSuccess }: Options = {}) => {
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const mutation = useMutation({
    // confirmPassword TIDAK dikirim: body backend .strict() menolak field asing.
    mutationFn: ({ email, password }: RegisterFormValues) => registerAccount({ email, password }),
  });

  const onSubmit = form.handleSubmit(async (values) => {
    let user: SessionUser;

    try {
      user = await mutation.mutateAsync(values);
    } catch (error) {
      if (applyApiErrorToForm(error, form.setError, REGISTER_FORM_ERROR_MAP, REGISTER_FORM_FIELD_MAP)) {
        return;
      }
      if (isApiError(error) && error.status === 429) {
        // Batas pendaftaran: 5 kali per jam per IP.
        form.setError("root.server", { type: "server", message: getRateLimitMessage(error) });
        return;
      }
      toast.error(getErrorMessage(error));
      return;
    }

    onSuccess?.(user);
  });

  return { form, onSubmit, isPending: mutation.isPending };
};