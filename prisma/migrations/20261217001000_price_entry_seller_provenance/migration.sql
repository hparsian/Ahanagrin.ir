-- Existing history is not relabelled; its currency/origin may be unknown.
ALTER TABLE "PriceEntry" ADD COLUMN "origin" TEXT, ADD COLUMN "currency" TEXT;
