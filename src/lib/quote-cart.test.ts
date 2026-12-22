import { describe, expect, it } from "vitest";
import {
  buildQuoteCartWhatsAppHref,
  formatQuoteCartSummary,
  MAX_QUOTE_CART_ITEMS,
  parseQuoteCartJson,
  removeQuoteCartItem,
  updateQuoteCartItemQty,
  upsertQuoteCartItem,
} from "./quote-cart";

describe("quote-cart helpers (سبد استعلام چندقلمی)", () => {
  it("اقلام را اضافه، تجمیع، ویرایش و حذف می‌کند", () => {
    const base = upsertQuoteCartItem([], {
      productId: "p1",
      productSlug: "box-40x40",
      productName: "قوطی پروفیل ۴۰×۴۰",
      variantId: "v1",
      variantTitle: "ضخامت ۲",
      specsText: "۶ متری",
      unit: "شاخه",
      quantity: 5,
    });
    expect(base).toHaveLength(1);
    expect(base[0].key).toBe("p1::v1");
    expect(base[0].quantity).toBe(5);

    const merged = upsertQuoteCartItem(base, {
      productId: "p1",
      productSlug: "box-40x40",
      productName: "قوطی پروفیل ۴۰×۴۰",
      variantId: "v1",
      unit: "شاخه",
      quantity: 3,
    });
    expect(merged).toHaveLength(1);
    expect(merged[0].quantity).toBe(8);

    const updated = updateQuoteCartItemQty(merged, "p1::v1", 20);
    expect(updated[0].quantity).toBe(20);

    const removed = removeQuoteCartItem(updated, "p1::v1");
    expect(removed).toHaveLength(0);
  });

  it("دادهٔ خراب یا تکراری localStorage را ایمن پالایش می‌کند", () => {
    expect(parseQuoteCartJson("not-json")).toEqual([]);
    expect(parseQuoteCartJson("{}")).toEqual([]);
    const parsed = parseQuoteCartJson(
      JSON.stringify([
        { productId: "p1", productSlug: "s1", productName: "ورق سیاه", quantity: -4, unit: "برگ" },
        { productId: "p1", productSlug: "s1", productName: "ورق سیاه تکراری", quantity: 9, unit: "برگ" },
        { productId: "", productSlug: "bad", productName: "نامعتبر" },
      ]),
    );
    expect(parsed).toHaveLength(1);
    expect(parsed[0].quantity).toBe(1);
  });

  it("سقف مجاز اقلام را رعایت می‌کند و خلاصه و لینک واتس‌اپ می‌سازد", () => {
    let list = upsertQuoteCartItem([], {
      productId: "p0",
      productSlug: "s0",
      productName: "محصول ۰",
      unit: "شاخه",
    });
    for (let i = 1; i <= MAX_QUOTE_CART_ITEMS + 3; i++) {
      list = upsertQuoteCartItem(list, {
        productId: `p${i}`,
        productSlug: `s${i}`,
        productName: `محصول ${i}`,
        unit: "شاخه",
      });
    }
    expect(list).toHaveLength(MAX_QUOTE_CART_ITEMS);

    const summary = formatQuoteCartSummary(list.slice(0, 2));
    expect(summary).toContain("لیست استعلام قیمت (2 قلم):");
    expect(summary).toContain("1.");
    expect(summary).toContain("2.");

    const wa = buildQuoteCartWhatsAppHref("https://wa.me/989375958151?text=old", list.slice(0, 1));
    expect(wa).toContain("https://wa.me/989375958151?text=");
    expect(decodeURIComponent(wa ?? "")).toContain("آهن آگرین");
  });
});
