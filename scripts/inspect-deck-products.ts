import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const TARGET_SLUGS = ["ورق-عرشه-فولادی", "گل-میخ-عرشه-فولادی"] as const;

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is required.");
    process.exitCode = 1;
    await prisma.$disconnect();
    return;
  }

  const category = await prisma.category.findUnique({
    where: { slug: "ورق-گالوانیزه" },
    select: { id: true, slug: true, name: true, isActive: true },
  });
  console.log("CATEGORY:", category);

  for (const slug of TARGET_SLUGS) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { sortOrder: "asc" } },
      },
    });
    console.log(`\nPRODUCT ${slug}:`, product ? "FOUND" : "MISSING");
    if (product) {
      console.log("  id:", product.id);
      console.log("  name:", product.name);
      console.log("  category:", product.category.slug);
      console.log("  isActive:", product.isActive);
      console.log("  availability:", product.availability);
      console.log("  priceMode:", product.priceMode);
      console.log("  pricePublished:", product.pricePublished);
      console.log("  images:", product.images.length);
      console.log("  variants:", product.variants.length);
    }
  }

  const similar = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: "عرشه" } },
        { name: { contains: "گل میخ" } },
        { slug: { contains: "عرشه" } },
        { slug: { contains: "گل-میخ" } },
      ],
    },
    select: { id: true, slug: true, name: true, isActive: true },
  });
  console.log("\nSIMILAR PRODUCTS:", similar.length);
  for (const p of similar) console.log(" ", p.slug, "|", p.name, "| active:", p.isActive);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("Inspection failed:", e);
  process.exit(1);
});