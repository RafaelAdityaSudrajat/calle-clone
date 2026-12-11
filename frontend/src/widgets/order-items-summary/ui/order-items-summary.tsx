import { useMemo } from "react";
import { formatOrderMoney, type OrderDetail } from "@/entities/order";
import { Card } from "@/shared/ui";

export interface OrderItemsSummaryProps {
  order: Pick<OrderDetail, "items" | "total_amount">; // BARU
}

export const OrderItemsSummary = ({ order }: OrderItemsSummaryProps) => {
  const totalQuantity = useMemo(
    () => order.items.reduce((sum, item) => sum + item.quantity, 0),
    [order.items],
  );

  return (
    <Card
      title="Rincian Produk"
      description="Nama produk, SKU, dan harga satuan dikunci saat pesanan dibuat."
    >
      <div className="space-y-4">
        <ul className="divide-y divide-gray-100">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-sm font-semibold text-gray-900">
                  {item.product_name}
                </p>

                <p className="text-xs text-gray-500">
                  SKU:{" "}
                  <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-gray-700">
                    {item.variant_sku}
                  </code>
                </p>

                <p className="text-xs text-gray-500">
                  {item.quantity} × {formatOrderMoney(item.unit_price)}
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-xs text-gray-400">Subtotal</p>
                <p className="text-sm font-semibold text-gray-900">
                  {formatOrderMoney(item.subtotal)}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <dl className="pt-4 space-y-2 text-sm border-t border-gray-200">
          <div className="flex items-center justify-between text-gray-600">
            <dt>Total Kuantitas ({order.items.length} jenis produk)</dt>
            <dd className="font-medium text-gray-900">{totalQuantity} pcs</dd>
          </div>

          <div className="flex items-center justify-between pt-1">
            <dt className="text-base font-semibold text-gray-900">
              Total Pembayaran
            </dt>
            <dd className="text-lg font-semibold text-gray-900">
              {formatOrderMoney(order.total_amount)}
            </dd>
          </div>
        </dl>
      </div>
    </Card>
  );
};