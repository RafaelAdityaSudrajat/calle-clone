import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { login, useSessionStore, type SessionUser } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { applyApiErrorToForm } from "@/shared/lib/form-errors";
import { describeLoginError } from "./login-errors";
import {
  LOGIN_FORM_FIELD_MAP,
  loginFormSchema,
  type LoginFormValues,
} from "./login-form.schema";

interface Options {
  onSuccess?: (user: SessionUser) => void;
}

export const useLoginForm = ({ onSuccess }: Options = {}) => {
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  const mutation = useMutation({ mutationFn: (values: LoginFormValues) => login(values) });

  const onSubmit = form.handleSubmit(async (values) => {
    let user: SessionUser;

    try {
      user = await mutation.mutateAsync(values);
    } catch (error) {
      form.resetField("password"); // email dipertahankan, password dikosongkan

      if (applyApiErrorToForm(error, form.setError, {}, LOGIN_FORM_FIELD_MAP)) return;

      const message = describeLoginError(error);
      if (message) {
        form.setError("root.server", { type: "server", message });
      } else {
        toast.error(getErrorMessage(error));
      }
      return;
    }

    // Di luar try: error dari onSuccess tidak boleh dianggap "login gagal".
    useSessionStore.getState().setUser(user);
    onSuccess?.(user);
  });

  return { form, onSubmit, isPending: mutation.isPending };
};