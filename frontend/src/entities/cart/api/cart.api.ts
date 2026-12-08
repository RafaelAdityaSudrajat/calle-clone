import { z } from "zod";
import { apiResponseSchema, http } from "@/shared/api";
import { cartSchema, checkoutResultSchema } from "../model/cart.schema";
import type {
  AddToCartPayload,
  CheckoutPayload,
  CheckoutRequestOptions,
  UpdateCartItemPayload,
} from "../model/cart.types"
const BASE = "/cart";

const parse = <T extends z.ZodType>(schema: T, body: unknown): z.output<T> => {
  const parsed = apiResponseSchema(schema).parse(body) as { data: z.output<T> };
  return parsed.data;
};

export const getCart = async (signal?: AbortSignal) => {
  const res = await http.get(BASE, { signal });
  return parse(cartSchema, res.data);
};

export const addToCart = async (payload: AddToCartPayload) => {
  const res = await http.post(BASE, payload);
  return parse(cartSchema, res.data);
};

export const updateCartItem = async (
  cartItemId: string,
  payload: UpdateCartItemPayload,
) => {
  const res = await http.patch(`${BASE}/${cartItemId}`, payload);
  return parse(cartSchema, res.data);
};

export const removeCartItem = async (cartItemId: string) => {
  const res = await http.delete(`${BASE}/${cartItemId}`);
  return parse(cartSchema, res.data);
};

export const checkoutCart = async (
  payload: CheckoutPayload,
  options: CheckoutRequestOptions,
) => {
  const res = await http.post(`${BASE}/checkout`, payload, {
    headers: {
      "Idempotency-Key": options.idempotencyKey,
    },
  });
  return parse(checkoutResultSchema, res.data);
};