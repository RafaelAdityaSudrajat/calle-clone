import { useMemo } from "react";
import { useNavigate } from "react-router-dom"; // v7: dari "react-router"
import { formatCartMoney, type Cart } from "@/entities/cart";
import { Button, Card } from "@/shared/ui";

export interface CartSummaryProps {
  cart: Cart;
  checkoutHref?: string;
  onProceedCheckout?: () => void;
}

export const CartSummary = ({
  cart,
  checkoutHref = "/checkout",
  onProceedCheckout,
}: CartSummaryProps) => {
  const navigate = useNavigate();

  const { availableItems, unavailableItems, hasPriceChanges } = useMemo(() => {
    const available = cart.items.filter((item) => item.is_available);
    const unavailable = cart.items.filter((item) => !item.is_available);
    const priceChanged = available.some((item) => item.price_changed);

    return {
      availableItems: available,
      unavailableItems: unavailable,
      hasPriceChanges: priceChanged,
    };
  }, [cart.items]);

  const hasUnavailableItems = unavailableItems.length > 0;
  const canCheckout = availableItems.length > 0 && !hasUnavailableItems;

  const handleCheckoutClick = () => {
    if (!canCheckout) return;
    if (onProceedCheckout) {
      onProceedCheckout();
      return;
    }
    navigate(checkoutHref);
  };

  return (
    <Card title="Ringkasan Belanja">
      <div className="space-y-4">
        {/* Rincian Jumlah & Total */}
        <dl className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between text-gray-600">
            <dt>Total item tersedia</dt>
            <dd className="font-medium text-gray-900">
              {cart.total_quantity} pcs
            </dd>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-200">
            <dt className="text-base font-semibold text-gray-900">
              Total Harga
            </dt>
            <dd className="text-lg font-semibold text-gray-900">
              {formatCartMoney(cart.total_amount)}
            </dd>
          </div>
        </dl>

        {/* Peringatan: Backend menolak checkout jika ada 1 saja item bermasalah */}
        {hasUnavailableItems && (
          <div
            role="alert"
            className="p-3 text-xs border rounded-lg border-amber-200 bg-amber-50 text-amber-900"
          >
            <p className="font-semibold">
              {unavailableItems.length} item perlu diperiksa sebelum checkout
            </p>
            <p className="mt-1 text-amber-800">
              Hapus item yang tidak tersedia atau sesuaikan jumlah item yang
              melebihi stok untuk melanjutkan pesanan.
            </p>
          </div>
        )}

        {/* Info Perubahan Harga */}
        {!hasUnavailableItems && hasPriceChanges && (
          <div
            role="status"
            className="p-3 text-xs text-blue-900 border border-blue-200 rounded-lg bg-blue-50/70"
          >
            Beberapa produk mengalami pembaruan harga. Total di atas sudah
            menggunakan harga terkini.
          </div>
        )}

        <Button
          type="button"
          disabled={!canCheckout}
          onClick={handleCheckoutClick}
          className="w-full py-3 text-sm font-semibold rounded-xl"
        >
          Lanjut ke Checkout
        </Button>
      </div>
    </Card>
  );
};