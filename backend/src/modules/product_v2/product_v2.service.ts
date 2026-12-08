import { randomBytes } from "node:crypto"; // BARU
import { Prisma } from "../../generated/prisma";
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from "../../lib/cloudinary-uploader";
import { AppError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import {
  CreateProductResponse,
  CreateVariantResponse,
  ListProductsResponse,
  ListVariantsResponse,
  LOW_STOCK_THRESHOLD,
  LowStockListResponse,
  ProductDetailResponse,
  ProductVariantStats,
  PublishProductResponse,
  RepublishProductResponse,
  SetPrimaryImageResponse,
  toCreateProductResponse,
  toCreateVariantResponse,
  toImageDetail,
  toLowStockVariantItem,
  toProductDetailResponse,
  toProductListItem,
  toUpdateProductResponse,
  toUpdateStockResponse,
  toVariantDetail,
  UnpublishProductResponse,
  UpdateImageColorResponse, // BARU
  UpdateProductResponse,
  UpdateStockResponse,
  UpdateVariantResponse,
  UploadImageResponse,
  VariantListItem,
} from "./product_v2.dto";
import { ProductErrors } from "./product_v2.errors";
import {
  CreateProductInput,
  CreateVariantBodyInput,
  GetProductQuery,
  ListProductsQuery,
  ListVariantsQuery,
  UpdateProductInput,
  UpdateVariantBodyInput,
} from "./product_v2.schema";

interface PublishSnapshot {
  id: string;
  status: "DRAFT" | "ACTIVE" | "INACTIVE";
  categoryId: string | null;
  variants: Array<{ id: string; price: unknown }>;
  images: Array<{ id: string; isPrimary: boolean }>;
}

interface PublishFailure {
  code: string;
  message: string;
}

type PublishEntryStatus = "DRAFT" | "INACTIVE";

// ── BARU: Helper slug & normalisasi warna gambar ───────────────────

function slugifyProductName(name: string): string {
  // BARU
  const base = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180)
    .replace(/-+$/g, "");

  return base || "product";
}

function appendSlugSuffix(baseSlug: string): string {
  // BARU
  return `${baseSlug}-${randomBytes(3).toString("hex")}`;
}

