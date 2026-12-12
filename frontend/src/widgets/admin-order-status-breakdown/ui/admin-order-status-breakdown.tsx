import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom"; // v7: dari "react-router"
import type { OrderStatusBreakdownItem } from "@/entities/analytics";
import { OrderStatusBadge } from "@/entities/order";
import { Card } from "@/shared/ui";

export interface AdminOrderStatusBreakdownProps {
  items: OrderStatusBreakdownItem[];
}

export const AdminOrderStatusBreakdown = ({
  items,
}: AdminOrderStatusBreakdownProps) => {
  const totalOrders = items.reduce((acc, item) => acc + item.count, 0);

  return (
    <Card
      title="Distribusi Status Pesanan"
      description="Klik status untuk langsung memfilter daftar pesanan."
    >
      <ul className="space-y-3">
        {items.map((item) => {
          const pct =
            totalOrders > 0 ? Math.round((item.count / totalOrders) * 100) : 0;

          return (
            <li key={item.status}>
              <Link
                to={`/admin/orders?status=${item.status}`}
                className="group block space-y-1.5 rounded-xl border border-gray-100 bg-gray-50/50 p-3 transition-colors hover:border-gray-300 hover:bg-gray-50"
              >
                <div className="flex items-center justify-between gap-2">
                  <OrderStatusBadge status={item.status} />

                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-bold text-gray-900">
                      {item.count.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[11px] text-gray-400">({pct}%)</span>
                    <ChevronRight
                      className="size-3.5 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-800"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200/80">
                  <div
                    className="h-full transition-all bg-gray-800 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};