import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockPrisma } from "@/lib/mock-prisma";
import { verifyPassword } from "@/lib/auth/password";

const globalForMock = globalThis as typeof globalThis & {
  __ahanagrinMockStore?: unknown;
};

describe("mock Prisma runtime guard", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    delete globalForMock.__ahanagrinMockStore;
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

  it("uses generated mock admin credentials when environment credentials are unset", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("ADMIN_EMAIL", "");
    vi.stubEnv("ADMIN_PASSWORD", "");

    const mock = createMockPrisma();
    const admin = await mock.user.findUnique({ where: { id: "user_super_admin" } });

    if (!admin) {
      throw new Error("Expected the mock admin user to exist");
    }

    expect(admin.email).toMatch(/^mock-[0-9a-f-]+@example\.invalid$/);
    expect(admin.email).not.toBe("admin@ahanagrin.local");
    await expect(verifyPassword("ChangeMe1404!", admin.passwordHash)).resolves.toBe(false);
  });
});
