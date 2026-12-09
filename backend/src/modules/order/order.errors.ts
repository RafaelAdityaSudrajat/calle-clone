import { AppError } from "../../lib/errors";

export const OrderErrors = {
  notFound: () => new AppError("Order not found", 404, "ORDER_NOT_FOUND"),

  // BARU: Dilempar jika user mencoba membatalkan order yang sudah PAID atau sudah CANCELLED
  cannotBeCancelled: (reason?: string) =>
    new AppError(
      reason ?? "Order cannot be cancelled in its current status",
      400,
      "ORDER_CANNOT_BE_CANCELLED",
    ),
};