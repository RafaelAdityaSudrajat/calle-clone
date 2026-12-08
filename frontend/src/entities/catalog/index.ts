export {
  catalogCategoryItemSchema,
  catalogCategoryListResponseSchema,
  catalogCategoryRefSchema,
  catalogCollectionSchema,
  catalogColorOptionSchema,
  catalogImageSchema,
  catalogPaginationSchema,
  catalogProductCardSchema,
  catalogProductDetailSchema,
  catalogProductListResponseSchema,
  catalogSortSchema,
  catalogVariantSchema,
  type CatalogCategoryItem,
  type CatalogCategoryListResponse,
  type CatalogCategoryRef,
  type CatalogCollection,
  type CatalogColorOption,
  type CatalogImage,
  type CatalogPagination,
  type CatalogProductCardItem,
  type CatalogProductDetail,
  type CatalogProductListResponse,
  type CatalogSort,
  type CatalogVariant,
} from "./model/catalog.schema";

export type { CatalogProductListParams } from "./model/catalog.types";

export {
  getCatalogCategories,
  getCatalogProductBySlug,
  getCatalogProducts,
} from "./api/catalog.api";

export {
  catalogKeys,
  useCatalogCategories,
  useCatalogProductDetail,
  useCatalogProducts,
} from "./api/catalog.queries";

export {
  CatalogProductCard,
  type CatalogProductCardProps,
} from "./ui/catalog-product-card";