import { z } from "zod";

const isoDate = z.iso.datetime();

// ── Unavailable Reason (sesuai cart.types.ts backend) ────────────
export const unavailableReasonSchema = z.enum([
  "PRODUCT_NOT_ACTIVE",
  "PRODUCT_DELETED",
  "OUT_OF_STOCK",
  "VARIANT_DELETED",
  "INSUFFICIENT_STOCK",
]);
export type UnavailableReason = z.infer<typeof unavailableReasonSchema>;

// ── Cart Item & Cart (GET / POST / PATCH / DELETE /cart) ─────────
export const cartItemSchema = z.object({
  id: z.uuid(),
  product_id: z.uuid(),
  product_variant_id: z.uuid(),
  product_name: z.string(),
  sku: z.string(),
  size: z.string().nullable(),
  color: z.string().nullable(),
  image_url: z.string().nullable(),

  quantity: z.number().int(),
  available_stock: z.number().int(),

  // Nominal uang dari Prisma.Decimal.toFixed(2) berupa string desimal
  unit_price: z.string(),
  price_at_add: z.string(),
  price_changed: z.boolean(),
  subtotal: z.string(),

  is_available: z.boolean(),
  unavailable_reason: unavailableReasonSchema.nullable(),
});
export type CartItem = z.infer<typeof cartItemSchema>;

export const cartSchema = z.object({
  cart_id: z.uuid().nullable(),
  items: z.array(cartItemSchema),
  total_quantity: z.number().int(),
  total_amount: z.string(),
});
export type Cart = z.infer<typeof cartSchema>;

// ── Error Detail 409 PRICE_CHANGED (cart.errors.ts) ──────────────
export const priceChangeItemSchema = z.object({
  cart_item_id: z.uuid(),
  product_name: z.string(),
  old_price: z.string(),
  new_price: z.string(),
});
export type PriceChangeItem = z.infer<typeof priceChangeItemSchema>;

export const priceChangedDetailsSchema = z.object({
  price_changes: z.array(priceChangeItemSchema),
});
export type PriceChangedDetails = z.infer<typeof priceChangedDetailsSchema>;

// ── Checkout Result (POST /cart/checkout) ────────────────────────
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

export const checkoutResultSchema = z.object({
  order_id: z.uuid(),
  status: orderStatusSchema,
  payment_status: paymentStatusSchema,
  total_amount: z.string(),
  items: z.array(orderItemSchema),
  created_at: isoDate,
  idempotent_replay: z.boolean(),
});
export type CheckoutResult = z.infer<typeof checkoutResultSchema>;