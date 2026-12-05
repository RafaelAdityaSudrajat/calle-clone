import { useWatch } from "react-hook-form";
import { PasswordRules } from "@/entities/session";
import { Button, PasswordInput } from "@/shared/ui";
import { useChangePasswordForm } from "../model/use-change-password-form";

interface ChangePasswordFormProps {
  onSuccess?: () => void;
}

export const ChangePasswordForm = ({ onSuccess }: ChangePasswordFormProps) => {
  const { form, onSubmit, isPending } = useChangePasswordForm({ onSuccess });
  const {
    register,
    control,
    formState: { errors },
  } = form;

  const newPassword = useWatch({ control, name: "newPassword" });

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-sm space-y-4">
      <PasswordInput
        label="Password saat ini"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register("currentPassword")}
      />

      <div className="space-y-2">
        <PasswordInput
          label="Password baru"
          autoComplete="new-password"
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

      <Button type="submit" isLoading={isPending}>
        Ubah password
      </Button>
    </form>
  );
};