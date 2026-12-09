import { AppError } from "../../lib/errors";

export const PaymentErrors = {
  orderNotFound: () =>
    new AppError("Order not found", 404, "ORDER_NOT_FOUND"),

  paymentNotFound: () =>
    new AppError("Payment not found", 404, "PAYMENT_NOT_FOUND"),

  orderExpired: () =>
    new AppError(
      "Order payment window has expired",
      400,
      "ORDER_EXPIRED",
    ),

  orderNotPayable: () =>
    new AppError(
      "Order is no longer awaiting payment",
      400,
      "ORDER_NOT_PAYABLE",
    ),

  amountMismatch: () =>
    new AppError(
      "Webhook payment amount does not match order amount",
      400,
      "PAYMENT_AMOUNT_MISMATCH",
    ),

  invalidWebhookSignature: () =>
    new AppError(
      "Invalid webhook signature",
      401,
      "INVALID_WEBHOOK_SIGNATURE",
    ),

  webhookTimestampExpired: () =>
    new AppError(
      "Webhook timestamp missing or outside allowed window",
      401,
      "WEBHOOK_TIMESTAMP_EXPIRED",
    ),
};