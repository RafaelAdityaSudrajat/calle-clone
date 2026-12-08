import { Prisma } from "../../generated/prisma";
import { prisma } from "../../lib/prisma";
import {
  CatalogCategoryItem,
  CatalogColorOption,
  CatalogProductCardRow,
  CatalogProductDetailResponse,
  ListCatalogCategoriesResponse,
  ListCatalogProductsResponse,
  NEW_ARRIVAL_WINDOW_DAYS,
  toCatalogCategoryItem,
  toCatalogProductCardItem,
  toCatalogProductDetailResponse,
} from "./catalog.dto";
import { CatalogErrors } from "./catalog.errors";
import { ListCatalogProductsQuery } from "./catalog.schema";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const APPAREL_SIZE_ORDER: Record<string, number> = {
  XXS: 1,
  XS: 2,
  S: 3,
  M: 4,
  L: 5,
  XL: 6,
  XXL: 7,
  "2XL": 7,
  XXXL: 8,
  "3XL": 8,
  "4XL": 9,
  "ONE SIZE": 99,
  OS: 99,
};

// ─── Helpers ──────────────────────────────────────────────────────────────

function escapeLikePattern(raw: string): string {
  return raw.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

function sortApparelSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const rankA = APPAREL_SIZE_ORDER[a] ?? 50;
    const rankB = APPAREL_SIZE_ORDER[b] ?? 50;
    if (rankA !== rankB) return rankA - rankB;
    return a.localeCompare(b, undefined, { numeric: true });
  });
}

function getOrderBySql(sort: ListCatalogProductsQuery["sort"]): Prisma.Sql {
  switch (sort) {
    case "best_selling":
      return Prisma.sql`
        fc."total_sold" DESC,
        fc."published_at" DESC NULLS LAST,
        fc."product_id" ASC,
        fc."color" ASC NULLS FIRST
      `;
    case "price_asc":
      return Prisma.sql`
        fc."price_min" ASC,
        fc."product_id" ASC,
        fc."color" ASC NULLS FIRST
      `;
    case "price_desc":
      return Prisma.sql`
        fc."price_min" DESC,
        fc."product_id" ASC,
        fc."color" ASC NULLS FIRST
      `;
    case "newest":
    default:
      return Prisma.sql`
        fc."published_at" DESC NULLS LAST,
        fc."product_id" ASC,
        fc."color" ASC NULLS FIRST
      `;
  }
}

// ─── GET /api/v1/catalog/categories (BR-CAT-03) ───────────────────────────

export async function listCatalogCategoriesService(): Promise<ListCatalogCategoriesResponse> {
  const activeProductFilter: Prisma.ProductWhereInput = {
    status: "ACTIVE",
    deletedAt: null,
    variants: {
      some: { deletedAt: null },
    },
  };

  const categories = await prisma.category.findMany({
    where: {
      products: {
        some: activeProductFilter,
      },
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      products: {
        where: activeProductFilter,
        select: { id: true },
      },
    },
  });

  const items: CatalogCategoryItem[] = categories.map((cat) =>
    toCatalogCategoryItem({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      productCount: cat.products.length,
    }),
  );

  return { items };
}

// ─── GET /api/v1/catalog/products (PLP — BR-CAT-01 s/d BR-CAT-14) ──────────

interface RawCatalogCardQueryRow {
  product_id: string;
  slug: string;
  name: string;
  color: string | null;
  category_name: string;
  category_slug: string;
  thumbnail_url: string;
  price_min: unknown;
  price_max: unknown;
  available_sizes: string[] | null;
  total_stock: bigint | number;
  published_at: Date | null;
  total_sold: bigint | number;
  total_count: number;
}

