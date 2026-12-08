import { formatCartMoney, type PriceChangeItem } from "@/entities/cart";
import { Button } from "@/shared/ui";

export interface PriceChangeConfirmDialogProps {
  priceChanges: PriceChangeItem[] | null;
  isSubmitting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const PriceChangeConfirmDialog = ({
  priceChanges,
  isSubmitting,
  onConfirm,
  onCancel,
}: PriceChangeConfirmDialogProps) => {
  if (!priceChanges) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="price-change-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    >
      <div className="w-full max-w-md p-6 space-y-4 bg-white shadow-xl rounded-2xl">
        <div className="space-y-1">
          <h2
            id="price-change-dialog-title"
            className="text-lg font-semibold text-gray-900"
          >
            Perubahan Harga Produk
          </h2>
          <p className="text-sm text-gray-600">
            Harga beberapa item di keranjang Anda telah diperbarui sejak pertama
            kali ditambahkan:
          </p>
        </div>

        {priceChanges.length > 0 && (
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-1">
            {priceChanges.map((item) => (
              <li
                key={item.cart_item_id}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <span className="font-medium text-gray-900">
                  {item.product_name}
                </span>
                <div className="text-right">
                  <p className="text-gray-400 line-through">
                    {formatCartMoney(item.old_price)}
                  </p>
                  <p className="font-semibold text-gray-900">
                    {formatCartMoney(item.new_price)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="text-xs text-gray-500">
          Apakah Anda tetap ingin melanjutkan checkout menggunakan harga terbaru?
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            Batal & Periksa Keranjang
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
          >
            {isSubmitting ? "Memproses..." : "Setuju & Lanjutkan"}
          </Button>
        </div>
      </div>
    </div>
  );
};