-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN     "priceSnapshot" JSONB,
ADD COLUMN     "specsSnapshot" JSONB,
ADD COLUMN     "variantId" TEXT;

-- AlterTable
ALTER TABLE "PriceEntry" ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "variantId" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "priceExpiresAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "displayTitle" TEXT NOT NULL,
    "manufacturer" TEXT,
    "standard" TEXT,
    "dimensions" TEXT,
    "thicknessMm" DECIMAL(8,2),
    "lengthMm" DECIMAL(10,2),
    "widthMm" DECIMAL(10,2),
    "unitWeightKg" DECIMAL(10,3),
    "unitOfSale" TEXT NOT NULL DEFAULT 'شاخه',
    "availability" "AvailabilityStatus" NOT NULL DEFAULT 'UNKNOWN',
    "priceMode" "PriceMode" NOT NULL DEFAULT 'QUOTE',
    "priceAmount" DECIMAL(14,0),
    "priceUnit" TEXT,
    "priceUpdatedAt" TIMESTAMP(3),
    "priceExpiresAt" TIMESTAMP(3),
    "priceSource" TEXT,
    "pricePublished" BOOLEAN NOT NULL DEFAULT false,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "specs" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VariantSpecValue" (
    "id" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "specFieldId" TEXT,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "unit" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "VariantSpecValue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_sku_key" ON "ProductVariant"("sku");

-- CreateIndex
CREATE INDEX "ProductVariant_productId_isActive_sortOrder_idx" ON "ProductVariant"("productId", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "VariantSpecValue_variantId_sortOrder_idx" ON "VariantSpecValue"("variantId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "VariantSpecValue_variantId_key_key" ON "VariantSpecValue"("variantId", "key");

-- CreateIndex
CREATE INDEX "PriceEntry_variantId_published_effectiveAt_idx" ON "PriceEntry"("variantId", "published", "effectiveAt");

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantSpecValue" ADD CONSTRAINT "VariantSpecValue_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantSpecValue" ADD CONSTRAINT "VariantSpecValue_specFieldId_fkey" FOREIGN KEY ("specFieldId") REFERENCES "SpecificationField"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceEntry" ADD CONSTRAINT "PriceEntry_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
