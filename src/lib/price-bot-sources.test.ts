import { describe, expect, it } from "vitest";
import { DEFAULT_PRICE_SOURCES, DEPRECATED_DEFAULT_SOURCE_URLS, PRIORITY_PRICE_SOURCES } from "./price-bot-sources";
import { extractQuotes, parserFor } from "./price-bot";

describe("price source registry", () => {
  it("uses exact priority URLs with dedicated parsers, without unretiring old URLs", () => {
    const urls = DEFAULT_PRICE_SOURCES.map((source) => source.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.slice(0, PRIORITY_PRICE_SOURCES.length)).toEqual(PRIORITY_PRICE_SOURCES.map((s) => s.url));
    for (const url of urls) expect(DEPRECATED_DEFAULT_SOURCE_URLS).not.toContain(url);
    for (const { url } of PRIORITY_PRICE_SOURCES) expect(parserFor(url)).not.toBe(extractQuotes);
  });
});
