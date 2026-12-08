-- CreateEnum
CREATE TYPE "QuoteStatus" AS ENUM ('PENDING', 'APPLIED', 'IGNORED');

-- CreateTable
CREATE TABLE "PriceSource" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastRunAt" TIMESTAMP(3),
    "lastError" TEXT,
    "lastCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PriceSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceQuote" (
    "id" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "productId" TEXT,
    "variantId" TEXT,
    "rawLabel" TEXT NOT NULL,
    "amount" DECIMAL(14,0) NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'تومان',
    "matchScore" INTEGER NOT NULL DEFAULT 0,
    "status" "QuoteStatus" NOT NULL DEFAULT 'PENDING',
    "batchId" TEXT NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "appliedAt" TIMESTAMP(3),

    CONSTRAINT "PriceQuote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PriceSource_url_key" ON "PriceSource"("url");
CREATE INDEX "PriceSource_isActive_idx" ON "PriceSource"("isActive");
CREATE INDEX "PriceQuote_status_fetchedAt_idx" ON "PriceQuote"("status", "fetchedAt");
CREATE INDEX "PriceQuote_productId_idx" ON "PriceQuote"("productId");
CREATE INDEX "PriceQuote_sourceId_idx" ON "PriceQuote"("sourceId");

-- AddForeignKey
ALTER TABLE "PriceQuote" ADD CONSTRAINT "PriceQuote_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "PriceSource"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PriceQuote" ADD CONSTRAINT "PriceQuote_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PriceQuote" ADD CONSTRAINT "PriceQuote_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
