import type { OrderStatus } from "@/entities/order";
import { cn } from "@/shared/lib/cn";

const ORDER_STATUS_TABS: Array<{
  value: OrderStatus | "all";
  label: string;
}> = [
  { value: "all", label: "Semua Pesanan" },
  { value: "PENDING_PAYMENT", label: "Menunggu Pembayaran" },
  { value: "PAID", label: "Dibayar" },
  { value: "PROCESSING", label: "Sedang Dikemas" }, // BARU
  { value: "SHIPPED", label: "Dikirim" }, // BARU
  { value: "DELIVERED", label: "Selesai" }, // BARU
  { value: "CANCELLED", label: "Dibatalkan" },
];
export interface OrderFilterTabsProps {
  activeStatus?: OrderStatus;
  onChangeStatus: (status: OrderStatus | "all") => void;
}

export const OrderFilterTabs = ({
  activeStatus,
  onChangeStatus,
}: OrderFilterTabsProps) => {
  const currentValue = activeStatus ?? "all";

  return (
    <div
      role="tablist"
      aria-label="Filter status pesanan"
      className="flex flex-wrap gap-2 pb-4 border-b border-gray-200"
    >
      {ORDER_STATUS_TABS.map((tab) => {
        const isSelected = currentValue === tab.value;

        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChangeStatus(tab.value)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
              isSelected
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};