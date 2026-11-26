import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: { siteSetting: { findUnique: mocks.findUnique } },
}));

import { getSettings } from "./settings";

describe("settings database failures", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("propagates database failures instead of returning fallback contact data", async () => {
    mocks.findUnique.mockRejectedValue(new Error("database unavailable"));

    await expect(getSettings()).rejects.toThrow("database unavailable");
  });

  it("uses contact-free defaults only during a build with no configured database", async () => {
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    vi.stubEnv("DATABASE_URL", "");
    mocks.findUnique.mockRejectedValue(new Error("DATABASE_URL is required"));

    await expect(getSettings()).resolves.toMatchObject({
      phone: null,
      mobile: null,
      email: null,
      officeAddress: null,
      warehouseAddress: null,
    });
  });
});
