import { describe, expect, it } from "vitest";
import { comparablePublicationKey, detectDeliveryLocation, detectTaxStatus } from "@/lib/price-bot";

describe("public price matching", () => {
  const target = {
    id: "p", slug: "p", name: "قوطی پروفیل ۴۰×۴۰ ضخامت ۲ میل",
    thicknessMm: 2, lengthMm: 6000, manufacturer: "سپاهان", standard: "EN 10219",
  };
  const full = "قوطی پروفیل 40x40 ضخامت 2 میل 6 متری سپاهان EN 10219";
  it("only accepts profile observations with explicit matching measurements, factory and standard", () => {
    expect(comparablePublicationKey(full, target)).not.toBeNull();
    for (const bad of [
      full.replace("6 متری", ""), full.replace("6 متری", "12 متری"),
      full.replace("سپاهان", "تهران شرق"), full.replace("سپاهان", ""),
      full.replace("EN 10219", ""), full.replace("ضخامت 2 میل", "ضخامت 1.5 میل"),
      full.replace("40x40", "30x40"),
    ]) expect(comparablePublicationKey(bad, target), bad).toBeNull();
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
