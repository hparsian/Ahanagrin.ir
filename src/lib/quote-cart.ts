export const QUOTE_CART_STORAGE_KEY = "ahanagrin_quote_cart_v1";
export const MAX_QUOTE_CART_ITEMS = 25;

export type QuoteCartItem = {
  key: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantId?: string | null;
  variantTitle?: string | null;
  specsText?: string | null;
  quantity: number;
  unit: string;
};

export function makeQuoteCartKey(productId: string, variantId?: string | null): string {
  return variantId ? `${productId}::${variantId}` : productId;
}

export function sanitizeQuoteCartQty(qty: number): number {
  if (!Number.isFinite(qty) || qty <= 0) return 1;
  return Math.min(1_000_000, Math.round(qty));
}

export function upsertQuoteCartItem(
  items: readonly QuoteCartItem[],
  incoming: Omit<QuoteCartItem, "key" | "quantity"> & { quantity?: number },
): QuoteCartItem[] {
  const key = makeQuoteCartKey(incoming.productId, incoming.variantId);
  const addQty = sanitizeQuoteCartQty(incoming.quantity ?? 1);
  const existingIdx = items.findIndex((item) => item.key === key);

  if (existingIdx >= 0) {
    return items.map((item, idx) =>
      idx === existingIdx
        ? {
            ...item,
            quantity: sanitizeQuoteCartQty(item.quantity + addQty),
            unit: incoming.unit || item.unit,
            specsText: incoming.specsText ?? item.specsText,
          }
        : item,
    );
  }

  const next: QuoteCartItem = {
    key,
    productId: incoming.productId,
    productSlug: incoming.productSlug,
    productName: incoming.productName,
    variantId: incoming.variantId ?? null,
    variantTitle: incoming.variantTitle ?? null,
    specsText: incoming.specsText ?? null,
    quantity: addQty,
    unit: incoming.unit || "شاخه",
  };

  return [...items.slice(-(MAX_QUOTE_CART_ITEMS - 1)), next];
}

export function updateQuoteCartItemQty(
  items: readonly QuoteCartItem[],
  key: string,
  quantity: number,
): QuoteCartItem[] {
  const safeQty = sanitizeQuoteCartQty(quantity);
  return items.map((item) => (item.key === key ? { ...item, quantity: safeQty } : item));
}

export function removeQuoteCartItem(items: readonly QuoteCartItem[], key: string): QuoteCartItem[] {
  return items.filter((item) => item.key !== key);
}

export function parseQuoteCartJson(raw: string | null): QuoteCartItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: QuoteCartItem[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") continue;
      const productId = typeof entry.productId === "string" ? entry.productId.trim() : "";
      const productSlug = typeof entry.productSlug === "string" ? entry.productSlug.trim() : "";
      const productName = typeof entry.productName === "string" ? entry.productName.trim() : "";
      if (!productId || !productSlug || !productName) continue;
      const variantId = typeof entry.variantId === "string" && entry.variantId.trim() ? entry.variantId.trim() : null;
      const key = makeQuoteCartKey(productId, variantId);
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({
        key,
        productId,
        productSlug,
        productName: productName.slice(0, 180),
        variantId,
        variantTitle:
          typeof entry.variantTitle === "string" && entry.variantTitle.trim()
            ? entry.variantTitle.trim().slice(0, 160)
            : null,
        specsText:
          typeof entry.specsText === "string" && entry.specsText.trim()
            ? entry.specsText.trim().slice(0, 240)
            : null,
        quantity: sanitizeQuoteCartQty(Number(entry.quantity)),
        unit: typeof entry.unit === "string" && entry.unit.trim() ? entry.unit.trim().slice(0, 30) : "شاخه",
      });
      if (result.length >= MAX_QUOTE_CART_ITEMS) break;
    }
    return result;
  } catch {
    return [];
  }
}

export function formatQuoteCartSummary(items: readonly QuoteCartItem[]): string {
  if (!items.length) return "";
  const lines = items.map((item, idx) => {
    const title = item.variantTitle ? `${item.productName} (${item.variantTitle})` : item.productName;
    const specs = item.specsText ? ` — ${item.specsText}` : "";
    return `${idx + 1}. ${title}${specs} | مقدار: ${item.quantity} ${item.unit}`;
  });
  return `لیست استعلام قیمت (${items.length} قلم):\n${lines.join("\n")}`;
}

export function buildQuoteCartWhatsAppHref(baseWhatsAppHref: string | null, items: readonly QuoteCartItem[]): string | null {
  if (!baseWhatsAppHref || !items.length) return null;
  try {
    const url = new URL(baseWhatsAppHref);
    const message = `سلام، درخواست استعلام قیمت برای این اقلام از آهن آگرین دارم:\n${formatQuoteCartSummary(items)}`;
    return `${url.origin}${url.pathname}?text=${encodeURIComponent(message)}`;
  } catch {
    return null;
  }
}