export async function listCatalogProductsService(
  query: ListCatalogProductsQuery,
): Promise<ListCatalogProductsResponse> {
  const now = new Date();
  const skip = (query.page - 1) * query.limit;

  const whereConditions: Prisma.Sql[] = [
    Prisma.sql`p."status" = 'ACTIVE'::"ProductStatus"`,
    Prisma.sql`p."deleted_at" IS NULL`,
    Prisma.sql`v."deleted_at" IS NULL`,
  ];

  if (query.category) {
    whereConditions.push(Prisma.sql`c."slug" = ${query.category}`);
  }

  if (query.search) {
    const pattern = `%${escapeLikePattern(query.search)}%`;
    whereConditions.push(
      Prisma.sql`(p."name" ILIKE ${pattern} ESCAPE '\\' OR COALESCE(v."color", '') ILIKE ${pattern} ESCAPE '\\')`,
    );
  }

  if (query.color) {
    whereConditions.push(Prisma.sql`v."color" = ${query.color}`);
  }

  if (query.collection === "new_arrivals") {
    const cutoff = new Date(
      now.getTime() - NEW_ARRIVAL_WINDOW_DAYS * MS_PER_DAY,
    );
    whereConditions.push(Prisma.sql`p."published_at" >= ${cutoff}`);
  }

  const havingConditions: Prisma.Sql[] = [];

  if (query.size) {
    if (query.in_stock) {
      havingConditions.push(
        Prisma.sql`BOOL_OR(v."size" = ${query.size} AND v."stock" > 0)`,
      );
    } else {
      havingConditions.push(Prisma.sql`BOOL_OR(v."size" = ${query.size})`);
    }
  } else if (query.in_stock) {
    havingConditions.push(Prisma.sql`SUM(v."stock") > 0`);
  }

  if (query.min_price !== undefined && query.max_price !== undefined) {
    havingConditions.push(
      Prisma.sql`BOOL_OR(v."price" >= ${query.min_price} AND v."price" <= ${query.max_price})`,
    );
  } else if (query.min_price !== undefined) {
    havingConditions.push(Prisma.sql`BOOL_OR(v."price" >= ${query.min_price})`);
  } else if (query.max_price !== undefined) {
    havingConditions.push(Prisma.sql`BOOL_OR(v."price" <= ${query.max_price})`);
  }

  if (query.collection === "best_sellers") {
    havingConditions.push(Prisma.sql`SUM(v."sold_count") > 0`);
  }

  const whereClause = Prisma.join(whereConditions, " AND ");
  const havingClause =
    havingConditions.length > 0
      ? Prisma.sql`HAVING ${Prisma.join(havingConditions, " AND ")}`
      : Prisma.empty;
  const orderByClause = getOrderBySql(query.sort);

  const filteredCardsCte = Prisma.sql`
    WITH filtered_cards AS (
      SELECT
        p."id" AS "product_id",
        p."slug" AS "slug",
        p."name" AS "name",
        v."color" AS "color",
        c."name" AS "category_name",
        c."slug" AS "category_slug",
        p."published_at" AS "published_at",
        MIN(v."price") AS "price_min",
        MAX(v."price") AS "price_max",
        COALESCE(SUM(v."stock"), 0) AS "total_stock",
        COALESCE(SUM(v."sold_count"), 0) AS "total_sold",
        COALESCE(
          ARRAY_AGG(DISTINCT v."size") FILTER (WHERE v."size" IS NOT NULL AND v."stock" > 0),
          ARRAY[]::text[]
        ) AS "available_sizes"
      FROM "Product" p
      INNER JOIN "Category" c ON c."id" = p."category_id"
      INNER JOIN "ProductVariant" v ON v."product_id" = p."id"
      WHERE ${whereClause}
      GROUP BY
        p."id",
        p."slug",
        p."name",
        v."color",
        c."name",
        c."slug",
        p."published_at"
      ${havingClause}
    )
  `;

  const rows = await prisma.$queryRaw<RawCatalogCardQueryRow[]>`
    ${filteredCardsCte}
    SELECT
      fc."product_id",
      fc."slug",
      fc."name",
      fc."color",
      fc."category_name",
      fc."category_slug",
      COALESCE(
        (
          SELECT pi."url"
          FROM "ProductImage" pi
          WHERE pi."product_id" = fc."product_id"
            AND fc."color" IS NOT NULL
            AND pi."color" = fc."color"
          ORDER BY pi."is_primary" DESC, pi."sort_order" ASC, pi."created_at" ASC
          LIMIT 1
        ),
        (
          SELECT pi."url"
          FROM "ProductImage" pi
          WHERE pi."product_id" = fc."product_id"
          ORDER BY pi."is_primary" DESC, pi."sort_order" ASC, pi."created_at" ASC
          LIMIT 1
        ),
        ''
      ) AS "thumbnail_url",
      fc."price_min",
      fc."price_max",
      fc."available_sizes",
      fc."total_stock",
      fc."published_at",
      fc."total_sold",
      COUNT(*) OVER()::int AS "total_count"
    FROM filtered_cards fc
    ORDER BY ${orderByClause}
    LIMIT ${query.limit}
    OFFSET ${skip}
  `;

  let total = rows[0]?.total_count ?? 0;

  // Jika user meminta halaman di luar jangkauan (misal page=99), tetap hitung total item sah
  if (rows.length === 0 && query.page > 1) {
    const countRows = await prisma.$queryRaw<Array<{ total: number }>>`
      ${filteredCardsCte}
      SELECT COUNT(*)::int AS "total"
      FROM filtered_cards
    `;
    total = countRows[0]?.total ?? 0;
  }

  const items = rows.map((row) => {
    const cardRow: CatalogProductCardRow = {
      productId: row.product_id,
      slug: row.slug,
      name: row.name,
      color: row.color,
      categoryName: row.category_name,
      categorySlug: row.category_slug,
      thumbnailUrl: row.thumbnail_url,
      priceMin: Number(String(row.price_min)),
      priceMax: Number(String(row.price_max)),
      availableSizes: sortApparelSizes(row.available_sizes ?? []),
      totalStock: Number(row.total_stock),
      publishedAt: row.published_at,
      totalSold: Number(row.total_sold),
    };

    return toCatalogProductCardItem(cardRow, now);
  });

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      total_pages: total === 0 ? 0 : Math.ceil(total / query.limit),
    },
  };
}

