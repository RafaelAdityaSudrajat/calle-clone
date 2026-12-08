import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom"; // v7: dari "react-router"
import {
  formatCartMoney,
  useCart,
  type CheckoutResult,
} from "@/entities/cart";
import { CheckoutForm } from "@/features/cart/checkout";
import { getErrorMessage, isApiError } from "@/shared/api";
import { formatDate } from "@/shared/lib/format-date";
import { Card, EmptyState, ErrorState, Skeleton } from "@/shared/ui";
import { CheckoutOrderSummary } from "@/widgets/checkout-order-summary";
const PageShell = ({ children }: { children: ReactNode }) => (
  <main className="max-w-6xl px-4 py-8 mx-auto space-y-6 sm:px-6 lg:px-8">
    {children}
  </main>
);

const CheckoutSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Memuat halaman checkout"
    className="space-y-6"
  >
    <Skeleton className="h-8 w-44" />
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <Skeleton className="w-full h-96 rounded-xl" />
      </div>
      <div className="lg:col-span-5">
        <Skeleton className="w-full h-72 rounded-xl" />
      </div>
    </div>
  </div>
);

const CheckoutSuccessView = ({ order }: { order: CheckoutResult }) => (
  <div className="max-w-2xl mx-auto space-y-6">
    <Card>
      <div className="space-y-5">
        <div className="space-y-1.5 border-b border-gray-200 pb-4">
          <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            Pesanan Berhasil Dibuat
          </span>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
            Terima kasih atas pesanan Anda
          </h1>
          <p className="text-xs text-gray-500">
            ID Pesanan:{" "}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-gray-800">
              {order.order_id}
            </code>{" "}
            · Dibuat pada {formatDate(order.created_at)}
          </p>
        </div>

        {/* Status Order & Pembayaran */}
        <dl className="grid grid-cols-2 gap-4 p-4 text-xs rounded-xl bg-gray-50 sm:grid-cols-3">
          <div>
            <dt className="text-gray-500">Status Pesanan</dt>
            <dd className="mt-0.5 font-semibold text-gray-900">
              {order.status}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Status Pembayaran</dt>
            <dd className="mt-0.5 font-semibold text-amber-700">
              {order.payment_status}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-gray-500">Total Tagihan</dt>
            <dd className="mt-0.5 text-sm font-semibold text-gray-900">
              {formatCartMoney(order.total_amount)}
            </dd>
          </div>
        </dl>

        {/* Snapshot Item Order */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-gray-900">
            Rincian Produk ({order.items.length} item)
          </h2>
          <ul className="px-4 border border-gray-200 divide-y divide-gray-100 rounded-xl">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {item.product_name}
                  </p>
                  <p className="text-gray-500">
                    SKU: {item.variant_sku} · {item.quantity} ×{" "}
                    {formatCartMoney(item.unit_price)}
                  </p>
                </div>
                <p className="font-semibold text-gray-900 shrink-0">
                  {formatCartMoney(item.subtotal)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          {/* BARU: Tombol sekunder kembali ke katalog */}
          <Link
            to="/products"
            className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Kembali ke Katalog
          </Link>

          {/* BARU: CTA utama menuju halaman detail & pembayaran pesanan */}
          <Link
            to={`/orders/${order.order_id}`}
            className="rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Lihat Detail Pembayaran
          </Link>
        </div>
      </div>
    </Card>
  </div>
);

export const CheckoutPage = () => {
  const [completedOrder, setCompletedOrder] = useState<CheckoutResult | null>(
    null,
  );
  const { data: cart, isPending, isError, error, refetch } = useCart({
    enabled: completedOrder === null,
  });

  const hasUnavailableItems = useMemo(
    () => Boolean(cart?.items.some((item) => !item.is_available)),
    [cart?.items],
  );

  // Tampilkan konfirmasi order terlebih dahulu karena keranjang otomatis dikosongkan setelah checkout
  if (completedOrder) {
    return (
      <PageShell>
        <CheckoutSuccessView order={completedOrder} />
      </PageShell>
    );
  }

  if (isPending) {
    return (
      <PageShell>
        <CheckoutSkeleton />
      </PageShell>
    );
  }

  if (isError || !cart) {
    const isUnauthenticated = isApiError(error) && error.status === 401;

    return (
      <PageShell>
        <div className="bg-white border border-gray-200 rounded-xl">
          {isUnauthenticated ? (
            <EmptyState
              title="Silakan login untuk melanjutkan checkout"
              description="Masuk ke akun Anda untuk menyelesaikan pesanan."
              action={
                <Link
                  to="/login"
                  state={{ from: "/checkout" }}
                  className="inline-flex px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
                >
                  Login Sekarang
                </Link>
              }
            />
          ) : (
            <ErrorState
              message={getErrorMessage(error)}
              onRetry={() => void refetch()}
            />
          )}
        </div>
      </PageShell>
    );
  }

  if (cart.items.length === 0) {
    return (
      <PageShell>
        <div className="bg-white border border-gray-200 rounded-xl">
          <EmptyState
            title="Keranjang Anda kosong"
            description="Tambahkan produk ke keranjang terlebih dahulu sebelum melakukan checkout."
            action={
              <Link
                to="/products"
                className="inline-flex px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
              >
                Jelajahi Katalog
              </Link>
            }
          />
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <nav aria-label="Breadcrumb">
        <Link
          to="/cart"
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          ← Kembali ke Keranjang
        </Link>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold text-gray-900">Checkout</h1>
        <p className="mt-1 text-sm text-gray-500">
          Lengkapi alamat pengiriman untuk membuat pesanan Anda.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Kolom Kiri: Form Alamat Pengiriman */}
        <section
          aria-label="Form alamat pengiriman"
          className="lg:col-span-7"
        >
          <Card
            title="Alamat Pengiriman"
            description="Pastikan nomor telepon aktif dan kode pos terdiri dari 5 digit angka."
          >
            <CheckoutForm
              disabled={hasUnavailableItems}
              onSuccess={setCompletedOrder}
            />
          </Card>
        </section>

        {/* Kolom Kanan: Ringkasan Pesanan */}
        <aside className="lg:sticky lg:top-6 lg:col-span-5">
          <CheckoutOrderSummary cart={cart} cartHref="/cart" />
        </aside>
      </div>
    </PageShell>
  );
};