import type { OrderStatus } from "./order.schema";

// Sesuai listOrdersQuerySchema di backend (strictObject: page, limit, status)
export interface OrderListParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}