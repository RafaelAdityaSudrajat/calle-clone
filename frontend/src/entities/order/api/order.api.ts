import { z } from "zod";
import { apiResponseSchema, http } from "@/shared/api";
import {
  orderDetailSchema,
  orderListResponseSchema,
  paymentAttemptSchema,
} from "../model/order.schema";
import type {
  CancelOrderPayload,
  InitiatePaymentPayload,
  OrderListParams,
  SimulatePaymentPayload,
} from "../model/order.types";

const ORDERS_BASE = "/orders";
const PAYMENTS_BASE = "/payments"; // BARU

const parse = <T extends z.ZodType>(schema: T, body: unknown): z.output<T> => {
  const parsed = apiResponseSchema(schema).parse(body) as { data: z.output<T> };
  return parsed.data;
};

export const getOrders = async (
  params: OrderListParams = {},
  signal?: AbortSignal,
) => {
  const res = await http.get(ORDERS_BASE, {
    signal,
    params: {
      page: params.page,
      limit: params.limit,
      status: params.status,
    },
  });
  return parse(orderListResponseSchema, res.data);
};

export const getOrderById = async (orderId: string, signal?: AbortSignal) => {
  const res = await http.get(`${ORDERS_BASE}/${encodeURIComponent(orderId)}`, {
    signal,
  });
  return parse(orderDetailSchema, res.data);
};

// BARU: POST /api/v1/orders/:orderId/payments
export const initiateOrderPayment = async (
  orderId: string,
  payload: InitiatePaymentPayload,
) => {
  const res = await http.post(
    `${ORDERS_BASE}/${encodeURIComponent(orderId)}/payments`,
    payload,
  );
  return parse(paymentAttemptSchema, res.data);
};

// BARU: POST /api/v1/payments/:paymentId/simulate
export const simulatePayment = async (
  paymentId: string,
  payload: SimulatePaymentPayload,
) => {
  const res = await http.post(
    `${PAYMENTS_BASE}/${encodeURIComponent(paymentId)}/simulate`,
    payload,
  );
  return parse(orderDetailSchema, res.data);
};

// BARU: POST /api/v1/orders/:orderId/cancel
export const cancelOrder = async (
  orderId: string,
  payload: CancelOrderPayload = {},
) => {
  const res = await http.post(
    `${ORDERS_BASE}/${encodeURIComponent(orderId)}/cancel`,
    payload,
  );
  return parse(orderDetailSchema, res.data);
};