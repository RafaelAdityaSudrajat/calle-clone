import { z } from "zod";

const PAYMENT_METHODS = [
  "VIRTUAL_ACCOUNT_BCA",
  "VIRTUAL_ACCOUNT_MANDIRI",
  "QRIS",
  "EWALLET_GOPAY",
] as const;

const uuid = (field: string) =>
  z.uuid({ error: `${field} must be a valid UUID` });

// ── POST /orders/:orderId/payments ───────────────────────────────
export const initiatePaymentParamsSchema = z.strictObject({
  orderId: uuid("orderId"),
});

export const initiatePaymentBodySchema = z.strictObject({
  method: z.enum(PAYMENT_METHODS, {
    error: "Invalid payment method",
  }),
});

export const initiatePaymentSchema = {
  params: initiatePaymentParamsSchema,
  body: initiatePaymentBodySchema,
};

// ── POST /payments/:paymentId/simulate ───────────────────────────
export const simulatePaymentParamsSchema = z.strictObject({
  paymentId: uuid("paymentId"),
});

export const simulatePaymentBodySchema = z.strictObject({
  action: z.enum(["PAY", "FAIL"], {
    error: "action must be PAY or FAIL",
  }),
});

export const simulatePaymentSchema = {
  params: simulatePaymentParamsSchema,
  body: simulatePaymentBodySchema,
};

// ── POST /payments/webhook ───────────────────────────────────────
export const paymentWebhookBodySchema = z
  .strictObject({
    reference_code: z
      .string({ error: "reference_code is required" })
      .trim()
      .min(1, { error: "reference_code is required" })
      .max(100),
    status: z.enum(["PAID", "FAILED"], {
      error: "status must be PAID or FAILED",
    }),
    amount: z
      .string({ error: "amount is required" })
      .trim()
      .regex(/^\d+(\.\d{1,2})?$/, {
        error: "amount must be a valid positive decimal string",
      }),
    external_event_id: z.string().trim().min(1).max(120).optional(),
  })
  .transform((v) => ({
    referenceCode: v.reference_code,
    status: v.status,
    amount: v.amount,
    externalEventId: v.external_event_id,
  }));

export const paymentWebhookHeadersSchema = z
  .looseObject({
    "x-webhook-timestamp": z
      .string({ error: "X-Webhook-Timestamp header is required" })
      .trim()
      .regex(/^\d+$/, { error: "X-Webhook-Timestamp must be unix seconds" }),
    "x-webhook-signature": z
      .string({ error: "X-Webhook-Signature header is required" })
      .trim()
      .min(1, { error: "X-Webhook-Signature header is required" }),
  })
  .transform((h) => ({
    timestamp: Number(h["x-webhook-timestamp"]),
    signature: h["x-webhook-signature"],
  }));

export const paymentWebhookSchema = {
  body: paymentWebhookBodySchema,
  headers: paymentWebhookHeadersSchema,
};

export type InitiatePaymentParams = z.output<typeof initiatePaymentParamsSchema>;
export type InitiatePaymentInput = z.output<typeof initiatePaymentBodySchema>;
export type SimulatePaymentParams = z.output<typeof simulatePaymentParamsSchema>;
export type SimulatePaymentInput = z.output<typeof simulatePaymentBodySchema>;
export type PaymentWebhookInput = z.output<typeof paymentWebhookBodySchema>;
export type PaymentWebhookHeaders = z.output<typeof paymentWebhookHeadersSchema>;