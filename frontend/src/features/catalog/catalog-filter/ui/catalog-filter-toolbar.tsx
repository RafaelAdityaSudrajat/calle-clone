import {  useId, useState, type FormEvent } from "react";
import {
  useCatalogCategories,
  type CatalogCollection,
  type CatalogProductListParams,
  type CatalogSort,
} from "@/entities/catalog";
import { cn } from "@/shared/lib/cn";
import type { CatalogFilterPatch } from "../model/use-catalog-filters";

const COLLECTION_OPTIONS: Array<{ value: CatalogCollection; label: string }> = [
  { value: "all", label: "Semua Produk" },
  { value: "new_arrivals", label: "New Arrivals" },
  { value: "best_sellers", label: "Best Sellers" },
];

const SORT_OPTIONS: Array<{ value: CatalogSort; label: string }> = [
  { value: "newest", label: "Terbaru" },
  { value: "best_selling", label: "Terlaris" },
  { value: "price_asc", label: "Harga: Terendah" },
  { value: "price_desc", label: "Harga: Tertinggi" },
];

const COMMON_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export interface CatalogFilterToolbarProps {
  filters: CatalogProductListParams;
  activeFilterCount: number;
  onChangeFilters: (patch: CatalogFilterPatch) => void;
  onResetFilters: () => void;
}

