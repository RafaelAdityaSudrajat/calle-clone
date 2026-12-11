import type { OrderStatus, PaymentStatus } from "../../generated/prisma";
import type { OrderWithPaymentDetailDto } from "../payments/payment.dto";

export type OrderSummaryDto = {
  id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  courier: string | null;
  tracking_number: string | null;
  total_amount: string; // Decimal -> string, konsisten dengan cart & checkout
  total_items: number;
  expires_at: string; // BARU: ISO 8601
  created_at: string; // ISO 8601
  paid_at: string | null; // ISO 8601 atau null
};

export type OrderListPaginationDto = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type OrderListDto = {
  orders: OrderSummaryDto[];
  pagination: OrderListPaginationDto;
};

export type OrderItemDto = {
  id: string;
  product_variant_id: string;
  product_name: string;
  variant_sku: string;
  unit_price: string;
  quantity: number;
  subtotal: string;
};

export type ShippingAddressDto = {
  recipient_name: string;
  phone: string;
  address_line: string;
  city: string;
  postal_code: string;
};

// BARU: Menggunakan kontrak terpadu (termasuk expires_at, cancelled_at, cancel_reason, active_payment)
export type OrderDetailDto = OrderWithPaymentDetailDto;