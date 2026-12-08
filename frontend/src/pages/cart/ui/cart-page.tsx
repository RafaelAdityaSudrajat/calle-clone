import type { ReactNode } from "react";
import { Link } from "react-router-dom"; // v7: dari "react-router"
import { CartItemCard, useCart } from "@/entities/cart";
import { RemoveCartItemButton } from "@/features/cart/remove-cart-item";
import { CartItemQuantityControl } from "@/features/cart/update-cart-item";
import { getErrorMessage, isApiError } from "@/shared/api";
import { EmptyState, ErrorState, Skeleton } from "@/shared/ui";
import { CartSummary } from "@/widgets/cart-summary";
const PageShell = ({ children }: { children: ReactNode }) => (
  <main className="max-w-6xl px-4 py-8 mx-auto space-y-6 sm:px-6 lg:px-8">
    {children}
  </main>
);

const CartSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Memuat keranjang belanja"
    className="space-y-6"
  >
    <Skeleton className="w-48 h-8" />
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <Skeleton className="w-full h-32 rounded-xl" />
        <Skeleton className="w-full h-32 rounded-xl" />
      </div>
      <div className="lg:col-span-4">
        <Skeleton className="w-full h-56 rounded-xl" />
      </div>
    </div>
  </div>
);

export const CartPage = () => {
  const { data: cart, isPending, isError, error, refetch } = useCart();

  if (isPending) {
    return (
      <PageShell>
        <CartSkeleton />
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
              title="Silakan login untuk melihat keranjang"
              description="Masuk ke akun Anda untuk mengelola item belanja dan melanjutkan checkout."
              action={
                <Link
                  to="/login"
                  state={{ from: "/cart" }}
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
        <header>
          <h1 className="text-2xl font-semibold text-gray-900">
            Keranjang Belanja
          </h1>
        </header>

        <div className="bg-white border border-gray-200 rounded-xl">
          <EmptyState
            title="Keranjang belanja Anda masih kosong"
            description="Jelajahi katalog kami dan tambahkan produk favorit Anda ke keranjang."
            action={
              <Link
                to="/products"
                className="inline-flex px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
              >
                Mulai Belanja
              </Link>
            }
          />
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Keranjang Belanja
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {cart.items.length} jenis produk ({cart.total_quantity} item siap
            checkout)
          </p>
        </div>

        <Link
          to="/products"
          className="text-sm font-medium text-gray-700 hover:text-gray-900 hover:underline"
        >
          ← Lanjut Belanja
        </Link>
      </header>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Daftar Item Keranjang */}
        <section
          aria-label="Daftar item di keranjang"
          className="space-y-4 lg:col-span-8"
        >
          {cart.items.map((item) => (
            <CartItemCard
              key={item.id}
              item={item}
              actions={
                <>
                  <CartItemQuantityControl item={item} />
                  <RemoveCartItemButton
                    cartItemId={item.id}
                    productName={item.product_name}
                  />
                </>
              }
            />
          ))}
        </section>

        {/* Ringkasan Belanja & Tombol Checkout */}
        <aside className="lg:sticky lg:top-6 lg:col-span-4">
          <CartSummary cart={cart} checkoutHref="/checkout" />
        </aside>
      </div>
    </PageShell>
  );
};