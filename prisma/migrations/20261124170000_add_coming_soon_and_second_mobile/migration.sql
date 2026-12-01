ALTER TABLE "SiteSetting"
ADD COLUMN "mobile2" TEXT,
ADD COLUMN "whatsapp2" TEXT,
ADD COLUMN "comingSoonEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "comingSoonMessage" TEXT;
