// src/modules/product_v2/product_v2.schema.ts
import { z } from "zod";
import { ProductStatus } from "../../generated/prisma";

// ─── Konstanta ────────────────────────────────────────────────────────────

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

const MAX_PRODUCT_NAME = 200;
const MAX_DESCRIPTION = 5000;
const MAX_SEARCH = 100;
const MAX_SKU = 100; // VARCHAR(100)
const MAX_SIZE = 20; // VARCHAR(20)
const MAX_COLOR = 50; // VARCHAR(50)

const AT_LEAST_ONE_FIELD_MESSAGE =
  "At least one field must be provided for update";

// ─── Building blocks ──────────────────────────────────────────────────────

const uuidField = (message: string) => z.uuid({ error: message });

/** String ter-trim dengan batas panjang. Dasar untuk semua field teks. */
const trimmedText = (field: string, maxLength: number) =>
  z
    .string({ error: `${field} must be a string` })
    .trim()
    .max(maxLength, `${field} must be at most ${maxLength} characters`);

/** Teks wajib: tidak boleh kosong setelah trim. */
const requiredText = (field: string, maxLength: number) =>
  trimmedText(field, maxLength).min(1, `${field} cannot be empty`);

const numberField = (field: string) =>
  z.number({ error: `${field} must be a number` });

/**
- Query flag boolean ("true" | "false"), default `false`.
 */
const booleanQueryFlag = () =>
  z
    .enum(["true", "false"])
    .optional()
    .default("false")
    .transform((value) => value === "true");

/** "" / whitespace / null / undefined → null. */
const emptyToNull = (value?: string | null) => value || null;

/** Body update tidak boleh kosong (`{}` = bug klien, bukan update sah). */
const hasAtLeastOneField = (data: object) => Object.keys(data).length > 0;

const productIdParamsSchema = z.object({
  id: uuidField("id must be a valid UUID"),
});

// ─── POST /products — Create Product (FR-PM-01) ───────────────────────────

export const createProductBodySchema = z.object({
  name: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "name is required"
          : "name must be a string",
    })
    .trim()
    .min(1, "name cannot be empty")
    .max(
      MAX_PRODUCT_NAME,
      `name must be at most ${MAX_PRODUCT_NAME} characters`,
    ),

  description: trimmedText("description", MAX_DESCRIPTION)
    .nullish()
    .transform(emptyToNull),

  category_id: uuidField("category_id must be a valid UUID")
    .nullish()
    .transform((value) => value ?? null),
});

export const createProductSchema = {
  body: createProductBodySchema,
};

export type CreateProductInput = z.infer<typeof createProductBodySchema>;

// ─── GET /products — List Products (FR-PM-02) ─────────────────────────────

export const listProductsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PAGE_SIZE)
    .default(DEFAULT_PAGE_SIZE),

  search: z
    .string()
    .trim()
    .max(MAX_SEARCH, `search must be at most ${MAX_SEARCH} characters`)
    .optional()
    .transform((value) => value || undefined),

  status: z.enum(ProductStatus).optional(),

  category_id: uuidField("category_id must be a valid UUID").optional(),

  include_deleted: booleanQueryFlag(),
});

export const listProductsParamsQuerySchema = {
  query: listProductsQuerySchema,
};

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

// ─── GET /products/:id — Get Product Detail (FR-PM-03) ────────────────────

export const getProductDetailSchema = productIdParamsSchema;

export const getProductDetailQuerySchema = z.object({
  include_deleted: booleanQueryFlag(),
});

export const getProductDetailParams = {
  params: getProductDetailSchema,
};

export const getProductDetailQuery = {
  query: getProductDetailQuerySchema,
};

export type GetProductParams = z.infer<typeof getProductDetailSchema>;
export type GetProductQuery = z.infer<typeof getProductDetailQuerySchema>;

// ─── PUT /products/:id — Update Product (FR-PM-04) ────────────────────────

export const updateProductParamsSchema = productIdParamsSchema;

export const updateProductSchema = z
  .object({
    name: requiredText("name", MAX_PRODUCT_NAME).optional(),
    description: trimmedText("description", MAX_DESCRIPTION).nullish(),
    category_id: uuidField("category_id must be a valid UUID").nullish(),
  })
  .strict()
  .refine(hasAtLeastOneField, { message: AT_LEAST_ONE_FIELD_MESSAGE });

export const updateProductParams = {
  params: updateProductParamsSchema,
};

export const updateProductBody = {
  body: updateProductSchema,
};

export type UpdateProductParamsType = z.infer<typeof updateProductParamsSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

