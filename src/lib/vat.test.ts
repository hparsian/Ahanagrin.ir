import { describe, expect, it } from "vitest";
import { addVat, removeVat, VAT_PERCENT, VAT_RATE } from "./vat";
import {
  AUTO_MARKET_SOURCE,
  isMarketPriceSource,
  MARKET_SERIES_LABEL,
  MARKET_SOURCE,
} from "./market-price-labels";

describe("VAT 10% helpers", () => {
  it("uses the Iranian 10% VAT rate", () => {
    expect(VAT_RATE).toBe(0.1);
    expect(VAT_PERCENT).toBe(10);
  });

  it("adds VAT to the without-tax base price", () => {
    expect(addVat(100_000)).toBe(110_000);
    expect(addVat(170_000)).toBe(187_000);
    expect(addVat(123_456)).toBe(135_802);
  });

  it("removes VAT from a tax-included source price", () => {
    expect(removeVat(110_000)).toBe(100_000);
    expect(removeVat(187_000)).toBe(170_000);
    expect(removeVat(165_000)).toBe(150_000);
  });

  it("round-trips common prices within one toman of rounding", () => {
    for (const net of [150_000, 173_500, 1_250_000, 14_800_000]) {
      expect(Math.abs(removeVat(addVat(net)) - net)).toBeLessThanOrEqual(1);
    }
  });
});

describe("VAT switch applies only to market prices", () => {
  it("accepts both automatic and admin-reviewed market prices", () => {
    expect(isMarketPriceSource(AUTO_MARKET_SOURCE)).toBe(true);
    expect(isMarketPriceSource(MARKET_SOURCE)).toBe(true);
  });

  it("rejects manual seller prices and empty sources", () => {
    expect(isMarketPriceSource("واحد فروش آهن آگرین")).toBe(false);
    expect(isMarketPriceSource("تأمین‌کننده دیگر")).toBe(false);
    expect(isMarketPriceSource(null)).toBe(false);
    expect(isMarketPriceSource(undefined)).toBe(false);
    expect(isMarketPriceSource("")).toBe(false);
  });

  it("uses one continuous series label for market chart history", () => {
    expect(MARKET_SERIES_LABEL).toContain("بازار");
    expect(MARKET_SERIES_LABEL).not.toBe(MARKET_SOURCE);
  });
});
