import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom"; // v7: dari "react-router"
import {
  catalogCollectionSchema,
  catalogSortSchema,
  type CatalogCollection,
  type CatalogProductListParams,
  type CatalogSort,
} from "@/entities/catalog";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;

const parsePositiveInt = (raw: string | null, fallback: number): number => {
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : fallback;
};

const parseNonNegativeNumber = (raw: string | null): number | undefined => {
  if (!raw || raw.trim() === "") return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};

export interface CatalogFilterPatch {
  page?: number;
  category?: string;
  search?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  collection?: CatalogCollection;
  inStock?: boolean;
  sort?: CatalogSort;
}

export const useCatalogFilters = (limit: number = DEFAULT_LIMIT) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: Required<
    Pick<CatalogProductListParams, "page" | "limit" | "collection" | "inStock" | "sort">
  > &
    Omit<CatalogProductListParams, "page" | "limit" | "collection" | "inStock" | "sort"> =
    useMemo(() => {
      const collectionParsed = catalogCollectionSchema.safeParse(
        searchParams.get("collection"),
      );
      const sortParsed = catalogSortSchema.safeParse(searchParams.get("sort"));

      const rawCategory = searchParams.get("category")?.trim().toLowerCase();
      const rawSearch = searchParams.get("search")?.trim();
      const rawSize = searchParams.get("size")?.trim().toUpperCase();
      const rawColor = searchParams.get("color")?.trim().toUpperCase();

      return {
        page: parsePositiveInt(searchParams.get("page"), DEFAULT_PAGE),
        limit,
        category: rawCategory || undefined,
        search: rawSearch || undefined,
        size: rawSize || undefined,
        color: rawColor || undefined,
        minPrice: parseNonNegativeNumber(searchParams.get("min_price")),
        maxPrice: parseNonNegativeNumber(searchParams.get("max_price")),
        collection: collectionParsed.success ? collectionParsed.data : "all",
        inStock: searchParams.get("in_stock") === "true",
        sort: sortParsed.success ? sortParsed.data : "newest",
      };
    }, [searchParams, limit]);

  const setFilters = useCallback(
    (patch: CatalogFilterPatch) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);

          const applyString = (key: string, val: string | undefined) => {
            const trimmed = val?.trim();
            if (trimmed) next.set(key, trimmed);
            else next.delete(key);
          };

          if ("category" in patch) {
            applyString("category", patch.category?.toLowerCase());
          }
          if ("search" in patch) {
            applyString("search", patch.search);
          }
          if ("size" in patch) {
            applyString("size", patch.size?.toUpperCase());
          }
          if ("color" in patch) {
            applyString("color", patch.color?.toUpperCase());
          }
          if ("minPrice" in patch) {
            if (patch.minPrice !== undefined && patch.minPrice >= 0) {
              next.set("min_price", String(patch.minPrice));
            } else {
              next.delete("min_price");
            }
          }
          if ("maxPrice" in patch) {
            if (patch.maxPrice !== undefined && patch.maxPrice >= 0) {
              next.set("max_price", String(patch.maxPrice));
            } else {
              next.delete("max_price");
            }
          }
          if ("collection" in patch) {
            if (patch.collection && patch.collection !== "all") {
              next.set("collection", patch.collection);
            } else {
              next.delete("collection");
            }
          }
          if ("inStock" in patch) {
            if (patch.inStock) next.set("in_stock", "true");
            else next.delete("in_stock");
          }
          if ("sort" in patch) {
            if (patch.sort && patch.sort !== "newest") {
              next.set("sort", patch.sort);
            } else {
              next.delete("sort");
            }
          }

          // Setiap perubahan filter/sort selain perpindahan halaman otomatis kembali ke page 1
          if ("page" in patch) {
            if (patch.page && patch.page > 1) {
              next.set("page", String(patch.page));
            } else {
              next.delete("page");
            }
          } else {
            next.delete("page");
          }

          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  const setPage = useCallback(
    (page: number) => {
      setFilters({ page });
    },
    [setFilters],
  );

  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: false });
  }, [setSearchParams]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category) count++;
    if (filters.search) count++;
    if (filters.size) count++;
    if (filters.color) count++;
    if (filters.minPrice !== undefined) count++;
    if (filters.maxPrice !== undefined) count++;
    if (filters.collection !== "all") count++;
    if (filters.inStock) count++;
    return count;
  }, [filters]);

  return {
    filters,
    setFilters,
    setPage,
    resetFilters,
    activeFilterCount,
  };
};