// ─── Variants ─────────────────────────────────────────────────────────────

const priceField = () =>
  numberField("price").finite("price must be a finite number");

const stockField = () => numberField("stock").int("stock must be an integer");

// ─── POST /products/:id/variants — Create Variant (FR-PM-09) ──────────────
const normalizeOptionalUpper = (v: string | null | undefined): string | null =>
  v == null || v === "" ? null : v.toUpperCase();

const normalizeOptionalUpperKeepUndefined = (
  v: string | null | undefined,
): string | null | undefined =>
  v === undefined ? undefined : v === null || v === "" ? null : v.toUpperCase();

export const createVariantBodySchema = z.object({
  sku: requiredText("sku", MAX_SKU).transform((s) => s.toUpperCase()),
  size: trimmedText("size", MAX_SIZE)
    .nullish()
    .transform(normalizeOptionalUpper),
  color: trimmedText("color", MAX_COLOR)
    .nullish()
    .transform(normalizeOptionalUpper),
  price: priceField(),
  stock: stockField(),
});

export const createVariantSchema = {
  body: createVariantBodySchema,
};

export type CreateVariantBodyInput = z.infer<typeof createVariantBodySchema>;

// ─── GET /products/:id/variants — List Variants (FR-PM-12) ────────────────

export const listVariantsQuerySchema = z.object({
  include_deleted: booleanQueryFlag(),
  low_stock: booleanQueryFlag(),
});

export const listVariantsQuery = {
  query: listVariantsQuerySchema,
};

export type ListVariantsQuery = z.infer<typeof listVariantsQuerySchema>;

// ─── PUT /products/:id/variants/:variantId — Update Variant (FR-PM-10) ────

export const updateVariantBodySchema = z
  .object({
    sku: requiredText("sku", MAX_SKU)
      .transform((s) => s.toUpperCase())
      .optional(),
    size: trimmedText("size", MAX_SIZE)
      .nullish()
      .transform(normalizeOptionalUpperKeepUndefined),
    color: trimmedText("color", MAX_COLOR)
      .nullish()
      .transform(normalizeOptionalUpperKeepUndefined),
    price: priceField().optional(),
    stock: stockField().optional(),
  })
  .strict()
  .refine(hasAtLeastOneField, { message: AT_LEAST_ONE_FIELD_MESSAGE });

export const updateVariantParamsSchema = z.object({
  productId: uuidField("id must be a valid UUID"),
  variantId: uuidField("variantId must be a valid UUID"),
});

export const updateVariantParamsConfig = {
  params: updateVariantParamsSchema,
};

export const updateVariantBodyConfig = {
  body: updateVariantBodySchema,
};

export type UpdateVariantParams = z.infer<typeof updateVariantParamsSchema>;
export type UpdateVariantBodyInput = z.infer<typeof updateVariantBodySchema>;

// ─── PATCH /products/:id/variants/:variantId/stock (FR-PM-16) ─────────────

export const updateStockBodySchema = z
  .object({
    stock: z
      .number({
        error: (issue) =>
          issue.input === undefined
            ? "stock is required"
            : "stock must be a number",
      })
      .finite("stock must be a finite number")
      .int("stock must be an integer"),
  })
  .strict();

export const updateVariantConfig = {
  body: updateStockBodySchema,
};

export type UpdateStockBodyInput = z.infer<typeof updateStockBodySchema>;

// ─── Images ───────────────────────────────────────────────────────────────

export const imageParamsSchema = z.object({
  id: z.uuid({ error: "id must be a valid UUID" }),
  imageId: z.uuid({ error: "imageId must be a valid UUID" }),
});

export const imageParamsConfig = {
  params: imageParamsSchema,
};

export type ImageParams = z.infer<typeof imageParamsSchema>;

export const uploadImageBodySchema = z.object({
  color: trimmedText("color", MAX_COLOR)
    .nullish()
    .transform(normalizeOptionalUpper),
});

export const uploadImageBodyConfig = {
  body: uploadImageBodySchema,
};

export type UploadImageBodyInput = z.infer<typeof uploadImageBodySchema>;

export const updateImageColorBodySchema = z
  .object({
    color: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? "color is required"
            : "color must be a string or null",
      })
      .trim()
      .max(MAX_COLOR, `color must be at most ${MAX_COLOR} characters`)
      .nullable()
      .transform(normalizeOptionalUpper),
  })
  .strict();

export const updateImageColorBodyConfig = {
  body: updateImageColorBodySchema,
};

export type UpdateImageColorBodyInput = z.infer<
  typeof updateImageColorBodySchema
>;
