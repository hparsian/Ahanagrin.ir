import { describe, expect, it } from "vitest";
import { getPurchaseIntent, resolvePurchaseCopy, reviewPurchaseFaq, sheetCatalogGuide } from "./purchase-intent";

const tracked = ["پروفیل-سبک", "قیمت-ورق-فولادی", "قیمت-ورق-سیاه", "ورق-روغنی", "ورق-گالوانیزه"];

describe("purchase-intent landing text", () => {
  it.each(tracked)("makes the reviewed default clearer for %s but does not rename its URL", (slug) => {
    const intent = getPurchaseIntent(slug)!;
    const input = { ...intent.before, slug };
    expect(resolvePurchaseCopy(input)).toEqual({ ...intent.after, slug });
    expect(resolvePurchaseCopy(input)).not.toBe(input);
    expect(intent.after.metaTitle).toContain("استعلام");
    expect(intent.after.metaDescription).not.toContain("نمودار");
  });

  it("frames Shadabad as a price comparison, not guaranteed fulfillment", () => {
    const slug = "پروفیل-سبک";
    const intent = getPurchaseIntent(slug)!;
    const updated = resolvePurchaseCopy({ ...intent.before, slug });
    expect(updated.metaTitle).toContain("شادآباد");
    expect(updated.metaDescription).toContain("مقایسه قیمت");
    expect(updated.metaDescription).not.toContain("تحویل انبار");
    expect(intent.lead).toContain("محل بارگیری را برای همان سفارش استعلام کنید");
  });

  it("preserves individually edited fields and unrelated pages", () => {
    const slug = "پروفیل-سبک";
    const intent = getPurchaseIntent(slug)!;
    const input = { ...intent.before, slug, metaTitle: "عنوان ویرایش‌شده در پنل" };
    expect(resolvePurchaseCopy(input)).toEqual({ ...intent.after, slug, metaTitle: input.metaTitle });
    expect(resolvePurchaseCopy({ ...input, slug: "پروفیل-مبلی" }).metaDescription).toBe(intent.before.metaDescription);
  });

  it("qualifies the known Shadabad offer claim without removing the question", () => {
    const items = [{ question: "تحویل از شادآباد؟", answer: "بله؛ در آهن آگرین امکان استعلام و تأمین شاخه‌ای از انبار شادآباد تهران و همچنین ارسال تناژ بالا به اصفهان، تبریز و سایر شهرها وجود دارد." }];
    expect(reviewPurchaseFaq("پروفیل-سبک", items)[0]).toMatchObject({
      question: items[0].question,
      answer: expect.stringContaining("محل بارگیری"),
    });
    expect(reviewPurchaseFaq("پروفیل-مبلی", items)).toEqual(items);
  });

  it.each(["قیمت-ورق-فولادی", "قیمت-ورق-سیاه"])("links %s to the pickled sheet buying guide once", (slug) => {
    const links = getPurchaseIntent(slug)!.related.filter((link) => link.slug === "ورق-اسیدشویی");
    expect(links).toHaveLength(1);
    expect(links[0].label).toContain("ورق اسیدشویی");
  });

  it("links each catalog family to a distinct existing guide, not a duplicate price page", () => {
    expect([...sheetCatalogGuide.values()].map(({ slug }) => slug)).toEqual(tracked.slice(2));
  });
});