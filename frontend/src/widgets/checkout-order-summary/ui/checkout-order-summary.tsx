import { useMemo } from "react";
import { Link } from "react-router-dom"; // v7: dari "react-router"
import { formatCartMoney, type Cart } from "@/entities/cart";
import { cn } from "@/shared/lib/cn";
import { Card } from "@/shared/ui";

export interface CheckoutOrderSummaryProps {
  cart: Cart;
  cartHref?: string;
}

export const CheckoutOrderSummary = ({
  cart,
  cartHref = "/cart",
}: CheckoutOrderSummaryProps) => {
  const unavailableCount = useMemo(
    () => cart.items.filter((item) => !item.is_available).length,
    [cart.items],
  );

  return (
    <Card title="Ringkasan Pesanan">
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{cart.items.length} jenis produk</span>
          <Link
            to={cartHref}
            className="font-medium text-gray-900 hover:underline"
          >
            Ubah keranjang
          </Link>
        </div>

        {/* Peringatan jika ada item yang mendadak tidak tersedia */}
        {unavailableCount > 0 && (
          <div
            role="alert"
            className="p-3 text-xs border rounded-lg border-amber-200 bg-amber-50 text-amber-900"
          >
            <p className="font-semibold">
              {unavailableCount} item di keranjang tidak lagi tersedia
            </p>
            <p className="mt-1 text-amber-800">
              Kembali ke{" "}
              <Link to={cartHref} className="font-semibold underline">
                halaman keranjang
              </Link>{" "}
              untuk menghapus atau menyesuaikan item tersebut sebelum membuat
              pesanan.
            </p>
          </div>
        )}

        {/* Daftar Item Ringkas */}
        <ul className="border-gray-200 divide-y divide-gray-100 border-y">
          {cart.items.map((item) => {
            const variantLabel = [item.color, item.size]
              .filter(Boolean)
              .join(" / ");

            return (
              <li
                key={item.id}
                className={cn(
                  "flex items-start gap-3 py-3",
                  !item.is_available && "opacity-60",
                )}
              >
                <div className="aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-md bg-gray-100">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      loading="lazy"
                      className="object-cover size-full"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-[10px] text-gray-400">
                      N/A
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-xs font-medium text-gray-900 truncate">
                    {item.product_name}
                  </p>
                  {variantLabel && (
                    <p className="text-[11px] text-gray-500">{variantLabel}</p>
                  )}
                  <p className="text-[11px] text-gray-500">
                    {item.quantity} × {formatCartMoney(item.unit_price)}
                  </p>
                  {item.price_changed && (
                    <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                      Harga diperbarui
                    </span>
                  )}
                </div>

                <p className="text-xs font-semibold text-gray-900 shrink-0">
                  {formatCartMoney(item.subtotal)}
                </p>
              </li>
            );
          })}
        </ul>

        {/* Total Pembayaran */}
        <dl className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-gray-600">
            <dt>Total Kuantitas</dt>
            <dd className="font-medium text-gray-900">
              {cart.total_quantity} pcs
            </dd>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-200">
            <dt className="text-base font-semibold text-gray-900">
              Total Pembayaran
            </dt>
            <dd className="text-lg font-semibold text-gray-900">
              {formatCartMoney(cart.total_amount)}
            </dd>
          </div>
        </dl>
      </div>
    </Card>
  );
};