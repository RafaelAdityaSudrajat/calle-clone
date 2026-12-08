import { useCatalogProducts } from "@/entities/catalog";
import {
  CatalogFilterToolbar,
  useCatalogFilters,
} from "@/features/catalog/catalog-filter";
import { getErrorMessage } from "@/shared/api";
import { CatalogGrid } from "@/widgets/catalog-grid";

const COLLECTION_TITLES: Record<string, string> = {
  all: "Semua Koleksi",
  new_arrivals: "New Arrivals",
  best_sellers: "Best Sellers",
};

export const CatalogPage = () => {
  const { filters, setFilters, setPage, resetFilters, activeFilterCount } =
    useCatalogFilters(12);

  const {
    data,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useCatalogProducts(filters);

  const pageTitle = COLLECTION_TITLES[filters.collection] ?? "Katalog Produk";
  const totalItems = data?.pagination.total;

  return (
    <main className="px-4 py-8 mx-auto space-y-6 max-w-7xl sm:px-6 lg:px-8">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Temukan koleksi terbaru berdasarkan warna, ukuran, dan kategori.
          </p>
        </div>

        {!isPending && !isError && totalItems !== undefined && (
          <p className="text-xs font-medium text-gray-500">
            {totalItems} item tersedia
          </p>
        )}
      </header>

      <CatalogFilterToolbar
        filters={filters}
        activeFilterCount={activeFilterCount}
        onChangeFilters={setFilters}
        onResetFilters={resetFilters}
      />

      <CatalogGrid
        items={data?.items ?? []}
        pagination={data?.pagination}
        isPending={isPending}
        isFetching={isFetching}
        isError={isError}
        errorMessage={isError ? getErrorMessage(error) : undefined}
        hasActiveFilters={activeFilterCount > 0}
        onPageChange={setPage}
        onResetFilters={resetFilters}
        onRetry={() => void refetch()}
      />
    </main>
  );
};