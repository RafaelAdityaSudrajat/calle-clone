import {
  CatalogProductCard,
  type CatalogPagination as CatalogPaginationData,
  type CatalogProductCardItem,
} from "@/entities/catalog";
import { cn } from "@/shared/lib/cn";
import { Button, EmptyState, ErrorState, Skeleton } from "@/shared/ui";
import { CatalogPagination } from "./catalog-pagination";

export interface CatalogGridProps {
  items: CatalogProductCardItem[];
  pagination?: CatalogPaginationData;
  isPending: boolean;
  isFetching?: boolean;
  isError: boolean;
  errorMessage?: string;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
  onRetry: () => void;
}

const SKELETON_COUNT = 8;

const CatalogGridSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Memuat daftar produk"
    className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4"
  >
    {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
      <div key={i} className="space-y-3">
        <Skeleton className="aspect-[4/5] w-full rounded-xl" />
        <div className="space-y-1.5">
          <Skeleton className="w-16 h-3" />
          <Skeleton className="w-3/4 h-4" />
          <Skeleton className="w-1/2 h-4" />
        </div>
      </div>
    ))}
  </div>
);

export const CatalogGrid = ({
  items,
  pagination,
  isPending,
  isFetching = false,
  isError,
  errorMessage = "Gagal memuat daftar produk.",
  hasActiveFilters,
  onPageChange,
  onResetFilters,
  onRetry,
}: CatalogGridProps) => {
  if (isPending) {
    return <CatalogGridSkeleton />;
  }

  if (isError) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl">
        <ErrorState message={errorMessage} onRetry={onRetry} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl">
        <EmptyState
          title="Tidak ada produk ditemukan"
          description={
            hasActiveFilters
              ? "Coba ubah kata kunci pencarian atau hapus sebagian filter yang aktif."
              : "Belum ada produk yang tersedia di katalog saat ini."
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" onClick={onResetFilters}>
                Reset semua filter
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div
        className={cn(
          "grid grid-cols-2 gap-x-4 gap-y-8 transition-opacity duration-200 sm:grid-cols-3 lg:grid-cols-4",
          isFetching && "opacity-60",
        )}
      >
        {items.map((item) => (
          <CatalogProductCard
            key={`${item.product_id}-${item.color ?? "default"}`}
            item={item}
          />
        ))}
      </div>

      {pagination && (
        <CatalogPagination
          pagination={pagination}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
};