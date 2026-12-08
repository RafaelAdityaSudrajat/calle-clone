import type { CatalogCollection, CatalogSort } from "./catalog.schema";

export interface CatalogProductListParams {
  page?: number;
  limit?: number;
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