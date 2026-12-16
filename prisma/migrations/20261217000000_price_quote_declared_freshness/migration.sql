-- Existing rows have no verified source date; do not backfill from fetchedAt.
ALTER TABLE "PriceQuote"
  ADD COLUMN "declaredAt" TIMESTAMP(3),
  ADD COLUMN "declaredDateOnly" BOOLEAN NOT NULL DEFAULT false;