function isSlugUniqueViolation(err: unknown): boolean {
  // BARU
  if (!isPrismaUniqueViolation(err)) return false;

  const haystack = [
    err.message ?? "",
    typeof err.meta?.target === "string" ? err.meta.target : "",
    Array.isArray(err.meta?.target)
      ? err.meta.target.map(String).join(" ")
      : "",
    typeof err.meta?.constraint === "string" ? err.meta.constraint : "",
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes("slug");
}

function normalizeImageColor(color?: string | null): string | null {
  // BARU
  const trimmed = color?.trim();
  return trimmed ? trimmed.toUpperCase() : null;
}

// ── Helper: read snapshot ──────────────────────────────────────────
export async function readPublishSnapshot(
  id: string,
): Promise<PublishSnapshot | null> {
  return prisma.product.findFirst({
    where: { id, deletedAt: null },
    select: {
      id: true,
      status: true,
      categoryId: true,
      variants: {
        where: { deletedAt: null },
        select: { id: true, price: true },
      },
      images: {
        select: { id: true, isPrimary: true },
      },
    },
  });
}

// ── Helper: validasi BR-07 ─────────────────────────────────────────
export function collectPublishFailures(
  snapshot: PublishSnapshot,
): PublishFailure[] {
  const failures: PublishFailure[] = [];

  if (snapshot.variants.length === 0) {
    failures.push({
      code: "PRODUCT_NEEDS_VARIANT",
      message: "Product must have at least 1 active variant",
    });
  }

  if (snapshot.variants.some((v) => Number(v.price) <= 0)) {
    failures.push({
      code: "INVALID_PRICE",
      message: "All active variant prices must be greater than 0",
    });
  }

  if (snapshot.images.length === 0) {
    failures.push({
      code: "PRODUCT_NEEDS_IMAGE",
      message: "Product must have at least 1 image",
    });
    failures.push({
      code: "PRODUCT_NEEDS_PRIMARY_IMAGE",
      message: "Product must have a primary image",
    });
  } else if (!snapshot.images.some((i) => i.isPrimary)) {
    failures.push({
      code: "PRODUCT_NEEDS_PRIMARY_IMAGE",
      message: "Product must have a primary image",
    });
  }

  if (snapshot.categoryId === null) {
    failures.push({
      code: "CATEGORY_REQUIRED",
      message: "Category is required before publishing",
    });
  }

  return failures;
}

async function assertPublishableAndGetSnapshot(
  id: string,
  fromStatus: PublishEntryStatus,
): Promise<PublishSnapshot> {
  const snapshot = await readPublishSnapshot(id);
  if (!snapshot) throw ProductErrors.productNotFound();

  if (snapshot.status !== fromStatus) {
    throw ProductErrors.invalidStatusTransition(snapshot.status, "ACTIVE");
  }

  const failures = collectPublishFailures(snapshot);
  if (failures.length > 0) {
    throw ProductErrors.publishValidationFailed(failures);
  }

  return snapshot;
}

async function disambiguateTransitionFailure(
  id: string,
  fromStatus: PublishEntryStatus,
): Promise<never> {
  const current = await readPublishSnapshot(id);
  if (!current) throw ProductErrors.productNotFound();
  if (current.status !== fromStatus) {
    throw ProductErrors.invalidStatusTransition(current.status, "ACTIVE");
  }
  const currentFailures = collectPublishFailures(current);
  if (currentFailures.length > 0) {
    throw ProductErrors.publishValidationFailed(currentFailures);
  }

  throw new AppError(
    "Status transition race detected; please retry",
    500,
    "INTERNAL_ERROR",
  );
}

function isPrismaUniqueViolation(
  err: unknown,
): err is Prisma.PrismaClientKnownRequestError {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002"
  );
}

async function mapVariantUniqueViolation(
  err: Prisma.PrismaClientKnownRequestError,
  input: { sku?: string; size?: string | null; color?: string | null },
  excludeId?: string,
): Promise<AppError> {
  const haystack = [
    err.message ?? "",
    typeof err.meta?.target === "string" ? err.meta.target : "",
    Array.isArray(err.meta?.target)
      ? err.meta.target.map(String).join(" ")
      : "",
    typeof err.meta?.constraint === "string" ? err.meta.constraint : "",
  ]
    .join(" ")
    .toLowerCase();

  if (haystack.includes("sku")) return ProductErrors.skuDuplicate();
  if (haystack.includes("size") || haystack.includes("color")) {
    return ProductErrors.variantDuplicate();
  }

  if (typeof input.sku === "string") {
    const found = await prisma.productVariant.findUnique({
      where: { sku: input.sku },
      select: { id: true },
    });
    if (found && found.id !== excludeId) return ProductErrors.skuDuplicate();
  }

  return ProductErrors.variantDuplicate();
}

export async function createProductService(
  input: CreateProductInput,
  adminId: string,
): Promise<CreateProductResponse> {
  if (input.category_id) {
    const categoryExists = await prisma.category.findUnique({
      where: { id: input.category_id },
      select: { id: true },
    });
    if (!categoryExists) throw ProductErrors.categoryNotFound();
  }

  const baseSlug = slugifyProductName(input.name); // BARU
  const MAX_SLUG_ATTEMPTS = 5; // BARU

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    // BARU
    const candidateSlug = attempt === 0 ? baseSlug : appendSlugSuffix(baseSlug); // BARU

    try {
      const row = await prisma.product.create({
        data: {
          name: input.name,
          slug: candidateSlug, // BARU
          description: input.description,
          categoryId: input.category_id,
          status: "DRAFT",
          createdBy: adminId,
          updatedBy: adminId,
        },
        select: {
          id: true,
          name: true,
          slug: true, // BARU
          description: true,
          categoryId: true,
          status: true,
          createdBy: true,
          createdAt: true,
        },
      });

      return toCreateProductResponse(row);
    } catch (err) {
      if (isSlugUniqueViolation(err) && attempt < MAX_SLUG_ATTEMPTS - 1) {
        // BARU
        continue; // BARU
      } // BARU

      if (input.category_id && (err as any)?.code === "P2003") {
        const stillExists = await prisma.category.findUnique({
          where: { id: input.category_id },
          select: { id: true },
        });
        if (!stillExists) throw ProductErrors.categoryNotFound();
      }
      throw err;
    }
  } // BARU

  throw new AppError(
    // BARU
    "Failed to generate unique product slug; please retry",
    500,
    "INTERNAL_ERROR",
  );
}

