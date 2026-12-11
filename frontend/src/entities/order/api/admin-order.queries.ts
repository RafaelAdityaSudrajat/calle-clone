import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { AdminOrderListParams } from "../model/admin-order.types";
import { getAdminOrderById, getAdminOrders } from "./admin-order.api";

export const adminOrderKeys = {
  all: ["admin-orders"] as const,
  lists: () => [...adminOrderKeys.all, "list"] as const,
  list: (params: AdminOrderListParams) =>
    [...adminOrderKeys.lists(), params] as const,
  details: () => [...adminOrderKeys.all, "detail"] as const,
  detail: (orderId: string) => [...adminOrderKeys.details(), orderId] as const,
};

export const useAdminOrders = (params: AdminOrderListParams = {}) =>
  useQuery({
    queryKey: adminOrderKeys.list(params),
    queryFn: ({ signal }) => getAdminOrders(params, signal),
    placeholderData: keepPreviousData,
  });

export const useAdminOrderDetail = (orderId: string) =>
  useQuery({
    queryKey: adminOrderKeys.detail(orderId),
    queryFn: ({ signal }) => getAdminOrderById(orderId, signal),
    enabled: Boolean(orderId),
  });