import { z } from "zod";
import {
  orderItemSchema,
  orderPaginationSchema,
  orderShippingAddressSchema,
  orderStatusSchema,
  paymentAttemptSchema,
  paymentStatusSchema,
} from "./order.schema";

const isoDate = z.string().min(1);

export const fulfillmentTargetStatusSchema = z.enum([
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
]);
export type FulfillmentTargetStatus = z.infer<
  typeof fulfillmentTargetStatusSchema
>;

export const adminOrderCustomerSchema = z.object({
  id: z.string().min(1),
  email: z.string(),
});
export type AdminOrderCustomer = z.infer<typeof adminOrderCustomerSchema>;

export const adminOrderSummarySchema = z.object({
  id: z.string().min(1),
  status: orderStatusSchema,
  payment_status: paymentStatusSchema,
  total_amount: z.string(),
  total_items: z.number().int(),
  customer: adminOrderCustomerSchema,
  shipping_recipient_name: z.string(),
  shipping_phone_masked: z.string(),
  courier: z.string().nullable(),
  tracking_number: z.string().nullable(),
  expires_at: isoDate,
  paid_at: isoDate.nullable(),
  created_at: isoDate,
});
export type AdminOrderSummary = z.infer<typeof adminOrderSummarySchema>;

export const adminOrderListResponseSchema = z.object({
  orders: z.array(adminOrderSummarySchema),
  pagination: orderPaginationSchema,
});
export type AdminOrderListResponse = z.infer<
  typeof adminOrderListResponseSchema
>;

export const adminOrderAuditLogSchema = z.object({
  id: z.string().min(1),
  event: z.string(),
  actor_email: z.string().nullable(),
  ip_address: z.string().nullable(),
  created_at: isoDate,
});
export type AdminOrderAuditLog = z.infer<typeof adminOrderAuditLogSchema>;

export const adminOrderDetailSchema = z.object({
  id: z.string().min(1),
  status: orderStatusSchema,
  payment_status: paymentStatusSchema,
  total_amount: z.string(),
  customer: adminOrderCustomerSchema,
  shipping_address: orderShippingAddressSchema,
  items: z.array(orderItemSchema),
  payments: z.array(paymentAttemptSchema),
  audit_logs: z.array(adminOrderAuditLogSchema),
  idempotency_key: z.string(),
  courier: z.string().nullable(),
  tracking_number: z.string().nullable(),
  expires_at: isoDate,
  processing_at: isoDate.nullable(),
  shipped_at: isoDate.nullable(),
  delivered_at: isoDate.nullable(),
  paid_at: isoDate.nullable(),
  cancelled_at: isoDate.nullable(),
  refunded_at: isoDate.nullable(),
  cancel_reason: z.string().nullable(),
  created_at: isoDate,
  updated_at: isoDate,
});
export type AdminOrderDetail = z.infer<typeof adminOrderDetailSchema>;