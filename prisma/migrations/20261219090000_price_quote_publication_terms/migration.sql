-- Old rows remain proposals only; no inferred backfill.
ALTER TABLE "PriceQuote"
  ADD COLUMN "observedBasis" TEXT,
  ADD COLUMN "observedTax" TEXT,
  ADD COLUMN "observedDelivery" TEXT;
