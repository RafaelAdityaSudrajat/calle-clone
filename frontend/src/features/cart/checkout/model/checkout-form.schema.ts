import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { ShippingAddressPayload } from "@/entities/cart";

export const checkoutFormSchema = z.object({
  recipient_name: z
    .string()
    .trim()
    .min(1, "Nama penerima wajib diisi")
    .max(100, "Nama penerima maksimal 100 karakter"),

  phone: z
    .string()
    .trim()
    .regex(
      /^\+?\d{8,15}$/,
      "Nomor telepon harus 8–15 digit angka (boleh diawali +)",
    ),

  address_line: z
    .string()
    .trim()
    .min(1, "Alamat lengkap wajib diisi")
    .max(255, "Alamat maksimal 255 karakter"),

  city: z
    .string()
    .trim()
    .min(1, "Kota / Kabupaten wajib diisi")
    .max(100, "Kota / Kabupaten maksimal 100 karakter"),

  postal_code: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "Kode pos harus terdiri dari 5 digit angka"),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export const toShippingAddressPayload = (
  values: CheckoutFormValues,
): ShippingAddressPayload => ({
  recipient_name: values.recipient_name.trim(),
  phone: values.phone.trim(),
  address_line: values.address_line.trim(),
  city: values.city.trim(),
  postal_code: values.postal_code.trim(),
});

export const useCheckoutForm = (defaultValues?: Partial<CheckoutFormValues>) =>
  useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      recipient_name: "",
      phone: "",
      address_line: "",
      city: "",
      postal_code: "",
      ...defaultValues,
    },
  });