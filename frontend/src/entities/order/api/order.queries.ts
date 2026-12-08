import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { OrderListParams } from "../model/order.types";
import { getOrderById, getOrders } from "./order.api";

export const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (params: OrderListParams) => [...orderKeys.lists(), params] as const,
  details: () => [...orderKeys.all, "detail"] as const,
  detail: (orderId: string) => [...orderKeys.details(), orderId] as const,
};

export const useOrders = (params: OrderListParams = {}) =>
  useQuery({
    queryKey: orderKeys.list(params),
    queryFn: ({ signal }) => getOrders(params, signal),
    placeholderData: keepPreviousData,
  });

export const useOrderDetail = (orderId: string) =>
  useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: ({ signal }) => getOrderById(orderId, signal),
    enabled: Boolean(orderId),
  });