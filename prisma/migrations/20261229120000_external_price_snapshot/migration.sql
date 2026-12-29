-- برداشت روزانهٔ قیمت ترب که با مرورگر خوانده و در پنل ثبت می‌شود.
CREATE TABLE "ExternalPriceSnapshot" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "itemCount" INTEGER NOT NULL DEFAULT 0,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExternalPriceSnapshot_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ExternalPriceSnapshot_source_createdAt_idx" ON "ExternalPriceSnapshot"("source", "createdAt");
