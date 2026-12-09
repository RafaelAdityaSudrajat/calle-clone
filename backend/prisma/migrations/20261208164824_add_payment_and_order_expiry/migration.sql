/*
  Warnings:

  - Added the required column `expiresAt` to the `Order` table without a default value.
    Handled safely with nullable → backfill → SET NOT NULL.
*/

-- CreateEnum
CREATE TYPE "PaymentAttemptStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('VIRTUAL_ACCOUNT_BCA', 'VIRTUAL_ACCOUNT_MANDIRI', 'QRIS', 'EWALLET_GOPAY');

-- DropIndex
DROP INDEX "Order_userId_idx";
DROP INDEX "Order_userId_status_createdAt_idx";

-- AlterTable: add cancel fields (nullable)
ALTER TABLE "Order"
  ADD COLUMN "cancelReason" TEXT,
  ADD COLUMN "cancelledAt" TIMESTAMP(3);

-- AlterTable: add expiresAt as NULLABLE first
ALTER TABLE "Order" ADD COLUMN "expiresAt" TIMESTAMP(3);

-- Backfill: existing orders get expiresAt = createdAt + 1 hour
UPDATE "Order"
SET "expiresAt" = "createdAt" + INTERVAL '1 hour'
WHERE "expiresAt" IS NULL;

-- Enforce NOT NULL to match schema.prisma
ALTER TABLE "Order" ALTER COLUMN "expiresAt" SET NOT NULL;

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'SIMULATOR',
    "method" "PaymentMethod" NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "status" "PaymentAttemptStatus" NOT NULL DEFAULT 'PENDING',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "rawWebhookPayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Payment_referenceCode_key" ON "Payment"("referenceCode");

-- CreateIndex
CREATE INDEX "Payment_orderId_idx" ON "Payment"("orderId");

-- CreateIndex
CREATE INDEX "Payment_status_expiresAt_idx" ON "Payment"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "Order_userId_createdAt_idx" ON "Order"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Order_status_expiresAt_idx" ON "Order"("status", "expiresAt");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;