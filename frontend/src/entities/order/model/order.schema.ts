import { z } from "zod";

const isoDate = z.iso.datetime();

// ── Status Order & Pembayaran (sesuai schema.prisma & order.types.ts) ──
export const orderStatusSchema = z.enum([
  "PENDING_PAYMENT",
  "PAID",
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

export const orderPaginationSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  total_pages: z.number().int(),
});
export type OrderPagination = z.infer<typeof orderPaginationSchema>;

// ── Snapshot Alamat & Item Order (DD-05, DD-06, BR-14) ────────────
export const orderShippingAddressSchema = z.object({
  recipient_name: z.string(),
  phone: z.string(),
  address_line: z.string(),
  city: z.string(),
  postal_code: z.string(),
});
export type OrderShippingAddress = z.infer<typeof orderShippingAddressSchema>;

// BARU: Diselaraskan dengan OrderItemDto backend (murni snapshot tanpa join)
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

// ── List Item Riwayat Pesanan (GET /orders -> OrderSummaryDto) ────
// BARU: Diselaraskan dengan OrderSummaryDto backend
export const orderSummarySchema = z.object({
  id: z.uuid(),
  status: orderStatusSchema,
  payment_status: paymentStatusSchema,
  total_amount: z.string(),
  total_items: z.number().int(),
  created_at: isoDate,
  paid_at: isoDate.nullable(),
});
export type OrderSummary = z.infer<typeof orderSummarySchema>;

// BARU: Key array adalah `orders` (bukan `items`) sesuai OrderListDto backend
export const orderListResponseSchema = z.object({
  orders: z.array(orderSummarySchema),
  pagination: orderPaginationSchema,
});
export type OrderListResponse = z.infer<typeof orderListResponseSchema>;

// ── Detail Lengkap Pesanan (GET /orders/:orderId -> OrderDetailDto) ─
// BARU: `paid_at` di level root tanpa objek `payment`
export const orderDetailSchema = z.object({
  id: z.uuid(),
  status: orderStatusSchema,
  payment_status: paymentStatusSchema,
  total_amount: z.string(),
  shipping_address: orderShippingAddressSchema,
  items: z.array(orderItemSchema),
  created_at: isoDate,
  updated_at: isoDate,
  paid_at: isoDate.nullable(),
});
export type OrderDetail = z.infer<typeof orderDetailSchema>;