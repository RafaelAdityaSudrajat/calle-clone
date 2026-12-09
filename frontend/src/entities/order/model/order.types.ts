import type { OrderStatus, PaymentMethod } from "./order.schema";

export interface OrderListParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}

// BARU: Payload inisiasi metode pembayaran (POST /orders/:orderId/payments)
export interface InitiatePaymentPayload {
  method: PaymentMethod;
}

// BARU: Payload simulator webhook (POST /payments/:paymentId/simulate)
export interface SimulatePaymentPayload {
  action: "PAY" | "FAIL";
}

// BARU: Payload pembatalan pesanan (POST /orders/:orderId/cancel)
export interface CancelOrderPayload {
  reason?: string;
}