function buildListWhere(query: ListProductsQuery): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = {};

  if (!query.include_deleted) {
    where.deletedAt = null;
  }

  if (query.status) {
    where.status = query.status;
  }

  if (query.category_id) {
    where.categoryId = query.category_id;
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      {
        variants: {
          some: {
            sku: { contains: query.search, mode: "insensitive" },
            deletedAt: null,
          },
        },
      },
    ];
  }

  return where;
}

export async function getListProductService(
  query: ListProductsQuery,
): Promise<ListProductsResponse> {
  const where = buildListWhere(query);
  const skip = (query.page - 1) * query.limit;

  return prisma.$transaction(
    async (tx) => {
      const rows = await tx.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: query.limit,
        select: {
          id: true,
          name: true,
          slug: true, // BARU
          status: true,
          createdAt: true,
          updatedAt: true,
          category: { select: { id: true, name: true } },
          images: {
            where: { isPrimary: true },
            take: 1,
            select: { url: true },
          },
        },
      });

      const total = await tx.product.count({ where });

      const productIds = rows.map((r) => r.id);
      const statsRows =
        productIds.length === 0
          ? []
          : await tx.productVariant.groupBy({
              by: ["productId"],
              where: { productId: { in: productIds }, deletedAt: null },
              _sum: { stock: true },
              _count: { _all: true },
            });

      const statsByProductId = new Map<string, ProductVariantStats>(
        statsRows.map((s) => [
          s.productId,
          { count: s._count._all, stock: s._sum.stock ?? 0 },
        ]),
      );

      const items = rows.map((row) =>
        toProductListItem(row, statsByProductId.get(row.id)),
      );

      return {
        items,
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          total_pages: Math.ceil(total / query.limit),
        },
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
    },
  );
}

export async function getProductDetailService(
  id: string,
  query: GetProductQuery,
): Promise<ProductDetailResponse> {
  const product = await prisma.product.findFirst({
    where: {
      id,
      ...(query.include_deleted ? {} : { deletedAt: null }),
    },
    select: {
      id: true,
      name: true,
      slug: true, // BARU
      description: true,
      status: true,
      publishedAt: true, // BARU
      createdBy: true,
      updatedBy: true,
      createdAt: true,
      updatedAt: true,
      category: { select: { id: true, name: true } },

      variants: {
        where: query.include_deleted ? {} : { deletedAt: null },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          sku: true,
          size: true,
          color: true,
          price: true,
          stock: true,
          deletedAt: true,
        },
      },

      images: {
        orderBy: [
          { isPrimary: "desc" },
          { sortOrder: "asc" },
          { createdAt: "asc" },
        ],
        select: {
          id: true,
          color: true, // BARU
          url: true,
          isPrimary: true,
          sortOrder: true,
        },
      },
    },
  });

  if (!product) throw ProductErrors.productNotFound();

  return toProductDetailResponse(product);
}

