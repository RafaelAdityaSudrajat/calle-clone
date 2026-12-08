import { cn } from "@/shared/lib/cn";
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from "../model/order.helpers";
import type { OrderStatus, PaymentStatus } from "../model/order.schema";

export const OrderStatusBadge = ({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) => {
  const meta = ORDER_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
};

export const PaymentStatusBadge = ({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) => {
  const meta = PAYMENT_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
};