// ─── GET /api/v1/catalog/products/:slug (PDP — BR-CAT-01, 02, 09, 15, 16) ─

export async function getCatalogProductDetailService(
  slug: string,
): Promise<CatalogProductDetailResponse> {
  const product = await prisma.product.findFirst({
    where: {
      slug,
      status: "ACTIVE",
      deletedAt: null,
      categoryId: { not: null },
    },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      publishedAt: true,
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
      variants: {
        where: { deletedAt: null },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        select: {
          id: true,
          sku: true,
          color: true,
          size: true,
          price: true,
          stock: true,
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
          color: true,
          url: true,
          isPrimary: true,
          sortOrder: true,
        },
      },
    },
  });

  if (!product || !product.category || product.variants.length === 0) {
    throw CatalogErrors.productNotFound();
  }

  const fallbackThumbnailUrl = product.images[0]?.url ?? "";

  // Kumpulkan sibling colors beserta total stok per warna secara deterministik
  const stockByColor = new Map<string | null, number>();
  for (const variant of product.variants) {
    const currentStock = stockByColor.get(variant.color) ?? 0;
    stockByColor.set(variant.color, currentStock + variant.stock);
  }

  const colors: CatalogColorOption[] = Array.from(stockByColor.entries()).map(
    ([color, totalStock]) => {
      const colorImage =
        color !== null
          ? product.images.find((img) => img.color === color)
          : undefined;

      return {
        color,
        thumbnail_url: colorImage?.url ?? fallbackThumbnailUrl,
        is_sold_out: totalStock <= 0,
      };
    },
  );

  return toCatalogProductDetailResponse({
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    publishedAt: product.publishedAt,
    category: {
      name: product.category.name,
      slug: product.category.slug,
    },
    colors,
    images: product.images,
    variants: product.variants,
  });
}