export async function updateProductService(
  id: string,
  input: UpdateProductInput,
  adminId: string,
): Promise<UpdateProductResponse> {
  const { name, description, category_id } = input;

  if (
    name === undefined &&
    description === undefined &&
    category_id === undefined
  ) {
    throw new AppError(
      "At least one field must be provided for update",
      400,
      "VALIDATION_ERROR",
    );
  }

  if (typeof category_id === "string") {
    const exists = await prisma.category.findUnique({
      where: { id: category_id },
      select: { id: true },
    });
    if (!exists) throw ProductErrors.categoryNotFound();
  }

  // BARU: BR-PM-06 — slug hanya di-regenerate jika produk belum pernah publish (publishedAt === null)
  let shouldRegenerateSlug = false; // BARU
  if (name !== undefined) {
    // BARU
    const currentMeta = await prisma.product.findFirst({
      // BARU
      where: { id, deletedAt: null }, // BARU
      select: { publishedAt: true }, // BARU
    }); // BARU
    if (!currentMeta) throw ProductErrors.productNotFound(); // BARU
    shouldRegenerateSlug = currentMeta.publishedAt === null; // BARU
  } // BARU

  const baseSlug =
    shouldRegenerateSlug && name !== undefined
      ? slugifyProductName(name)
      : null; // BARU
  const MAX_SLUG_ATTEMPTS = baseSlug ? 5 : 1; // BARU

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    // BARU
    const data: Prisma.ProductUncheckedUpdateInput = { updatedBy: adminId };
    if (name !== undefined) data.name = name;
    if (baseSlug !== null) {
      // BARU
      data.slug = attempt === 0 ? baseSlug : appendSlugSuffix(baseSlug); // BARU
    } // BARU
    if (description !== undefined) data.description = description || null;
    if (category_id !== undefined) data.categoryId = category_id;

    const where: Prisma.ProductWhereUniqueInput = { id, deletedAt: null };
    if (category_id === null) {
      where.status = { not: "ACTIVE" };
    }

    try {
      const row = await prisma.product.update({
        where,
        data,
        select: {
          id: true,
          name: true,
          slug: true, // BARU
          description: true,
          categoryId: true,
          status: true,
          updatedBy: true,
          updatedAt: true,
        },
      });
      return toUpdateProductResponse(row);
    } catch (err) {
      if (
        baseSlug !== null &&
        isSlugUniqueViolation(err) &&
        attempt < MAX_SLUG_ATTEMPTS - 1
      ) {
        // BARU
        continue; // BARU
      } // BARU

      const code = (err as { code?: string } | null)?.code;

      if (code === "P2025") {
        if (category_id === null) {
          const existing = await prisma.product.findFirst({
            where: { id, deletedAt: null },
            select: { status: true },
          });
          if (!existing) throw ProductErrors.productNotFound();
          throw ProductErrors.categoryRequired();
        }
        throw ProductErrors.productNotFound();
      }

      if (code === "P2003" && typeof category_id === "string") {
        const stillExists = await prisma.category.findUnique({
          where: { id: category_id },
          select: { id: true },
        });
        if (!stillExists) throw ProductErrors.categoryNotFound();
      }

      throw err;
    }
  } // BARU

  throw new AppError(
    // BARU
    "Failed to generate unique product slug; please retry",
    500,
    "INTERNAL_ERROR",
  );
}

export async function softDeleteProductService(
  id: string,
  adminId: string,
): Promise<void> {
  const affected = await prisma.$executeRaw`
    UPDATE "Product"
    SET
      "deleted_at"  = NOW(),
      "updated_at"  = NOW(),
      "updated_by"  = ${adminId},
      "status"      = CASE
        WHEN "status" = 'ACTIVE'::"ProductStatus"
          THEN 'INACTIVE'::"ProductStatus"
        ELSE "status"
      END
    WHERE "id" = ${id}
      AND "deleted_at" IS NULL
  `;

  if (affected === 0) throw ProductErrors.productNotFound();
}

