import { useState } from "react";
import type { OrderDetail } from "@/entities/order";
import { Button } from "@/shared/ui";
import { CancelOrderDialog } from "./cancel-order-dialog";

export interface CancelOrderButtonProps {
  order: OrderDetail;
  onCancelled?: (updatedOrder: OrderDetail) => void;
}

export const CancelOrderButton = ({
  order,
  onCancelled,
}: CancelOrderButtonProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);

  if (order.status !== "PENDING_PAYMENT") {
    return null;
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        onClick={() => setDialogOpen(true)}
        className="w-full rounded-xl py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
      >
        Batalkan Pesanan
      </Button>

      <CancelOrderDialog
        order={order}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCancelled={onCancelled}
      />
    </>
  );
};