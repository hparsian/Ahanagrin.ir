import { describe, expect, it } from "vitest";
import { FALLBACK_SETTINGS, normalizeSearchConsoleToken } from "./settings";

describe("normalizeSearchConsoleToken", () => {
  const token = "qdtLZFM0Di4PykpyuzM9ufgXnmiI0mvFiBFVEDAH-6c";

  it("extracts token from google-site-verification= prefix", () => {
    expect(normalizeSearchConsoleToken(`google-site-verification=${token}`)).toBe(token);
  });

  it("extracts token from full HTML meta tag", () => {
    expect(
      normalizeSearchConsoleToken(`<meta name="google-site-verification" content="${token}" />`),
    ).toBe(token);
  });

  it("preserves raw token and trims whitespace", () => {
    expect(normalizeSearchConsoleToken(`  ${token}  `)).toBe(token);
  });

  it("returns null for empty inputs", () => {
    expect(normalizeSearchConsoleToken("")).toBeNull();
    expect(normalizeSearchConsoleToken("   ")).toBeNull();
    expect(normalizeSearchConsoleToken(null)).toBeNull();
  });

  it("exposes clean token in FALLBACK_SETTINGS", () => {
    expect(FALLBACK_SETTINGS.searchConsoleVerification).toBe(token);
  });
});
