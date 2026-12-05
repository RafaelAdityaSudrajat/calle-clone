import { useWatch } from "react-hook-form";
import { PasswordRules } from "@/entities/session";
import { Button, PasswordInput } from "@/shared/ui";
import { useResetPasswordForm } from "../model/use-reset-password-form";

interface ResetPasswordFormProps {
  token: string;
  onSuccess?: () => void;
  onTokenRejected?: () => void;
}

export const ResetPasswordForm = ({ token, onSuccess, onTokenRejected }: ResetPasswordFormProps) => {
  const { form, onSubmit, isPending } = useResetPasswordForm({ token, onSuccess, onTokenRejected });
  const {
    register,
    control,
    formState: { errors },
  } = form;

  const newPassword = useWatch({ control, name: "newPassword" });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 text-left">
      <div className="space-y-2">
        <PasswordInput
          label="Password baru"
          autoComplete="new-password"
          autoFocus
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <PasswordRules value={newPassword ?? ""} />
      </div>

      <PasswordInput
        label="Konfirmasi password baru"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />

      {errors.root?.server && (
        <p role="alert" className="px-3 py-2 text-sm text-red-700 rounded-lg bg-red-50">
          {errors.root.server.message}
        </p>
      )}

      <Button type="submit" className="w-full" isLoading={isPending}>
        Simpan password baru
      </Button>
    </form>
  );
};