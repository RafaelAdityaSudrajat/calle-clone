import { z } from "zod";

const ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING", // BARU
  "SHIPPED", // BARU
  "DELIVERED", // BARU
  "CANCELLED",
] as const;
const page = z.coerce
  .number({ error: "page must be a number" })
  .int({ error: "page must be an integer" })
  .min(1, { error: "page must be at least 1" })
  .default(1);

const limit = z.coerce
  .number({ error: "limit must be a number" })
  .int({ error: "limit must be an integer" })
  .min(1, { error: "limit must be at least 1" })
  .max(50, { error: "limit must be at most 50" })
  .default(10);

export const listOrdersQuerySchema = z.strictObject({
  page,
  limit,
  status: z.enum(ORDER_STATUSES).optional(),
});

export const orderParamsSchema = z.strictObject({
  orderId: z.uuid({ error: "orderId must be a valid UUID" }),
});

// BARU: Body opsional untuk POST /orders/:orderId/cancel
export const cancelOrderBodySchema = z.strictObject({
  reason: z
    .string()
    .trim()
    .min(1, { error: "reason cannot be empty" })
    .max(255, { error: "reason must be at most 255 characters" })
    .optional(),
});

export const listOrdersSchema = { query: listOrdersQuerySchema };
export const getOrderByIdSchema = { params: orderParamsSchema };
export const cancelOrderSchema = {
  // BARU
  params: orderParamsSchema,
  body: cancelOrderBodySchema,
};

export type ListOrdersQuery = z.output<typeof listOrdersQuerySchema>;
export type OrderParams = z.output<typeof orderParamsSchema>;
export type CancelOrderInput = z.output<typeof cancelOrderBodySchema>; // BARU