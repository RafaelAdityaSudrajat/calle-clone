// Payload request ke backend (snake_case sesuai cart.schema.ts backend)

export interface AddToCartPayload {
  product_variant_id: string;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}

export interface ShippingAddressPayload {
  recipient_name: string;
  phone: string;
  address_line: string;
  city: string;
  postal_code: string;
}

export interface CheckoutPayload {
  shipping_address: ShippingAddressPayload;
  confirm_price_change?: boolean;
}

export interface CheckoutRequestOptions {
  idempotencyKey: string;
}
