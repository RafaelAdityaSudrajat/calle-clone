import { z } from "zod";
import { apiResponseSchema, http } from "@/shared/api";
import {
  catalogCategoryListResponseSchema,
  catalogProductDetailSchema,
  catalogProductListResponseSchema,
} from "../model/catalog.schema";
import type { CatalogProductListParams } from "../model/catalog.types";

const BASE = "/catalog";

const parse = <T extends z.ZodType>(schema: T, body: unknown): z.output<T> => {
  const parsed = apiResponseSchema(schema).parse(body) as { data: z.output<T> };
  return parsed.data;
};

// Flag boolean hanya dikirim saat true; undefined otomatis dibuang Axios.
const flag = (value?: boolean) => (value ? true : undefined);

export const getCatalogCategories = async (signal?: AbortSignal) => {
  const res = await http.get(`${BASE}/categories`, { signal });
  return parse(catalogCategoryListResponseSchema, res.data).items;
};

export const getCatalogProducts = async (
  params: CatalogProductListParams = {},
  signal?: AbortSignal,
) => {
  const res = await http.get(`${BASE}/products`, {
    signal,
    params: {
      page: params.page,
      limit: params.limit,
      category: params.category?.trim() || undefined,
      search: params.search?.trim() || undefined,
      size: params.size?.trim() || undefined,
      color: params.color?.trim() || undefined,
      min_price: params.minPrice,
      max_price: params.maxPrice,
      collection:
        params.collection && params.collection !== "all"
          ? params.collection
          : undefined,
      in_stock: flag(params.inStock),
      sort: params.sort && params.sort !== "newest" ? params.sort : undefined,
    },
  });
  return parse(catalogProductListResponseSchema, res.data);
};

export const getCatalogProductBySlug = async (
  slug: string,
  signal?: AbortSignal,
) => {
  const res = await http.get(`${BASE}/products/${encodeURIComponent(slug)}`, {
    signal,
  });
  return parse(catalogProductDetailSchema, res.data);
};