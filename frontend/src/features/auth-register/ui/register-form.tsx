import { useWatch } from "react-hook-form";
import { PasswordRules, type SessionUser } from "@/entities/session";
import { Button, Input, PasswordInput } from "@/shared/ui";
import { useRegisterForm } from "../model/use-register-form";

interface RegisterFormProps {
  onSuccess?: (user: SessionUser) => void;
}

export const RegisterForm = ({ onSuccess }: RegisterFormProps) => {
  const { form, onSubmit, isPending } = useRegisterForm({ onSuccess });
  const {
    register,
    control,
    formState: { errors },
  } = form;

  const password = useWatch({ control, name: "password" });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Input
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoFocus
        error={errors.email?.message}
        {...register("email")}
      />

      <div className="space-y-2">
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordRules value={password ?? ""} />
      </div>

      <PasswordInput
        label="Konfirmasi password"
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
        Daftar
      </Button>
    </form>
  );
};