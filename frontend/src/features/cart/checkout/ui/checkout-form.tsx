import { useId } from "react";
import type { CheckoutResult } from "@/entities/cart";
import { Button } from "@/shared/ui";
import {
  toShippingAddressPayload,
  useCheckoutForm,
  type CheckoutFormValues,
} from "../model/checkout-form.schema";
import { useCheckout } from "../model/use-checkout";
import { PriceChangeConfirmDialog } from "./price-change-confirm-dialog";

export interface CheckoutFormProps {
  disabled?: boolean;
  onSuccess?: (result: CheckoutResult) => void;
}

export const CheckoutForm = ({
  disabled = false,
  onSuccess,
}: CheckoutFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useCheckoutForm();

  const {
    submitCheckout,
    isPending,
    priceChanges,
    confirmPriceChangeAndCheckout,
    dismissPriceChange,
  } = useCheckout({ onSuccess });

  const recipientId = useId();
  const phoneId = useId();
  const addressId = useId();
  const cityId = useId();
  const postalCodeId = useId();

  const onSubmit = (values: CheckoutFormValues) => {
    submitCheckout({
      shipping_address: toShippingAddressPayload(values),
      confirm_price_change: false,
    });
  };

  const isFormDisabled = disabled || isPending;

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4"
      >
        {/* Nama Penerima */}
        <div className="space-y-1">
          <label
            htmlFor={recipientId}
            className="block text-sm font-medium text-gray-700"
          >
            Nama Penerima
          </label>
          <input
            id={recipientId}
            type="text"
            autoComplete="name"
            disabled={isFormDisabled}
            placeholder="Contoh: Rafael Aditya"
            {...register("recipient_name")}
            className="w-full px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:border-gray-900 focus:outline-none disabled:bg-gray-100"
          />
          {errors.recipient_name && (
            <p role="alert" className="text-xs text-red-600">
              {errors.recipient_name.message}
            </p>
          )}
        </div>

        {/* Nomor Telepon */}
        <div className="space-y-1">
          <label
            htmlFor={phoneId}
            className="block text-sm font-medium text-gray-700"
          >
            Nomor Telepon / WhatsApp
          </label>
          <input
            id={phoneId}
            type="tel"
            autoComplete="tel"
            disabled={isFormDisabled}
            placeholder="Contoh: 081234567890 atau +6281234567890"
            {...register("phone")}
            className="w-full px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:border-gray-900 focus:outline-none disabled:bg-gray-100"
          />
          {errors.phone && (
            <p role="alert" className="text-xs text-red-600">
              {errors.phone.message}
            </p>
          )}
        </div>

        {/* Alamat Lengkap */}
        <div className="space-y-1">
          <label
            htmlFor={addressId}
            className="block text-sm font-medium text-gray-700"
          >
            Alamat Lengkap
          </label>
          <textarea
            id={addressId}
            rows={3}
            autoComplete="street-address"
            disabled={isFormDisabled}
            placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
            {...register("address_line")}
            className="w-full px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:border-gray-900 focus:outline-none disabled:bg-gray-100"
          />
          {errors.address_line && (
            <p role="alert" className="text-xs text-red-600">
              {errors.address_line.message}
            </p>
          )}
        </div>

        {/* Kota & Kode Pos */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor={cityId}
              className="block text-sm font-medium text-gray-700"
            >
              Kota / Kabupaten
            </label>
            <input
              id={cityId}
              type="text"
              autoComplete="address-level2"
              disabled={isFormDisabled}
              placeholder="Contoh: Kota Bandung"
              {...register("city")}
              className="w-full px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:border-gray-900 focus:outline-none disabled:bg-gray-100"
            />
            {errors.city && (
              <p role="alert" className="text-xs text-red-600">
                {errors.city.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor={postalCodeId}
              className="block text-sm font-medium text-gray-700"
            >
              Kode Pos
            </label>
            <input
              id={postalCodeId}
              type="text"
              inputMode="numeric"
              maxLength={5}
              autoComplete="postal-code"
              disabled={isFormDisabled}
              placeholder="Contoh: 40231"
              {...register("postal_code")}
              className="w-full px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:border-gray-900 focus:outline-none disabled:bg-gray-100"
            />
            {errors.postal_code && (
              <p role="alert" className="text-xs text-red-600">
                {errors.postal_code.message}
              </p>
            )}
          </div>
        </div>

        <Button
          type="submit"
          disabled={isFormDisabled}
          className="w-full py-3 mt-2 text-sm font-semibold rounded-xl"
        >
          {isPending ? "Memproses Pesanan..." : "Buat Pesanan (Checkout)"}
        </Button>
      </form>

      <PriceChangeConfirmDialog
        priceChanges={priceChanges}
        isSubmitting={isPending}
        onConfirm={confirmPriceChangeAndCheckout}
        onCancel={dismissPriceChange}
      />
    </>
  );
};