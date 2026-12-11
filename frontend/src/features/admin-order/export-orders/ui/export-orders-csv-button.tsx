import { Download } from "lucide-react";
import type { AdminOrderFilterParams } from "@/entities/order";
import { Button } from "@/shared/ui";
import { useExportAdminOrders } from "../model/use-export-admin-orders";

export interface ExportOrdersCsvButtonProps {
  filters: AdminOrderFilterParams;
  disabled?: boolean;
}

export const ExportOrdersCsvButton = ({
  filters,
  disabled = false,
}: ExportOrdersCsvButtonProps) => {
  const { mutate, isPending } = useExportAdminOrders();

  return (
    <Button
      type="button"
      variant="secondary"
      disabled={disabled || isPending}
      onClick={() => mutate(filters)}
      className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold"
    >
      <Download className="size-3.5" aria-hidden="true" />
      {isPending ? "Mengekspor CSV..." : "Export CSV"}
    </Button>
  );
};