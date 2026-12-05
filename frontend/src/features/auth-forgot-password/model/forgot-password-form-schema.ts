import { z } from "zod";
import { emailSchema } from "@/entities/session";

export const forgotPasswordFormSchema = z.object({ email: emailSchema });
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordFormSchema>;

export const FORGOT_PASSWORD_FIELD_MAP = { email: "email" } as const;