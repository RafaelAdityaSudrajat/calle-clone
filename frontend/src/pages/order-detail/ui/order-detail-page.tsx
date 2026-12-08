import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom"; // v7: dari "react-router"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  useOrderDetail,
} from "@/entities/order";
import { getErrorMessage, isApiError } from "@/shared/api";
import { formatDate } from "@/shared/lib/format-date";
import { Card, EmptyState, ErrorState, Skeleton } from "@/shared/ui";
import { OrderItemsSummary } from "@/widgets/order-items-summary";
import { OrderPaymentPanel } from "@/widgets/order-payment-panel";

const PageShell = ({ children }: { children: ReactNode }) => (
  <main className="max-w-6xl px-4 py-8 mx-auto space-y-6 sm:px-6 lg:px-8">
    {children}
  </main>
);

const OrderDetailSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Memuat detail pesanan"
    className="space-y-6"
  >
    <Skeleton className="w-64 h-8" />
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <Skeleton className="w-full h-72 rounded-xl" />
        <Skeleton className="w-full h-44 rounded-xl" />
      </div>
      <div className="lg:col-span-5">
        <Skeleton className="w-full h-80 rounded-xl" />
      </div>
    </div>
  </div>
);

export const OrderDetailPage = () => {
  const { orderId = "" } = useParams<{ orderId: string }>();
  const {
    data: order,
    isPending,
    isError,
    error,
    refetch,
  } = useOrderDetail(orderId);

  if (isPending) {
    return (
      <PageShell>
        <OrderDetailSkeleton />
      </PageShell>
    );
  }

  if (isError || !order) {
    const isUnauthenticated = isApiError(error) && error.status === 401;
    const isNotFound =
      isApiError(error) && (error.status === 404 || error.status === 400);

    return (
      <PageShell>
        <div className="bg-white border border-gray-200 rounded-xl">
          {isUnauthenticated ? (
            <EmptyState
              title="Silakan login untuk melihat detail pesanan"
              description="Masuk ke akun Anda untuk melanjutkan pembayaran atau memeriksa status pesanan."
              action={
                <Link
                  to="/account"
                  state={{ from: `/orders/${orderId}` }}
                  className="inline-flex px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
                >
                  Login Sekarang
                </Link>
              }
            />
          ) : isNotFound ? (
            <EmptyState
              title="Pesanan tidak ditemukan"
              description="Pesanan tidak tersedia atau bukan milik akun Anda."
              action={
                <Link
                  to="/orders"
                  className="text-sm font-medium text-gray-900 underline"
                >
                  Kembali ke Daftar Pesanan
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

  const shortOrderId = order.id.slice(0, 8).toUpperCase();
  const { shipping_address: address } = order;

  return (
    <PageShell>
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-gray-500"
      >
        <Link to="/orders" className="hover:text-gray-900">
          ← Pesanan Saya
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-mono font-semibold text-gray-900">
          #{shortOrderId}
        </span>
      </nav>

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold text-gray-900">
            Pesanan #{shortOrderId}
          </h1>
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.payment_status} />
        </div>

        <p className="text-xs text-gray-500">
          ID Lengkap:{" "}
          <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-gray-700">
            {order.id}
          </code>{" "}
          · Dibuat pada {formatDate(order.created_at)}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Kolom Kiri: Snapshot Produk & Alamat Pengiriman */}
        <div className="space-y-6 lg:col-span-7">
          <OrderItemsSummary order={order} />

          <Card title="Alamat Pengiriman">
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="sr-only">Penerima</dt>
                <dd className="font-semibold text-gray-900">
                  {address.recipient_name}
                </dd>
              </div>
              <div>
                <dt className="sr-only">Nomor Telepon</dt>
                <dd className="text-xs text-gray-600">{address.phone}</dd>
              </div>
              <div className="pt-1 text-xs leading-relaxed text-gray-700">
                <dt className="sr-only">Alamat Lengkap</dt>
                <dd>{address.address_line}</dd>
                <dd>
                  {address.city}, {address.postal_code}
                </dd>
              </div>
            </dl>
          </Card>
        </div>

        {/* Kolom Kanan: Panel Pembayaran & Pembatalan */}
        <aside className="lg:sticky lg:top-6 lg:col-span-5">
          <OrderPaymentPanel order={order} />
        </aside>
      </div>
    </PageShell>
  );
};