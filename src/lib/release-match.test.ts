import { describe, expect, it } from "vitest";
import { matchesRelease } from "../../scripts/smoke.mjs";

const COMMIT = "1f0c0d3b9a8e7f6d5c4b3a29180706f5e4d3c2b1";
const OTHER_COMMIT = "abb0004aabbccddeeff00112233445566778899aa";
const TREE = "3c1f5d7a9b0c2e4f6a8b1d3c5e7f9a0b2c4d6e8f";
const OTHER_TREE = "5e7f9a0b2c4d6e8f3c1f5d7a9b0c2e4f6a8b1d3c";

describe("matchesRelease", () => {
  it("کامیت یکسان را می‌پذیرد (fast-forward merge)", () => {
    expect(matchesRelease({ commit: COMMIT, sourceTree: TREE }, { commit: COMMIT, tree: TREE })).toEqual({
      ok: true,
      basis: "commit",
    });
  });

  it("کامیت کوتاه (۷ رقم) را هم می‌پذیرد", () => {
    expect(matchesRelease({ commit: COMMIT, sourceTree: "" }, { commit: COMMIT.slice(0, 7), tree: "" }).ok).toBe(true);
  });

  it("با merge commit یا squash، کامیت متفاوت ولی درخت یکسان پذیرفته می‌شود", () => {
    expect(matchesRelease({ commit: OTHER_COMMIT, sourceTree: TREE }, { commit: COMMIT, tree: TREE })).toEqual({
      ok: true,
      basis: "tree",
    });
  });

  it("محتوای آزموده‌نشده را رد می‌کند", () => {
    expect(
      matchesRelease({ commit: OTHER_COMMIT, sourceTree: OTHER_TREE }, { commit: COMMIT, tree: TREE }),
    ).toEqual({ ok: false, basis: null });
  });

  it("کامیت یا درخت ناشناخته/خالی هرگز تطابق نمی‌سازد", () => {
    expect(matchesRelease({ commit: "unknown", sourceTree: "" }, { commit: COMMIT, tree: TREE }).ok).toBe(false);
    expect(matchesRelease({ commit: "", sourceTree: "" }, { commit: "", tree: "" }).ok).toBe(false);
    expect(matchesRelease({ commit: COMMIT, sourceTree: "unknown" }, { commit: OTHER_COMMIT, tree: "unknown" }).ok).toBe(
      false,
    );
  });
});
