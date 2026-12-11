import { useState, type ReactNode } from "react";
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
import { toast } from "sonner";
import { Check, Copy, Truck } from "lucide-react";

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
  const [copiedTracking, setCopiedTracking] = useState(false); // BARU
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
  const hasFulfillmentInfo = Boolean(
    order.courier ||
    order.tracking_number ||
    order.processing_at ||
    order.shipped_at ||
    order.delivered_at,
  ); // BARU

  const handleCopyTracking = async (trackingNumber: string) => {
    // BARU
    try {
      await navigator.clipboard.writeText(trackingNumber);
      setCopiedTracking(true);
      toast.success("Nomor resi disalin");
      setTimeout(() => setCopiedTracking(false), 2000);
    } catch {
      toast.error("Gagal menyalin nomor resi");
    }
  };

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
        <div className="space-y-6 lg:col-span-7">
          <OrderItemsSummary order={order} />

          {/* BARU: Kartu Informasi Pengiriman & Nomor Resi */}
          {hasFulfillmentInfo && (
            <Card title="Informasi Pengiriman & Resi">
              <div className="space-y-4 text-xs">
                {(order.courier || order.tracking_number) && (
                  <div className="flex flex-col justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-2.5">
                      <Truck
                        className="mt-0.5 size-4 shrink-0 text-sky-700"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-[11px] text-gray-500">
                          Jasa Pengiriman
                        </p>
                        <p className="text-sm font-semibold text-gray-900">
                          {order.courier ?? "-"}
                        </p>
                      </div>
                    </div>

                    {order.tracking_number && (
                      <div className="flex items-center gap-2">
                        <div>
                          <p className="text-[11px] text-gray-500">Nomor Resi</p>
                          <code className="font-mono text-sm font-bold text-gray-900">
                            {order.tracking_number}
                          </code>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyTracking(order.tracking_number!)
                          }
                          aria-label="Salin nomor resi"
                          className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                          {copiedTracking ? (
                            <>
                              <Check className="size-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="size-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <dl className="pt-3 space-y-2 border-t border-gray-100">
                  {order.processing_at && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-gray-500">Mulai Dikemas</dt>
                      <dd className="font-medium text-gray-900">
                        {formatDate(order.processing_at)}
                      </dd>
                    </div>
                  )}
                  {order.shipped_at && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-gray-500">Diserahkan ke Kurir</dt>
                      <dd className="font-medium text-gray-900">
                        {formatDate(order.shipped_at)}
                      </dd>
                    </div>
                  )}
                  {order.delivered_at && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-gray-500">Diterima Pembeli</dt>
                      <dd className="font-medium text-teal-700">
                        {formatDate(order.delivered_at)}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </Card>
          )}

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

        <aside className="lg:sticky lg:top-6 lg:col-span-5">
          <OrderPaymentPanel order={order} />
        </aside>
      </div>
    </PageShell>
  );
};
