import { prisma } from "@/lib/db";
import { toEnglishDigits } from "@/lib/format";

export type TorobPasteItem = { name1: string; price: number };

/** سقف ردیف‌های هر برداشت */
const MAX_ITEMS = 1_000;

/**
 * متن چسبانده‌شده در پنل: هر خط «عنوان آگهی | قیمت». خط‌های خالی، سرتیترهای «#» و
 * ردیف‌های بی‌قیمت یا ناموجود کنار گذاشته می‌شوند.
 */
export function parseTorobPaste(text: string): TorobPasteItem[] {
  const out: TorobPasteItem[] = [];
  const seen = new Set<string>();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const cut = line.lastIndexOf("|");
    if (cut <= 0) continue;
    const name1 = line.slice(0, cut).replace(/\s+/g, " ").trim().slice(0, 300);
    const rawPrice = line.slice(cut + 1);
    if (!name1 || /ناموجود/.test(rawPrice)) continue;
    const digits = toEnglishDigits(rawPrice).replace(/[^\d]/g, "");
    const price = digits ? Number(digits) : NaN;
    if (!Number.isSafeInteger(price) || price <= 0) continue;
    const key = `${name1}|${price}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name1, price });
    if (out.length >= MAX_ITEMS) break;
  }
  return out;
}

export async function saveTorobSnapshot(items: TorobPasteItem[], createdById: string | null) {
  return prisma.externalPriceSnapshot.create({
    data: { source: "torob", body: JSON.stringify({ results: items }), itemCount: items.length, createdById },
    select: { id: true, itemCount: true, createdAt: true },
  });
}

export async function latestTorobSnapshots(take = 5) {
  return prisma.externalPriceSnapshot.findMany({
    where: { source: "torob" },
    orderBy: { createdAt: "desc" },
    take,
    select: { id: true, itemCount: true, createdAt: true },
  });
}
