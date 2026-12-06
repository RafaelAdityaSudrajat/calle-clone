import { z } from "zod";

// ─── Konstanta ────────────────────────────────────────────────────────────

const DEFAULT_CATALOG_PAGE = 1;
const DEFAULT_CATALOG_LIMIT = 12;
const MAX_CATALOG_LIMIT = 48;

const MAX_CATEGORY_SLUG = 120;
const MAX_PRODUCT_SLUG = 220;
const MAX_SEARCH = 100;
const MAX_SIZE = 20;
const MAX_COLOR = 50;

export const CATALOG_COLLECTIONS = [
  "all",
  "new_arrivals",
  "best_sellers",
] as const;

export const CATALOG_SORTS = [
  "newest",
  "best_selling",
  "price_asc",
  "price_desc",
] as const;

// ─── Building blocks ──────────────────────────────────────────────────────

const optionalTrimmedQuery = (field: string, maxLength: number) =>
  z
    .string({ error: `${field} must be a string` })
    .trim()
    .max(maxLength, `${field} must be at most ${maxLength} characters`)
    .optional()
    .transform((value) => (value ? value : undefined));

const optionalUpperQuery = (field: string, maxLength: number) =>
  optionalTrimmedQuery(field, maxLength).transform((value) =>
    value ? value.toUpperCase() : undefined,
  );

const booleanQueryFlag = () =>
  z
    .enum(["true", "false"])
    .optional()
    .default("false")
    .transform((value) => value === "true");

const optionalNonNegativePrice = (field: string) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return undefined;
      if (typeof val === "string") {
        const trimmed = val.trim();
        return trimmed === "" ? undefined : Number(trimmed);
      }
      return val;
    },
    z
      .number({ error: `${field} must be a valid number` })
      .finite(`${field} must be a finite number`)
      .min(0, `${field} must be greater than or equal to 0`)
      .optional(),
  );

// ─── GET /api/v1/catalog/products (PLP) ───────────────────────────────────

export const listCatalogProductsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(DEFAULT_CATALOG_PAGE),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(MAX_CATALOG_LIMIT)
      .default(DEFAULT_CATALOG_LIMIT),

    category: optionalTrimmedQuery("category", MAX_CATEGORY_SLUG).transform(
      (value) => (value ? value.toLowerCase() : undefined),
    ),

    search: optionalTrimmedQuery("search", MAX_SEARCH),

    size: optionalUpperQuery("size", MAX_SIZE),

    color: optionalUpperQuery("color", MAX_COLOR),

    min_price: optionalNonNegativePrice("min_price"),

    max_price: optionalNonNegativePrice("max_price"),

    collection: z.enum(CATALOG_COLLECTIONS).default("all"),

    in_stock: booleanQueryFlag(),

    sort: z.enum(CATALOG_SORTS).default("newest"),
  })
  .refine(
    (query) =>
      query.min_price === undefined ||
      query.max_price === undefined ||
      query.min_price <= query.max_price,
    {
      message: "min_price cannot be greater than max_price",
      path: ["min_price"],
    },
  );

export const listCatalogProductsConfig = {
  query: listCatalogProductsQuerySchema,
};

export type ListCatalogProductsQuery = z.infer<
  typeof listCatalogProductsQuerySchema
>;

// ─── GET /api/v1/catalog/products/:slug (PDP) ─────────────────────────────

export const getCatalogProductDetailParamsSchema = z.object({
  slug: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "slug is required"
          : "slug must be a string",
    })
    .trim()
    .min(1, "slug cannot be empty")
    .max(MAX_PRODUCT_SLUG, `slug must be at most ${MAX_PRODUCT_SLUG} characters`)
    .transform((value) => value.toLowerCase()),
});

export const getCatalogProductDetailConfig = {
  params: getCatalogProductDetailParamsSchema,
};

export type GetCatalogProductDetailParams = z.infer<
  typeof getCatalogProductDetailParamsSchema
>;