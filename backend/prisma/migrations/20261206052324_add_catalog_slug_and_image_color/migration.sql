/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `Product` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `Product` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable: tambahkan kolom slug sebagai NULLABLE dulu
ALTER TABLE "Product" ADD COLUMN     "published_at" TIMESTAMP(3),
ADD COLUMN     "slug" VARCHAR(220);

-- AlterTable
ALTER TABLE "ProductImage" ADD COLUMN     "color" VARCHAR(50);

-- AlterTable
ALTER TABLE "ProductVariant" ADD COLUMN     "sold_count" INTEGER NOT NULL DEFAULT 0;

-- ============================================================
-- ISI SLUG UNTUK DATA LAMA (sebelum diubah jadi NOT NULL)
-- ============================================================
UPDATE "Product"
SET "slug" = LEFT(
                LOWER(REGEXP_REPLACE("name", '[^a-zA-Z0-9]+', '-', 'g')),
                200
             ) || '-' || LEFT("id", 6)
WHERE "slug" IS NULL;

-- Ubah kolom slug menjadi NOT NULL setelah semua baris terisi
ALTER TABLE "Product" ALTER COLUMN "slug" SET NOT NULL;

-- ============================================================
-- INDEX (dibuat SETELAH slug terisi & NOT NULL)
-- ============================================================
-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE INDEX "Product_status_deleted_at_category_id_published_at_idx" ON "Product"("status", "deleted_at", "category_id", "published_at" DESC);

-- CreateIndex
CREATE INDEX "ProductImage_product_id_color_is_primary_sort_order_idx" ON "ProductImage"("product_id", "color", "is_primary", "sort_order");

-- CreateIndex
CREATE INDEX "ProductVariant_product_id_color_deleted_at_idx" ON "ProductVariant"("product_id", "color", "deleted_at");