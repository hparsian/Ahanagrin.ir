import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockPrisma } from "@/lib/mock-prisma";

describe("mock Prisma runtime guard", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("refuses to create a mock store outside test or opted-in development", () => {
    vi.stubEnv("NODE_ENV", "production");

    expect(() => createMockPrisma()).toThrow("requires the test runtime");

    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("AHANAGRIN_USE_MOCK_DB", "false");
    expect(() => createMockPrisma()).toThrow("requires the test runtime");

    vi.stubEnv("AHANAGRIN_USE_MOCK_DB", "true");
    expect(() => createMockPrisma()).not.toThrow();
  });
});
