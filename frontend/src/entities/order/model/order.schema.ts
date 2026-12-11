import { z } from "zod";

const isoDate = z.iso.datetime();

// ── Status Order & Pembayaran ────────────────────────────────────
export const orderStatusSchema = z.enum([
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING", // BARU
  "SHIPPED", // BARU
  "DELIVERED", // BARU
  "CANCELLED",
]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const paymentStatusSchema = z.enum([
  "UNPAID",
  "PAID",
  "FAILED",
  "REFUNDED",
]);
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

// BARU: Enum metode & status percobaan pembayaran (sesuai tabel Payment)
export const paymentMethodSchema = z.enum([
  "VIRTUAL_ACCOUNT_BCA",
  "VIRTUAL_ACCOUNT_MANDIRI",
  "QRIS",
  "EWALLET_GOPAY",
]);
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

export const paymentAttemptStatusSchema = z.enum([
  "PENDING",
  "PAID",
  "FAILED",
  "EXPIRED",
  "CANCELLED",
]);
export type PaymentAttemptStatus = z.infer<typeof paymentAttemptStatusSchema>;

// BARU: Kontrak PaymentDto dari backend
export const paymentAttemptSchema = z.object({
  id: z.uuid(),
  order_id: z.uuid(),
  provider: z.string(),
  method: paymentMethodSchema,
  reference_code: z.string(),
  amount: z.string(),
  status: paymentAttemptStatusSchema,
  expires_at: isoDate,
  paid_at: isoDate.nullable(),
  created_at: isoDate,
});
export type PaymentAttempt = z.infer<typeof paymentAttemptSchema>;

export const orderPaginationSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  total_pages: z.number().int(),
});
export type OrderPagination = z.infer<typeof orderPaginationSchema>;

// ── Snapshot Alamat & Item Order ─────────────────────────────────
export const orderShippingAddressSchema = z.object({
  recipient_name: z.string(),
  phone: z.string(),
  address_line: z.string(),
  city: z.string(),
  postal_code: z.string(),
});
export type OrderShippingAddress = z.infer<typeof orderShippingAddressSchema>;

export const orderItemSchema = z.object({
  id: z.uuid(),
  product_variant_id: z.uuid(),
  product_name: z.string(),
  variant_sku: z.string(),
  unit_price: z.string(),
  quantity: z.number().int(),
  subtotal: z.string(),
});
export type OrderItem = z.infer<typeof orderItemSchema>;

// ── List Item Riwayat Pesanan (GET /orders) ──────────────────────
export const orderSummarySchema = z.object({
  id: z.uuid(),
  status: orderStatusSchema,
  payment_status: paymentStatusSchema,
  total_amount: z.string(),
  total_items: z.number().int(),
  courier: z.string().nullable(), // BARU
  tracking_number: z.string().nullable(), // BARU
  expires_at: isoDate,
  created_at: isoDate,
  paid_at: isoDate.nullable(),
});
export type OrderSummary = z.infer<typeof orderSummarySchema>;

export const orderListResponseSchema = z.object({
  orders: z.array(orderSummarySchema),
  pagination: orderPaginationSchema,
});
export type OrderListResponse = z.infer<typeof orderListResponseSchema>;

// ── Detail Lengkap Pesanan (GET /orders/:orderId) ────────────────
export const orderDetailSchema = z.object({
  id: z.uuid(),
  status: orderStatusSchema,
  payment_status: paymentStatusSchema,
  total_amount: z.string(),
  shipping_address: orderShippingAddressSchema,
  items: z.array(orderItemSchema),
  courier: z.string().nullable(), // BARU
  tracking_number: z.string().nullable(), // BARU
  expires_at: isoDate,
  processing_at: isoDate.nullable(), // BARU
  shipped_at: isoDate.nullable(), // BARU
  delivered_at: isoDate.nullable(), // BARU
  paid_at: isoDate.nullable(),
  cancelled_at: isoDate.nullable(),
  refunded_at: isoDate.nullable(), // BARU
  cancel_reason: z.string().nullable(),
  active_payment: paymentAttemptSchema.nullable(),
  created_at: isoDate,
  updated_at: isoDate,
});
export type OrderDetail = z.infer<typeof orderDetailSchema>;