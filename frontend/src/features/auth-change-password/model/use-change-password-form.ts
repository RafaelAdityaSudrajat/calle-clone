import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { changePassword, useSessionStore } from "@/entities/session";
import { getErrorMessage, isApiError, type ApiError } from "@/shared/api";
import { applyApiErrorToForm, getValidationErrors } from "@/shared/lib/form-errors";
import {
  CHANGE_PASSWORD_ERROR_MAP,
  CHANGE_PASSWORD_FIELD_MAP,
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from "./change-password-form-schema";

// "Password saat ini salah" = ValidationError tanpa detail (400, code VALIDATION_ERROR).
// Error validasi Zod selalu membawa daftar per field, jadi 400 tanpa daftar hanya bisa itu.
const isWrongCurrentPassword = (error: unknown): error is ApiError =>
  isApiError(error) &&
  error.status === 400 &&
  error.code === "VALIDATION_ERROR" &&
  getValidationErrors(error).length === 0;

interface Options {
  onSuccess?: () => void;
}

export const useChangePasswordForm = ({ onSuccess }: Options = {}) => {
  const queryClient = useQueryClient();

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const mutation = useMutation({
    // confirmPassword TIDAK dikirim: body backend .strict() menolak field asing.
    mutationFn: ({ currentPassword, newPassword }: ChangePasswordFormValues) =>
      changePassword({ currentPassword, newPassword }),
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values);
    } catch (error) {
      if (
        applyApiErrorToForm(error, form.setError, CHANGE_PASSWORD_ERROR_MAP, CHANGE_PASSWORD_FIELD_MAP)
      ) {
        return;
      }

      if (isWrongCurrentPassword(error)) {
        form.resetField("currentPassword"); // kosongkan dulu, baru pasang error (resetField menghapus error)
        form.setError("currentPassword", { type: "server", message: error.message });
        form.setFocus("currentPassword");
        return;
      }

      // 409: password berubah di tengah proses (permintaan serentak). Aman diulang.
      if (isApiError(error) && error.status === 409) {
        form.setError("root.server", { type: "server", message: error.message });
        return;
      }

      toast.error(getErrorMessage(error));
      return;
    }

    // Backend mencabut SEMUA sesi, termasuk sesi ini: samakan state lokal.
    useSessionStore.getState().clear();
    queryClient.clear();
    toast.success("Password berhasil diubah. Silakan masuk kembali.");
    onSuccess?.();
  });

  return { form, onSubmit, isPending: mutation.isPending };
};