export async function publishProductService(
  id: string,
  adminId: string,
): Promise<PublishProductResponse> {
  const snapshot = await readPublishSnapshot(id);
  if (!snapshot) throw ProductErrors.productNotFound();

  if (snapshot.status !== "DRAFT") {
    throw ProductErrors.invalidStatusTransition(snapshot.status, "ACTIVE");
  }

  const initialFailures = collectPublishFailures(snapshot);
  if (initialFailures.length > 0) {
    throw ProductErrors.publishValidationFailed(initialFailures);
  }

  const affected = await prisma.$executeRaw`
    UPDATE "Product"
    SET
      "status"       = 'ACTIVE'::"ProductStatus",
      "published_at" = COALESCE("published_at", NOW()), -- BARU
      "updated_at"   = NOW(),
      "updated_by"   = ${adminId}
    WHERE "id" = ${id}
      AND "status" = 'DRAFT'::"ProductStatus"
      AND "deleted_at" IS NULL
      AND "category_id" IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM "ProductVariant"
        WHERE "product_id" = ${id}
          AND "deleted_at" IS NULL
      )
      AND NOT EXISTS (
        SELECT 1 FROM "ProductVariant"
        WHERE "product_id" = ${id}
          AND "deleted_at" IS NULL
          AND "price" <= 0
      )
      AND EXISTS (
        SELECT 1 FROM "ProductImage"
        WHERE "product_id" = ${id}
          AND "is_primary" = true
      )
  `;

  if (affected === 0) {
    const current = await readPublishSnapshot(id);
    if (!current) throw ProductErrors.productNotFound();
    if (current.status !== "DRAFT") {
      throw ProductErrors.invalidStatusTransition(current.status, "ACTIVE");
    }
    const currentFailures = collectPublishFailures(current);
    if (currentFailures.length > 0) {
      throw ProductErrors.publishValidationFailed(currentFailures);
    }
    throw new AppError(
      "Publish race detected; please retry",
      500,
      "INTERNAL_ERROR",
    );
  }

  return { id, status: "ACTIVE" };
}

export async function republishProductService(
  id: string,
  adminId: string,
): Promise<RepublishProductResponse> {
  await assertPublishableAndGetSnapshot(id, "INACTIVE");

  const affected = await prisma.$executeRaw`
    UPDATE "Product"
    SET
      "status"       = 'ACTIVE'::"ProductStatus",
      "published_at" = COALESCE("published_at", NOW()), -- BARU
      "updated_at"   = NOW(),
      "updated_by"   = ${adminId}
    WHERE "id" = ${id}
      AND "status" = 'INACTIVE'::"ProductStatus"
      AND "deleted_at" IS NULL
      AND "category_id" IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM "ProductVariant"
        WHERE "product_id" = ${id}
          AND "deleted_at" IS NULL
      )
      AND NOT EXISTS (
        SELECT 1 FROM "ProductVariant"
        WHERE "product_id" = ${id}
          AND "deleted_at" IS NULL
          AND "price" <= 0
      )
      AND EXISTS (
        SELECT 1 FROM "ProductImage"
        WHERE "product_id" = ${id}
          AND "is_primary" = true
      )
  `;

  if (affected === 0) {
    return disambiguateTransitionFailure(id, "INACTIVE");
  }

  return { id, status: "ACTIVE" };
}

export async function unpublishProductService(
  id: string,
  adminId: string,
): Promise<UnpublishProductResponse> {
  const result = await prisma.product.updateMany({
    where: { id, status: "ACTIVE", deletedAt: null },
    data: { status: "INACTIVE", updatedBy: adminId },
  });

  if (result.count === 0) {
    const current = await prisma.product.findFirst({
      where: { id, deletedAt: null },
      select: { status: true },
    });
    if (!current) throw ProductErrors.productNotFound();
    throw ProductErrors.invalidStatusTransition(current.status, "INACTIVE");
  }

  return { id, status: "INACTIVE" };
}

