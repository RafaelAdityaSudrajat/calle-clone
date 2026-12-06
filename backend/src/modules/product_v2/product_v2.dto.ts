import type { ProductStatus } from "../../generated/prisma";

// ─── Create Product (FR-PM-01) ───────────────────────────────────

export interface CreateProductResponse {
  id: string;
  name: string;
  slug: string; //
  description: string | null;
  category_id: string | null;
  status: ProductStatus;
  created_by: string;
  created_at: string;
}

interface ProductRowForCreate {
  id: string;
  name: string;
  slug: string; //
  description: string | null;
  categoryId: string | null;
  status: ProductStatus;
  createdBy: string;
  createdAt: Date;
}

export function toCreateProductResponse(
  row: ProductRowForCreate,
): CreateProductResponse {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    category_id: row.categoryId,
    status: row.status,
    created_by: row.createdBy,
    created_at: row.createdAt.toISOString(),
  };
}

// ─── List Products (FR-PM-02) ────────────────────────────────────

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  category: { id: string; name: string } | null;
  status: ProductStatus;
  primary_image_url: string | null;
  variant_count: number;
  total_stock: number;
  created_at: string;
  updated_at: string;
}

export interface ListPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface ListProductsResponse {
  items: ProductListItem[];
  pagination: ListPagination;
}

export interface ProductListRow {
  id: string;
  name: string;
  slug: string; //
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
  category: { id: string; name: string } | null;
  images: { url: string }[];
}

export interface ProductVariantStats {
  count: number;
  stock: number;
}

export function toProductListItem(
  row: ProductListRow,
  stats: ProductVariantStats | undefined,
): ProductListItem {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug, //
    category: row.category,
    status: row.status,
    primary_image_url: row.images[0]?.url ?? null,
    variant_count: stats?.count ?? 0,
    total_stock: stats?.stock ?? 0,
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

export const LOW_STOCK_THRESHOLD = 5;

export interface VariantDetail {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  price: number;
  stock: number;
  low_stock: boolean;
  deleted_at: string | null;
}

// ─── Image ──────────────────────────────────────────────────────

export interface ImageDetail {
  id: string;
  color: string | null; //
  url: string;
  is_primary: boolean;
  sort_order: number;
}

// ─── Product detail ─────────────────────────────────────────────

export interface ProductDetailResponse {
  id: string;
  name: string;
  slug: string; //
  description: string | null;
  category: { id: string; name: string } | null;
  status: ProductStatus;
  published_at: string | null; //
  variants: VariantDetail[];
  images: ImageDetail[];
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
}

// ─── Mapper row shapes ─────────────────────────────────────────

export interface ProductDetailRow {
  id: string;
  name: string;
  slug: string; //
  description: string | null;
  status: ProductStatus;
  publishedAt: Date | null; //
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
  category: { id: string; name: string } | null;
  variants: Array<{
    id: string;
    sku: string;
    size: string | null;
    color: string | null;
    price: { toString(): string } | number;
    stock: number;
    deletedAt: Date | null;
  }>;
  images: Array<{
    id: string;
    color: string | null; //
    url: string;
    isPrimary: boolean;
    sortOrder: number;
  }>;
}

// ─── Mapper ────────────────────────────────────────────────────

export function toVariantDetail(
  row: ProductDetailRow["variants"][number],
): VariantDetail {
  return {
    id: row.id,
    sku: row.sku,
    size: row.size,
    color: row.color,
    price: Number(row.price.toString()),
    stock: row.stock,
    low_stock: row.stock < LOW_STOCK_THRESHOLD,
    deleted_at: row.deletedAt ? row.deletedAt.toISOString() : null,
  };
}

export function toImageDetail(
  row: ProductDetailRow["images"][number],
): ImageDetail {
  return {
    id: row.id,
    color: row.color, //
    url: row.url,
    is_primary: row.isPrimary,
    sort_order: row.sortOrder,
  };
}

export function toProductDetailResponse(
  row: ProductDetailRow,
): ProductDetailResponse {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug, //
    description: row.description,
    category: row.category,
    status: row.status,
    published_at: row.publishedAt ? row.publishedAt.toISOString() : null, //
    variants: row.variants.map(toVariantDetail),
    images: row.images.map(toImageDetail),
    created_by: row.createdBy,
    updated_by: row.updatedBy,
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

// ─── Update Product (FR-PM-04) ───────────────────────────────────

export interface UpdateProductResponse {
  id: string;
  name: string;
  slug: string; //
  description: string | null;
  category_id: string | null;
  status: ProductStatus;
  updated_by: string;
  updated_at: string;
}

export interface ProductRowForUpdate {
  id: string;
  name: string;
  slug: string; //
  description: string | null;
  categoryId: string | null;
  status: ProductStatus;
  updatedBy: string;
  updatedAt: Date;
}

export function toUpdateProductResponse(
  row: ProductRowForUpdate,
): UpdateProductResponse {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug, //
    description: row.description,
    category_id: row.categoryId,
    status: row.status,
    updated_by: row.updatedBy,
    updated_at: row.updatedAt.toISOString(),
  };
}

// ─── PUBLISH ENDPOINT DTO ────────────────────────────────────────

export interface PublishProductResponse {
  id: string;
  status: "ACTIVE";
}

export interface UnpublishProductResponse {
  id: string;
  status: "INACTIVE";
}

export type RepublishProductResponse = PublishProductResponse;

// ─── VARIANTS DTO ────────────────────────────────────────────────

export interface CreateVariantResponse {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  price: number;
  stock: number;
  low_stock: boolean;
}

export interface VariantRowForCreate {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  price: { toString(): string } | number;
  stock: number;
}

export function toCreateVariantResponse(
  row: VariantRowForCreate,
): CreateVariantResponse {
  return {
    id: row.id,
    sku: row.sku,
    size: row.size,
    color: row.color,
    price: Number(row.price.toString()),
    stock: row.stock,
    low_stock: row.stock < LOW_STOCK_THRESHOLD,
  };
}

export type VariantListItem = VariantDetail;

export interface ListVariantsResponse {
  items: VariantListItem[];
}

export type UpdateVariantResponse = CreateVariantResponse;

export interface UpdateStockResponse {
  id: string;
  stock: number;
  low_stock: boolean;
}

export function toUpdateStockResponse(
  id: string,
  stock: number,
): UpdateStockResponse {
  return {
    id,
    stock,
    low_stock: stock < LOW_STOCK_THRESHOLD,
  };
}

export interface LowStockVariantItem {
  variant_id: string;
  product_id: string;
  product_name: string;
  sku: string;
  size: string | null;
  color: string | null;
  stock: number;
}

export interface LowStockListResponse {
  items: LowStockVariantItem[];
}

export interface LowStockRow {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  stock: number;
  product: { id: string; name: string };
}

export function toLowStockVariantItem(row: LowStockRow): LowStockVariantItem {
  return {
    variant_id: row.id,
    product_id: row.product.id,
    product_name: row.product.name,
    sku: row.sku,
    size: row.size,
    color: row.color,
    stock: row.stock,
  };
}

// ─── IMAGE ENDPOINT DTO ──────────────────────────────────────────

export type UploadImageResponse = ImageDetail;

// : Response untuk PATCH /products/:id/images/:imageId
export type UpdateImageColorResponse = ImageDetail;

export interface SetPrimaryImageResponse {
  id: string;
  is_primary: true;
}
