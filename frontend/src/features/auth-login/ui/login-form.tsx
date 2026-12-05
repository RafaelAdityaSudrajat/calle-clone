import type { SessionUser } from "@/entities/session";
import { Button, Input, PasswordInput } from "@/shared/ui";
import { useLoginForm } from "../model/use-login-form";

interface LoginFormProps {
  onSuccess?: (user: SessionUser) => void;
}

export const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const { form, onSubmit, isPending } = useLoginForm({ onSuccess });
  const {
    register,
    formState: { errors },
  } = form;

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

      <PasswordInput
        label="Password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />

      {errors.root?.server && (
        <p role="alert" className="px-3 py-2 text-sm text-red-700 rounded-lg bg-red-50">
          {errors.root.server.message}
        </p>
      )}

      <Button type="submit" className="w-full" isLoading={isPending}>
        Masuk
      </Button>
    </form>
  );
};