export const CatalogFilterToolbar = ({
  filters,
  activeFilterCount,
  onChangeFilters,
  onResetFilters,
}: CatalogFilterToolbarProps) => {
  const { data: categories = [] } = useCatalogCategories();

  const [searchInput, setSearchInput] = useState(filters.search ?? "");
  const [minPriceInput, setMinPriceInput] = useState(
    filters.minPrice !== undefined ? String(filters.minPrice) : "",
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    filters.maxPrice !== undefined ? String(filters.maxPrice) : "",
  );
  const [priceError, setPriceError] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const searchId = useId();
  const sortId = useId();
  const colorId = useId();
  const minPriceId = useId();
  const maxPriceId = useId();

const [prevSearch, setPrevSearch] = useState(filters.search);
const [prevPrice, setPrevPrice] = useState({
  min: filters.minPrice,
  max: filters.maxPrice,
});

// ✅ Adjust state saat render, bukan di effect
if (filters.search !== prevSearch) {
  setPrevSearch(filters.search);
  setSearchInput(filters.search ?? "");
}

if (
  filters.minPrice !== prevPrice.min ||
  filters.maxPrice !== prevPrice.max
) {
  setPrevPrice({ min: filters.minPrice, max: filters.maxPrice });
  setMinPriceInput(
    filters.minPrice !== undefined ? String(filters.minPrice) : "",
  );
  setMaxPriceInput(
    filters.maxPrice !== undefined ? String(filters.maxPrice) : "",
  );
  setPriceError(null);
}

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    onChangeFilters({ search: searchInput.trim() || undefined });
  };

  const handleApplyPrice = (e: FormEvent) => {
    e.preventDefault();
    const min = minPriceInput.trim() === "" ? undefined : Number(minPriceInput);
    const max = maxPriceInput.trim() === "" ? undefined : Number(maxPriceInput);

    if ((min !== undefined && (Number.isNaN(min) || min < 0)) ||
        (max !== undefined && (Number.isNaN(max) || max < 0))) {
      setPriceError("Harga harus berupa angka positif");
      return;
    }

    if (min !== undefined && max !== undefined && min > max) {
      setPriceError("Harga minimum tidak boleh lebih besar dari maksimum");
      return;
    }

    setPriceError(null);
    onChangeFilters({ minPrice: min, maxPrice: max });
  };

  return (
    <section aria-label="Filter dan urutan katalog" className="space-y-4">
      {/* Baris 1: Collection Tabs + Sort + Toggle Filter Lanjutan */}
      <div className="flex flex-col gap-3 pb-4 border-b border-gray-200 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Koleksi" className="flex flex-wrap gap-1.5">
          {COLLECTION_OPTIONS.map((item) => {
            const active = (filters.collection ?? "all") === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilters({ collection: item.value })}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-expanded={isDrawerOpen}
            onClick={() => setIsDrawerOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
          >
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-gray-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-1.5">
            <label htmlFor={sortId} className="text-xs text-gray-500">
              Urutkan:
            </label>
            <select
              id={sortId}
              value={filters.sort ?? "newest"}
              onChange={(e) =>
                onChangeFilters({ sort: e.target.value as CatalogSort })
              }
              className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-800 focus:border-gray-900 focus:outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Baris 2: Pills Kategori Dinamis (BR-CAT-03) */}
      {categories.length > 0 && (
        <nav aria-label="Kategori produk" className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onChangeFilters({ category: undefined })}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              !filters.category
                ? "border-gray-900 bg-gray-900 text-white"
                : "border-gray-200 bg-white text-gray-700 hover:border-gray-300",
            )}
          >
            Semua Kategori
          </button>
          {categories.map((cat) => {
            const active = filters.category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  onChangeFilters({ category: active ? undefined : cat.slug })
                }
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-gray-900 bg-gray-900 text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300",
                )}
              >
                {cat.name}{" "}
                <span className={active ? "text-gray-300" : "text-gray-400"}>
                  ({cat.product_count})
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Baris 3: Search Bar & Toggle Stok Tersedia */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 max-w-md gap-2">
          <label htmlFor={searchId} className="sr-only">
            Cari produk atau warna
          </label>
          <input
            id={searchId}
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama produk atau warna..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-gray-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-gray-800"
          >
            Cari
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(filters.inStock)}
              onChange={(e) => onChangeFilters({ inStock: e.target.checked })}
              className="text-gray-900 border-gray-300 rounded size-4 focus:ring-gray-900"
            />
            <span>Hanya yang tersedia (Ready Stock)</span>
          </label>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Reset semua ({activeFilterCount})
            </button>
          )}
        </div>
      </div>

      {/* Panel Filter Lanjutan (Ukuran, Warna, Rentang Harga) */}
      {isDrawerOpen && (
        <div className="grid gap-4 p-4 border border-gray-200 rounded-xl bg-gray-50/70 sm:grid-cols-3">
          {/* Filter Ukuran */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-800">Ukuran</p>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_SIZES.map((sz) => {
                const active = filters.size === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() =>
                      onChangeFilters({ size: active ? undefined : sz })
                    }
                    className={cn(
                      "min-w-9 rounded-md border px-2.5 py-1 text-xs font-medium",
                      active
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:border-gray-400",
                    )}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Warna */}
          <div className="space-y-2">
            <label
              htmlFor={colorId}
              className="block text-xs font-semibold text-gray-800"
            >
              Warna
            </label>
            <div className="flex gap-2">
              <input
                id={colorId}
                type="text"
                value={filters.color ?? ""}
                onChange={(e) =>
                  onChangeFilters({ color: e.target.value || undefined })
                }
                placeholder="Contoh: BLACK, NAVY"
                className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs uppercase text-gray-900 placeholder:normal-case placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
              />
              {filters.color && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ color: undefined })}
                  className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-gray-600 hover:bg-gray-100"
                >
                  Hapus
                </button>
              )}
            </div>
          </div>

          {/* Filter Rentang Harga */}
          <form onSubmit={handleApplyPrice} className="space-y-2">
            <p className="text-xs font-semibold text-gray-800">
              Rentang Harga (Rp)
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor={minPriceId} className="sr-only">
                Harga minimum
              </label>
              <input
                id={minPriceId}
                type="number"
                min={0}
                step={1000}
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                placeholder="Min"
                className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
              />
              <span className="text-xs text-gray-400">–</span>
              <label htmlFor={maxPriceId} className="sr-only">
                Harga maksimum
              </label>
              <input
                id={maxPriceId}
                type="number"
                min={0}
                step={1000}
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                placeholder="Max"
                className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-gray-900 focus:border-gray-900 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-100"
              >
                Terapkan
              </button>
            </div>
            {priceError && (
              <p role="alert" className="text-xs text-red-600">
                {priceError}
              </p>
            )}
          </form>
        </div>
      )}
    </section>
  );
};