export async function createVariantService(
  productId: string,
  input: CreateVariantBodyInput,
  adminId: string,
): Promise<CreateVariantResponse> {
  if (input.size === null && input.color === null) {
    throw ProductErrors.attributeRequired();
  }

  if (input.price <= 0) {
    throw ProductErrors.invalidPrice(input.price);
  }

  if (input.stock < 0) {
    throw ProductErrors.invalidStock(input.stock);
  }

  try {
    const row = await prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM "Product"
        WHERE id = ${productId} AND deleted_at IS NULL
        FOR UPDATE
      `;
      if (locked.length === 0) throw ProductErrors.productNotFound();

      return tx.productVariant.create({
        data: {
          productId,
          sku: input.sku,
          size: input.size,
          color: input.color,
          price: input.price,
          stock: input.stock,
          createdBy: adminId,
          updatedBy: adminId,
        },
        select: {
          id: true,
          sku: true,
          size: true,
          color: true,
          price: true,
          stock: true,
        },
      });
    });

    return toCreateVariantResponse(row);
  } catch (err) {
    if (isPrismaUniqueViolation(err)) {
      throw await mapVariantUniqueViolation(err, input);
    }
    throw err;
  }
}

export async function listVariantService(
  productId: string,
  query: ListVariantsQuery,
): Promise<ListVariantsResponse> {
  const variantWhere: Prisma.ProductVariantWhereInput = {};

  if (!query.include_deleted) {
    variantWhere.deletedAt = null;
  }

  if (query.low_stock) {
    variantWhere.stock = { lt: LOW_STOCK_THRESHOLD };
  }

  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      deletedAt: null,
    },
    select: {
      variants: {
        where: variantWhere,
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        select: {
          id: true,
          sku: true,
          size: true,
          color: true,
          price: true,
          stock: true,
          deletedAt: true,
        },
      },
    },
  });

  if (!product) throw ProductErrors.productNotFound();

  const items: VariantListItem[] = product.variants.map(toVariantDetail);

  return { items };
}

export async function updateVariantService(
  productId: string,
  variantId: string,
  input: UpdateVariantBodyInput,
  adminId: string,
): Promise<UpdateVariantResponse> {
  try {
    const row = await prisma.$transaction(async (tx) => {
      const products = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM "Product"
        WHERE id = ${productId} AND deleted_at IS NULL
        FOR UPDATE
      `;
      if (products.length === 0) throw ProductErrors.productNotFound();

      const variants = await tx.$queryRaw<
        Array<{
          id: string;
          sku: string;
          size: string | null;
          color: string | null;
          price: unknown;
          stock: number;
        }>
      >`
        SELECT id, sku, size, color, price, stock
        FROM "ProductVariant"
        WHERE id = ${variantId}
          AND product_id = ${productId}
          AND deleted_at IS NULL
        FOR UPDATE
      `;
      if (variants.length === 0) throw ProductErrors.variantNotFound();

      const current = variants[0];

      const mergedSize = input.size !== undefined ? input.size : current.size;
      const mergedColor =
        input.color !== undefined ? input.color : current.color;
      if (mergedSize === null && mergedColor === null) {
        throw ProductErrors.attributeRequired();
      }

      const mergedPrice =
        input.price !== undefined ? input.price : Number(current.price);
      if (mergedPrice <= 0) throw ProductErrors.invalidPrice(mergedPrice);

      const mergedStock =
        input.stock !== undefined ? input.stock : current.stock;
      if (mergedStock < 0) throw ProductErrors.invalidStock(mergedStock);

      const data: Prisma.ProductVariantUncheckedUpdateInput = {
        updatedBy: adminId,
      };
      if (input.sku !== undefined) data.sku = input.sku;
      if (input.size !== undefined) data.size = input.size;
      if (input.color !== undefined) data.color = input.color;
      if (input.price !== undefined) data.price = input.price;
      if (input.stock !== undefined) data.stock = input.stock;

      return tx.productVariant.update({
        where: { id: variantId },
        data,
        select: {
          id: true,
          sku: true,
          size: true,
          color: true,
          price: true,
          stock: true,
        },
      });
    });

    return toCreateVariantResponse(row);
  } catch (err) {
    if (isPrismaUniqueViolation(err)) {
      throw await mapVariantUniqueViolation(
        err,
        {
          sku: input.sku,
          size: input.size,
          color: input.color,
        },
        variantId,
      );
    }
    throw err;
  }
}

