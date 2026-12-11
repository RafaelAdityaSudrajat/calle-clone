import type { OrderStatus } from "../../generated/prisma";
import { AppError } from "../../lib/errors";

export const AdminOrderErrors = {
  notFound: () => new AppError("Order not found", 404, "ORDER_NOT_FOUND"),

  invalidTransition: (from: OrderStatus, to: OrderStatus) =>
    new AppError(
      `Cannot transition order status from ${from} to ${to}`,
      400,
      "INVALID_ORDER_TRANSITION",
    ),

  cannotBeCancelled: (reason?: string) =>
    new AppError(
      reason ?? "Order cannot be cancelled or refunded in its current status",
      400,
      "ORDER_CANNOT_BE_CANCELLED",
    ),
};