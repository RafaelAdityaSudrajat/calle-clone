import { Button, Input } from "@/shared/ui";
import { useForgotPasswordForm } from "../model/use-forgot-password-form";

interface ForgotPasswordFormProps {
  onSuccess?: (email: string) => void;
}

export const ForgotPasswordForm = ({ onSuccess }: ForgotPasswordFormProps) => {
  const { form, onSubmit, isPending } = useForgotPasswordForm({ onSuccess });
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

      {errors.root?.server && (
        <p role="alert" className="px-3 py-2 text-sm text-red-700 rounded-lg bg-red-50">
          {errors.root.server.message}
        </p>
      )}

      <Button type="submit" className="w-full" isLoading={isPending}>
        Kirim tautan reset
      </Button>
    </form>
  );
};