export async function softDeleteVariantService(
  productId: string,
  variantId: string,
  adminId: string,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const products = await tx.$queryRaw<Array<{ id: string; status: string }>>`
      SELECT id, status FROM "Product"
      WHERE id = ${productId} AND deleted_at IS NULL
      FOR UPDATE
    `;
    if (products.length === 0) throw ProductErrors.productNotFound();
    const productStatus = products[0].status;

    const variants = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM "ProductVariant"
      WHERE id = ${variantId}
        AND product_id = ${productId}
        AND deleted_at IS NULL
      FOR UPDATE
    `;
    if (variants.length === 0) throw ProductErrors.variantNotFound();

    await tx.productVariant.update({
      where: { id: variantId },
      data: { deletedAt: new Date(), updatedBy: adminId },
    });

    const remaining = await tx.productVariant.count({
      where: { productId, deletedAt: null },
    });

    if (remaining === 0 && productStatus === "ACTIVE") {
      await tx.product.update({
        where: { id: productId },
        data: { status: "INACTIVE", updatedBy: adminId },
      });
    }
  });
}

export async function updateStockService(
  productId: string,
  variantId: string,
  stock: number,
  adminId: string,
): Promise<UpdateStockResponse> {
  if (stock < 0) throw ProductErrors.invalidStock(stock);

  const affected = await prisma.$executeRaw`
    UPDATE "ProductVariant"
    SET
      "stock"      = ${stock},
      "updated_at" = NOW(),
      "updated_by" = ${adminId}
    WHERE "id" = ${variantId}
      AND "product_id" = ${productId}
      AND "deleted_at" IS NULL
      AND EXISTS (
        SELECT 1 FROM "Product"
        WHERE "id" = ${productId}
          AND "deleted_at" IS NULL
      )
  `;

  if (affected === 0) {
    const product = await prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
      select: { id: true },
    });
    if (!product) throw ProductErrors.productNotFound();
    throw ProductErrors.variantNotFound();
  }

  return toUpdateStockResponse(variantId, stock);
}

export async function listLowStockVariantsService(): Promise<LowStockListResponse> {
  const rows = await prisma.productVariant.findMany({
    where: {
      stock: { lt: LOW_STOCK_THRESHOLD },
      deletedAt: null,
      product: { deletedAt: null },
    },
    select: {
      id: true,
      sku: true,
      size: true,
      color: true,
      stock: true,
      product: { select: { id: true, name: true } },
    },
    orderBy: [{ stock: "asc" }, { id: "asc" }],
  });

  return { items: rows.map(toLowStockVariantItem) };
}

export async function uploadImageService(
  productId: string,
  file: { buffer: Buffer; mimetype: string; size: number },
  adminId: string,
  options?: { color?: string | null }, // BARU
): Promise<UploadImageResponse> {
  if (file.size === 0) {
    throw new AppError("File is empty", 400, "VALIDATION_ERROR");
  }

  const normalizedColor = normalizeImageColor(options?.color); // BARU

  const product = await prisma.product.findFirst({
    where: { id: productId, deletedAt: null },
    select: { id: true },
  });
  if (!product) throw ProductErrors.productNotFound();

  const folder = `products/${productId}`;
  const upload = await uploadBufferToCloudinary(file.buffer, folder);

  try {
    const row = await prisma.$transaction(async (tx) => {
      const lock = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM "Product"
        WHERE id = ${productId} AND deleted_at IS NULL
        FOR UPDATE
      `;
      if (lock.length === 0) throw ProductErrors.productNotFound();

      const existingPrimary = await tx.productImage.findFirst({
        where: { productId, isPrimary: true },
        select: { id: true },
      });

      return tx.productImage.create({
        data: {
          productId,
          color: normalizedColor, // BARU
          url: upload.url,
          fileKey: upload.publicId,
          isPrimary: existingPrimary === null,
          sortOrder: 0,
          createdBy: adminId,
        },
        select: {
          id: true,
          color: true, // BARU
          url: true,
          isPrimary: true,
          sortOrder: true,
        },
      });
    });

    return toImageDetail(row);
  } catch (err) {
    try {
      await deleteFromCloudinary(upload.publicId);
    } catch (cleanupErr) {
      console.warn(
        "[uploadImageService] Cloudinary cleanup failed — orphan file may remain",
        { publicId: upload.publicId, error: cleanupErr },
      );
    }
    throw err;
  }
}

