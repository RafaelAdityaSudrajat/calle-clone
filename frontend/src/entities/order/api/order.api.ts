import { z } from "zod";
import { apiResponseSchema, http } from "@/shared/api";
import {
  orderDetailSchema,
  orderListResponseSchema,
} from "../model/order.schema";
import type { OrderListParams } from "../model/order.types";

const BASE = "/orders";

const parse = <T extends z.ZodType>(schema: T, body: unknown): z.output<T> => {
  const parsed = apiResponseSchema(schema).parse(body) as { data: z.output<T> };
  return parsed.data;
};

export const getOrders = async (
  params: OrderListParams = {},
  signal?: AbortSignal,
) => {
  const res = await http.get(BASE, {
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
  const res = await http.get(`${BASE}/${encodeURIComponent(orderId)}`, {
    signal,
  });
  return parse(orderDetailSchema, res.data);
};