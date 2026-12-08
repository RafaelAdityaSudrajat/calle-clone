// ─── Konstanta Domain Public Catalog ─────────────────────────────

export const NEW_ARRIVAL_WINDOW_DAYS = 30; // BR-CAT-10
export const PUBLIC_LOW_STOCK_THRESHOLD = 5; // BR-CAT-09

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function isNewArrival(
  publishedAt: Date | null,
  now: Date = new Date(),
): boolean {
  if (!publishedAt) return false;
  const elapsedMs = now.getTime() - publishedAt.getTime();
  return elapsedMs >= 0 && elapsedMs <= NEW_ARRIVAL_WINDOW_DAYS * MS_PER_DAY;
}

// ─── Shared Shapes ───────────────────────────────────────────────

export interface CatalogCategoryRef {
  name: string;
  slug: string;
}

export interface CatalogPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

// ─── GET /api/v1/catalog/categories (BR-CAT-03) ──────────────────

export interface CatalogCategoryItem {
  id: string;
  name: string;
  slug: string;
  product_count: number;
}

export interface ListCatalogCategoriesResponse {
  items: CatalogCategoryItem[];
}

export interface CatalogCategoryRow {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}

export function toCatalogCategoryItem(
  row: CatalogCategoryRow,
): CatalogCategoryItem {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    product_count: Number(row.productCount),
  };
}

// ─── GET /api/v1/catalog/products (PLP — BR-CAT-01 s/d BR-CAT-14) ─

export interface CatalogProductCardItem {
  product_id: string;
  slug: string;
  name: string;
  color: string | null;
  category: CatalogCategoryRef;
  thumbnail_url: string;
  price_min: number;
  price_max: number;
  available_sizes: string[];
  is_sold_out: boolean;
  is_new_arrival: boolean;
  total_sold: number;
}

export interface ListCatalogProductsResponse {
  items: CatalogProductCardItem[];
  pagination: CatalogPagination;
}

export interface CatalogProductCardRow {
  productId: string;
  slug: string;
  name: string;
  color: string | null;
  categoryName: string;
  categorySlug: string;
  thumbnailUrl: string;
  priceMin: { toString(): string } | number;
  priceMax: { toString(): string } | number;
  availableSizes: string[];
  totalStock: number;
  publishedAt: Date | null;
  totalSold: number;
}

export function toCatalogProductCardItem(
  row: CatalogProductCardRow,
  now: Date = new Date(),
): CatalogProductCardItem {
  return {
    product_id: row.productId,
    slug: row.slug,
    name: row.name,
    color: row.color,
    category: {
      name: row.categoryName,
      slug: row.categorySlug,
    },
    thumbnail_url: row.thumbnailUrl,
    price_min: Number(row.priceMin.toString()),
    price_max: Number(row.priceMax.toString()),
    available_sizes: row.availableSizes,
    is_sold_out: Number(row.totalStock) <= 0,
    is_new_arrival: isNewArrival(row.publishedAt, now),
    total_sold: Number(row.totalSold),
  };
}

// ─── GET /api/v1/catalog/products/:slug (PDP — BR-CAT-09, 15, 16) ─

export interface CatalogColorOption {
  color: string | null;
  thumbnail_url: string;
  is_sold_out: boolean;
}

export interface CatalogImageItem {
  id: string;
  color: string | null;
  url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface CatalogVariantDetail {
  id: string;
  sku: string;
  color: string | null;
  size: string | null;
  price: number;
  is_in_stock: boolean;
  low_stock_remaining: number | null;
}

export interface CatalogProductDetailResponse {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: CatalogCategoryRef;
  is_new_arrival: boolean;
  colors: CatalogColorOption[];
  images: CatalogImageItem[];
  variants: CatalogVariantDetail[];
}

export interface CatalogImageRow {
  id: string;
  color: string | null;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface CatalogVariantRow {
  id: string;
  sku: string;
  color: string | null;
  size: string | null;
  price: { toString(): string } | number;
  stock: number;
}

export interface CatalogProductDetailRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  publishedAt: Date | null;
  category: CatalogCategoryRef;
  colors: CatalogColorOption[];
  images: CatalogImageRow[];
  variants: CatalogVariantRow[];
}

export function toCatalogImageItem(row: CatalogImageRow): CatalogImageItem {
  return {
    id: row.id,
    color: row.color,
    url: row.url,
    is_primary: row.isPrimary,
    sort_order: row.sortOrder,
  };
}

export function toCatalogVariantDetail(
  row: CatalogVariantRow,
): CatalogVariantDetail {
  const isInStock = row.stock > 0;
  const lowStockRemaining =
    row.stock > 0 && row.stock < PUBLIC_LOW_STOCK_THRESHOLD ? row.stock : null;

  return {
    id: row.id,
    sku: row.sku,
    color: row.color,
    size: row.size,
    price: Number(row.price.toString()),
    is_in_stock: isInStock,
    low_stock_remaining: lowStockRemaining,
  };
}

export function toCatalogProductDetailResponse(
  row: CatalogProductDetailRow,
  now: Date = new Date(),
): CatalogProductDetailResponse {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    category: row.category,
    is_new_arrival: isNewArrival(row.publishedAt, now),
    colors: row.colors,
    images: row.images.map(toCatalogImageItem),
    variants: row.variants.map(toCatalogVariantDetail),
  };
}