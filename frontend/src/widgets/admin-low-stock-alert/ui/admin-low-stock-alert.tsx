import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom"; // v7: dari "react-router"
import type {
  LowStockThreshold,
  LowStockVariantItem,
} from "@/entities/analytics";
import { Card } from "@/shared/ui";

export interface AdminLowStockAlertProps {
  totalCount: number;
  items: LowStockVariantItem[];
  threshold: LowStockThreshold;
}

export const AdminLowStockAlert = ({
  totalCount,
  items,
  threshold,
}: AdminLowStockAlertProps) => {
  return (
    <Card
      title={`Peringatan Stok Menipis (${totalCount})`}
      description={`Varian produk ACTIVE dengan stok <= ${threshold} pcs.`}
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center border rounded-xl border-emerald-200 bg-emerald-50/50">
          <CheckCircle2
            className="size-6 text-emerald-600"
            aria-hidden="true"
          />
          <p className="mt-2 text-xs font-semibold text-emerald-900">
            Semua stok produk aktif aman
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-700">
            Tidak ada varian dengan stok di bawah atau sama dengan {threshold}{" "}
            pcs.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <ul className="bg-white border border-gray-200 divide-y divide-gray-100 rounded-xl">
            {items.map((item) => {
              const isOutOfStock = item.stock === 0;
              const variantLabel = [item.color, item.size]
                .filter(Boolean)
                .join(" / ");

              return (
                <li
                  key={item.variant_id}
                  className="flex items-center justify-between gap-3 p-3 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      {isOutOfStock && (
                        <AlertTriangle
                          className="size-3.5 shrink-0 text-red-600"
                          aria-hidden="true"
                        />
                      )}
                      <p className="font-semibold text-gray-900 truncate">
                        {item.product_name}
                      </p>
                    </div>
                    <p className="text-[11px] text-gray-500">
                      <code className="font-mono text-gray-700">{item.sku}</code>
                      {variantLabel ? ` · ${variantLabel}` : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    {isOutOfStock ? (
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700 ring-1 ring-red-200">
                        Habis (0)
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                        Sisa {item.stock}
                      </span>
                    )}

                    <Link
                      to={`/admin/products/${item.product_id}`}
                      className="rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-800 hover:border-gray-900 hover:bg-gray-50"
                    >
                      Restok
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>

          {totalCount > items.length && (
            <p className="text-center text-[11px] text-gray-500">
              Menampilkan {items.length} dari {totalCount} varian stok menipis.
            </p>
          )}
        </div>
      )}
    </Card>
  );
};