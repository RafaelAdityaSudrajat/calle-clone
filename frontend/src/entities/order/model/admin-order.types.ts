import type { OrderStatus, PaymentStatus } from "./order.schema";
import type { FulfillmentTargetStatus } from "./admin-order.schema";

export interface AdminOrderFilterParams {
  status?: OrderStatus;
  payment_status?: PaymentStatus;
  date_from?: string;
  date_to?: string;
  search?: string;
}

export interface AdminOrderListParams extends AdminOrderFilterParams {
  page?: number;
  limit?: number;
}

export interface UpdateAdminOrderStatusPayload {
  status: FulfillmentTargetStatus;
  courier?: string;
  tracking_number?: string;
}

export interface AdminCancelOrderPayload {
  reason: string;
}