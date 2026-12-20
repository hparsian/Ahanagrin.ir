import { describe, expect, it } from "vitest";
import { comparablePublicationKey, detectDeliveryLocation, detectTaxStatus } from "@/lib/price-bot";

describe("public price matching", () => {
  const target = {
    id: "p", slug: "p", name: "قوطی پروفیل ۴۰×۴۰ ضخامت ۲ میل",
    thicknessMm: 2, lengthMm: 6000, manufacturer: "سپاهان", standard: "EN 10219",
  };
  const full = "قوطی پروفیل 40x40 ضخامت 2 میل 6 متری سپاهان EN 10219";
  it("accepts profile observations with explicit matching measurements and factory", () => {
    expect(comparablePublicationKey(full, target)).not.toBeNull();
    // Catalogue standard code is not always printed in market tables.
    expect(comparablePublicationKey(full.replace("EN 10219", ""), target)).not.toBeNull();
    // Missing length is accepted only for the standard 6 m profile/branch (AhanPrice/Ahan100 tables omit it);
    // a 12 m catalogue branch still needs an explicit matching length.
    expect(comparablePublicationKey(full.replace("6 متری", ""), target)).not.toBeNull();
    expect(comparablePublicationKey(full.replace("6 متری", ""), { ...target, lengthMm: 12000 })).toBeNull();
    // A source that omits the factory column is now allowed to join a named-factory product.
    expect(comparablePublicationKey(full.replace("سپاهان", ""), target)).not.toBeNull();
    for (const bad of [
      full.replace("6 متری", "12 متری"),
      full.replace("سپاهان", "تهران شرق"),
      full.replace("EN 10219", "ST52"), full.replace("ضخامت 2 میل", "ضخامت 1.5 میل"),
      full.replace("40x40", "30x40"),
    ]) expect(comparablePublicationKey(bad, target), bad).toBeNull();
  });
  it("groups generic catalogue products without a factory separately from named factories", () => {
    const generic = { id: "g", slug: "g", name: "قوطی پروفیل ۴۰×۴۰ ضخامت ۲", thicknessMm: 2, lengthMm: 6000 };
    const withFactory = "پروفیل 40x40 ضخامت 2 میل تهران شاخه 6 متری";
    const mobarakeh = "پروفیل 40x40 ضخامت 2 میل مبارکه شاخه 6 متری";
    const keyA = comparablePublicationKey(withFactory, generic);
    const keyB = comparablePublicationKey(mobarakeh, generic);
    expect(keyA).not.toBeNull();
    expect(keyB).not.toBeNull();
    expect(keyA).not.toBe(keyB);
  });
  it("doesn't read 'not including' as tax included", () => {
    expect(detectTaxStatus("غیرشامل ارزش افزوده")).toBe("EXCLUDED");
    expect(detectTaxStatus("با احتساب ارزش افزوده")).toBe("INCLUDED");
  });
  it("does not mistake a factory brand with Tehran in its name for warehouse delivery", () => {
    expect(detectDeliveryLocation("تهران شرق")).toBe("UNKNOWN");
    expect(detectDeliveryLocation("تهران شرق درب کارخانه")).toBe("FACTORY");
    expect(detectDeliveryLocation("انبار تهران")).toBe("TEHRAN_WAREHOUSE");
  });
});
