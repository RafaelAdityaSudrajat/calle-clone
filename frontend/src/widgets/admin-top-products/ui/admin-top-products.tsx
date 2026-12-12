import { Trophy } from "lucide-react";
import { Link } from "react-router-dom"; // v7: dari "react-router"
import {
  formatAnalyticsMoney,
  type TopSellingProduct,
} from "@/entities/analytics";
import { Card } from "@/shared/ui";

export interface AdminTopProductsProps {
  products: TopSellingProduct[];
}

export const AdminTopProducts = ({ products }: AdminTopProductsProps) => {
  const maxUnits = Math.max(...products.map((p) => p.units_sold), 1);

  return (
    <Card
      title="Top 5 Produk Terlaris"
      description="Peringkat unit terjual dari pesanan lunas pada periode aktif."
    >
      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center border border-gray-200 border-dashed rounded-xl">
          <Trophy className="text-gray-300 size-6" aria-hidden="true" />
          <p className="mt-2 text-xs font-medium text-gray-600">
            Belum ada penjualan pada periode ini
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {products.map((item, idx) => {
            const widthPct = Math.max(
              8,
              Math.round((item.units_sold / maxUnits) * 100),
            );

            return (
              <li
                key={item.product_id}
                className="space-y-1.5 rounded-xl border border-gray-100 bg-gray-50/40 p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <Link
                      to={`/admin/products/${item.product_id}`}
                      className="text-xs font-semibold text-gray-900 truncate hover:underline"
                    >
                      {item.product_name}
                    </Link>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-gray-900">
                      {formatAnalyticsMoney(item.revenue)}
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {item.units_sold} pcs terjual
                    </p>
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200/70">
                  <div
                    className="h-full bg-gray-900 rounded-full"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
};