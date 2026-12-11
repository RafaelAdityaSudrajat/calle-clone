import type {
  OrderStatus,
  PaymentAttemptStatus,
  PaymentMethod,
  PaymentStatus,
} from "../../generated/prisma";

export type PaymentDto = {
  id: string;
  order_id: string;
  provider: string;
  method: PaymentMethod;
  reference_code: string;
  amount: string; // Decimal -> string 2 desimal
  status: PaymentAttemptStatus;
  expires_at: string; // ISO 8601 (mewarisi Order.expiresAt)
  paid_at: string | null;
  created_at: string;
};

export type InitiatePaymentResultDto = {
  payment: PaymentDto;
  /** false jika reuse Payment PENDING aktif dengan metode yang sama (BR-PAY-01) */
  created: boolean;
};

export type PaymentOrderItemDto = {
  id: string;
  product_variant_id: string;
  product_name: string;
  variant_sku: string;
  unit_price: string;
  quantity: number;
  subtotal: string;
};

export type PaymentShippingAddressDto = {
  recipient_name: string;
  phone: string;
  address_line: string;
  city: string;
  postal_code: string;
};

/**
 * Kontrak OrderDetailDto terpadu (selaras dengan GET /orders/:orderId).
 */
export type OrderWithPaymentDetailDto = {
  id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  total_amount: string;
  shipping_address: PaymentShippingAddressDto;
  items: PaymentOrderItemDto[];
  courier: string | null; // BARU
  tracking_number: string | null; // BARU
  expires_at: string;
  processing_at: string | null; // BARU
  shipped_at: string | null; // BARU
  delivered_at: string | null; // BARU
  paid_at: string | null;
  cancelled_at: string | null;
  refunded_at: string | null; // BARU
  cancel_reason: string | null;
  active_payment: PaymentDto | null;
  created_at: string;
  updated_at: string;
};