// BARU: Assign / ubah / lepas label warna gambar (BR-PM-17)
export async function updateImageColorService(
  productId: string,
  imageId: string,
  color: string | null,
): Promise<UpdateImageColorResponse> {
  const normalizedColor = normalizeImageColor(color);

  return prisma.$transaction(async (tx) => {
    // 1. Lock product untuk serialisasi dengan soft-delete / delete-image
    const locked = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM "Product"
      WHERE id = ${productId} AND deleted_at IS NULL
      FOR UPDATE
    `;
    if (locked.length === 0) throw ProductErrors.productNotFound();

    // 2. IDOR guard: pastikan image milik productId terkait (BR-PM-08)
    const target = await tx.productImage.findFirst({
      where: { id: imageId, productId },
      select: { id: true },
    });
    if (!target) throw ProductErrors.imageNotFound();

    // 3. Update label warna
    const updated = await tx.productImage.update({
      where: { id: imageId },
      data: { color: normalizedColor },
      select: {
        id: true,
        color: true,
        url: true,
        isPrimary: true,
        sortOrder: true,
      },
    });

    return toImageDetail(updated);
  });
}

export async function setPrimaryImageService(
  productId: string,
  imageId: string,
): Promise<SetPrimaryImageResponse> {
  return prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM "Product"
      WHERE id = ${productId} AND deleted_at IS NULL
      FOR UPDATE
    `;
    if (locked.length === 0) throw ProductErrors.productNotFound();

    const target = await tx.productImage.findFirst({
      where: { id: imageId, productId },
      select: { id: true },
    });
    if (!target) throw ProductErrors.imageNotFound();

    await tx.productImage.updateMany({
      where: {
        productId,
        isPrimary: true,
        id: { not: imageId },
      },
      data: { isPrimary: false },
    });

    await tx.productImage.update({
      where: { id: imageId, productId },
      data: { isPrimary: true },
    });

    return { id: imageId, is_primary: true };
  });
}

export async function deleteImageService(
  productId: string,
  imageId: string,
  adminId: string,
): Promise<void> {
  const deleted = await prisma.$transaction(async (tx) => {
    const products = await tx.$queryRaw<Array<{ id: string; status: string }>>`
      SELECT id, status FROM "Product"
      WHERE id = ${productId} AND deleted_at IS NULL
      FOR UPDATE
    `;
    if (products.length === 0) throw ProductErrors.productNotFound();
    const productStatus = products[0].status;

    const images = await tx.$queryRaw<
      Array<{ id: string; is_primary: boolean; file_key: string }>
    >`
      SELECT id, is_primary, file_key
      FROM "ProductImage"
      WHERE id = ${imageId} AND product_id = ${productId}
      FOR UPDATE
    `;
    if (images.length === 0) throw ProductErrors.imageNotFound();
    const image = images[0];

    await tx.productImage.delete({ where: { id: imageId } });

    if (image.is_primary) {
      const newPrimary = await tx.productImage.findFirst({
        where: { productId },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: { id: true },
      });
      if (newPrimary) {
        await tx.productImage.update({
          where: { id: newPrimary.id },
          data: { isPrimary: true },
        });
      }
    }

    const remaining = await tx.productImage.count({ where: { productId } });
    if (remaining === 0 && productStatus === "ACTIVE") {
      await tx.product.update({
        where: { id: productId },
        data: { status: "INACTIVE", updatedBy: adminId },
      });
    }

    return { publicId: image.file_key };
  });

  try {
    await deleteFromCloudinary(deleted.publicId);
  } catch (cleanupErr) {
    console.warn(
      "[deleteImageService] Cloudinary cleanup failed — orphan file may remain",
      { publicId: deleted.publicId, error: cleanupErr },
    );
  }
}
