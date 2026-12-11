    import { z } from "zod";

const ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

const PAYMENT_STATUSES = ["UNPAID", "PAID", "FAILED", "REFUNDED"] as const;

const FULFILLMENT_TARGET_STATUSES = [
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
] as const;

const ISO_DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const dateFilterSchema = z
  .string()
  .trim()
  .refine(
    (val) => ISO_DATE_ONLY_REGEX.test(val) && !Number.isNaN(Date.parse(val)),
    { error: "Date must be in YYYY-MM-DD format" },
  );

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
  .default(15);

const baseFilterFields = {
  status: z.enum(ORDER_STATUSES).optional(),
  payment_status: z.enum(PAYMENT_STATUSES).optional(),
  date_from: dateFilterSchema.optional(),
  date_to: dateFilterSchema.optional(),
  search: z.string().trim().min(1).max(100).optional(),
};

function validateDateRange(
  val: { date_from?: string; date_to?: string },
  ctx: z.RefinementCtx,
) {
  if (val.date_from && val.date_to && val.date_from > val.date_to) {
    ctx.addIssue({
      code: "custom",
      path: ["date_from"],
      message: "date_from cannot be later than date_to",
    });
  }
}

export const listAdminOrdersQuerySchema = z
  .strictObject({
    page,
    limit,
    ...baseFilterFields,
  })
  .superRefine(validateDateRange);

export const exportAdminOrdersQuerySchema = z
  .strictObject({
    ...baseFilterFields,
  })
  .superRefine(validateDateRange);

export const adminOrderParamsSchema = z.strictObject({
  orderId: z.uuid({ error: "orderId must be a valid UUID" }),
});

export const updateAdminOrderStatusBodySchema = z
  .strictObject({
    status: z.enum(FULFILLMENT_TARGET_STATUSES, {
      error: "status must be PROCESSING, SHIPPED, or DELIVERED",
    }),
    courier: z.string().trim().min(2).max(60).optional(),
    tracking_number: z.string().trim().min(4).max(100).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.status === "SHIPPED") {
      if (!val.courier) {
        ctx.addIssue({
          code: "custom",
          path: ["courier"],
          message: "courier is required when status is SHIPPED",
        });
      }
      if (!val.tracking_number) {
        ctx.addIssue({
          code: "custom",
          path: ["tracking_number"],
          message: "tracking_number is required when status is SHIPPED",
        });
      }
    }
  });

export const adminCancelOrderBodySchema = z.strictObject({
  reason: z
    .string({ error: "reason is required" })
    .trim()
    .min(5, { error: "reason must be at least 5 characters" })
    .max(255, { error: "reason must be at most 255 characters" }),
});

export const listAdminOrdersSchema = { query: listAdminOrdersQuerySchema };
export const exportAdminOrdersSchema = { query: exportAdminOrdersQuerySchema };
export const getAdminOrderByIdSchema = { params: adminOrderParamsSchema };
export const updateAdminOrderStatusSchema = {
  params: adminOrderParamsSchema,
  body: updateAdminOrderStatusBodySchema,
};
export const adminCancelOrderSchema = {
  params: adminOrderParamsSchema,
  body: adminCancelOrderBodySchema,
};

export type ListAdminOrdersQuery = z.output<typeof listAdminOrdersQuerySchema>;
export type ExportAdminOrdersQuery = z.output<
  typeof exportAdminOrdersQuerySchema
>;
export type AdminOrderParams = z.output<typeof adminOrderParamsSchema>;
export type UpdateAdminOrderStatusInput = z.output<
  typeof updateAdminOrderStatusBodySchema
>;
export type AdminCancelOrderInput = z.output<typeof adminCancelOrderBodySchema>;