import { z } from "zod";

export const catalogCollectionSchema = z.enum([
  "all",
  "new_arrivals",
  "best_sellers",
]);
export type CatalogCollection = z.infer<typeof catalogCollectionSchema>;

export const catalogSortSchema = z.enum([
  "newest",
  "best_selling",
  "price_asc",
  "price_desc",
]);
export type CatalogSort = z.infer<typeof catalogSortSchema>;

export const catalogCategoryRefSchema = z.object({
  name: z.string(),
  slug: z.string(),
});
export type CatalogCategoryRef = z.infer<typeof catalogCategoryRefSchema>;

export const catalogPaginationSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  total_pages: z.number().int(),
});
export type CatalogPagination = z.infer<typeof catalogPaginationSchema>;

// ── Categories (GET /catalog/categories) ─────────────────────────
export const catalogCategoryItemSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
  product_count: z.number().int(),
});
export type CatalogCategoryItem = z.infer<typeof catalogCategoryItemSchema>;

export const catalogCategoryListResponseSchema = z.object({
  items: z.array(catalogCategoryItemSchema),
});
export type CatalogCategoryListResponse = z.infer<
  typeof catalogCategoryListResponseSchema
>;

// ── PLP Product Card (GET /catalog/products) ─────────────────────
export const catalogProductCardSchema = z.object({
  product_id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  color: z.string().nullable(),
  category: catalogCategoryRefSchema,
  thumbnail_url: z.string(),
  price_min: z.number(),
  price_max: z.number(),
  available_sizes: z.array(z.string()),
  is_sold_out: z.boolean(),
  is_new_arrival: z.boolean(),
  total_sold: z.number().int(),
});
export type CatalogProductCardItem = z.infer<typeof catalogProductCardSchema>;

export const catalogProductListResponseSchema = z.object({
  items: z.array(catalogProductCardSchema),
  pagination: catalogPaginationSchema,
});
export type CatalogProductListResponse = z.infer<
  typeof catalogProductListResponseSchema
>;

// ── PDP Detail (GET /catalog/products/:slug) ─────────────────────
export const catalogColorOptionSchema = z.object({
  color: z.string().nullable(),
  thumbnail_url: z.string(),
  is_sold_out: z.boolean(),
});
export type CatalogColorOption = z.infer<typeof catalogColorOptionSchema>;

export const catalogImageSchema = z.object({
  id: z.uuid(),
  color: z.string().nullable(),
  url: z.string(),
  is_primary: z.boolean(),
  sort_order: z.number().int(),
});
export type CatalogImage = z.infer<typeof catalogImageSchema>;

export const catalogVariantSchema = z.object({
  id: z.uuid(),
  sku: z.string(),
  color: z.string().nullable(),
  size: z.string().nullable(),
  price: z.number(),
  is_in_stock: z.boolean(),
  low_stock_remaining: z.number().int().nullable(),
});
export type CatalogVariant = z.infer<typeof catalogVariantSchema>;

export const catalogProductDetailSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  category: catalogCategoryRefSchema,
  is_new_arrival: z.boolean(),
  colors: z.array(catalogColorOptionSchema),
  images: z.array(catalogImageSchema),
  variants: z.array(catalogVariantSchema),
});
export type CatalogProductDetail = z.infer<typeof catalogProductDetailSchema>;