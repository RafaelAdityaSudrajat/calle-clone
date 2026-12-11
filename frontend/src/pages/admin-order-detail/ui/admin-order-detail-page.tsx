import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom"; // v7: dari "react-router"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  useAdminOrderDetail,
} from "@/entities/order";
import { getErrorMessage, isApiError } from "@/shared/api";
import { formatDate } from "@/shared/lib/format-date";
import { Card, EmptyState, ErrorState, Skeleton } from "@/shared/ui";
import { AdminOrderFulfillmentPanel } from "@/widgets/admin-order-fulfillment-panel";
import { OrderItemsSummary } from "@/widgets/order-items-summary";

const PageShell = ({ children }: { children: ReactNode }) => (
  <main className="max-w-6xl px-4 py-8 mx-auto space-y-6 sm:px-6 lg:px-8">
    {children}
  </main>
);

const DetailSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Memuat detail pesanan admin"
    className="space-y-6"
  >
    <Skeleton className="w-64 h-8" />
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <Skeleton className="w-full h-72 rounded-xl" />
        <Skeleton className="w-full h-48 rounded-xl" />
      </div>
      <div className="lg:col-span-5">
        <Skeleton className="w-full h-96 rounded-xl" />
      </div>
    </div>
  </div>
);

export const AdminOrderDetailPage = () => {
  const { orderId = "" } = useParams<{ orderId: string }>();
  const {
    data: order,
    isPending,
    isError,
    error,
    refetch,
  } = useAdminOrderDetail(orderId);

  if (isPending) {
    return (
      <PageShell>
        <DetailSkeleton />
      </PageShell>
    );
  }

  if (isError || !order) {
    const isNotFound =
      isApiError(error) && (error.status === 404 || error.status === 400);

    return (
      <PageShell>
        <div className="bg-white border border-gray-200 rounded-xl">
          {isNotFound ? (
            <EmptyState
              title="Pesanan tidak ditemukan"
              description="ID pesanan tidak terdaftar di sistem."
              action={
                <Link
                  to="/admin/orders"
                  className="text-sm font-medium text-gray-900 underline"
                >
                  Kembali ke Manajemen Pesanan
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
        <Link to="/admin/orders" className="hover:text-gray-900">
          ← Manajemen Pesanan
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
        {/* Kolom Kiri: Snapshot Produk, Info Pembeli & Alamat Pengiriman Lengkap (Unmasked) */}
        <div className="space-y-6 lg:col-span-7">
          <OrderItemsSummary order={order} />

          <Card title="Informasi Pembeli & Alamat Pengiriman">
            <dl className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
                <dt className="text-gray-500">Akun Pembeli</dt>
                <dd className="font-semibold text-gray-900">
                  {order.customer.email}
                </dd>
              </div>

              <div className="space-y-1">
                <dt className="text-gray-500">Alamat Pengiriman (Snapshot)</dt>
                <dd className="text-sm font-semibold text-gray-900">
                  {address.recipient_name}
                </dd>
                <dd className="font-mono text-gray-700">{address.phone}</dd>
                <dd className="pt-1 leading-relaxed text-gray-700">
                  {address.address_line}, {address.city}, {address.postal_code}
                </dd>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-[11px] text-gray-500">
                <dt>Idempotency Key</dt>
                <dd>
                  <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-gray-700">
                    {order.idempotency_key}
                  </code>
                </dd>
              </div>
            </dl>
          </Card>
        </div>

        {/* Kolom Kanan: Kontrol Status Fulfillment, Riwayat Payment 1:N, & Audit Log */}
        <aside className="lg:sticky lg:top-6 lg:col-span-5">
          <AdminOrderFulfillmentPanel order={order} />
        </aside>
      </div>
    </PageShell>
  );
};