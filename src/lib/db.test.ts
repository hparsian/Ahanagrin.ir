import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  PrismaClient: vi.fn(),
  createMockPrisma: vi.fn(),
}));

vi.mock("@prisma/client", () => ({ PrismaClient: mocks.PrismaClient }));
vi.mock("@/lib/mock-prisma", () => ({ createMockPrisma: mocks.createMockPrisma }));

describe("production database behavior", () => {
  const globalForPrisma = globalThis as typeof globalThis & {
    __ahanagrinPrisma?: unknown;
    __ahanagrinMockPrisma?: unknown;
  };

  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    delete globalForPrisma.__ahanagrinPrisma;
    delete globalForPrisma.__ahanagrinMockPrisma;
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("AHANAGRIN_USE_MOCK_DB", "true");
    mocks.createMockPrisma.mockReturnValue({});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails closed when DATABASE_URL is missing without constructing mock data", async () => {
    const { prisma, DatabaseUnavailableError } = await import("./db");

    await expect(prisma.user.findUnique({ where: { email: "admin@example.test" } })).rejects.toBeInstanceOf(
      DatabaseUnavailableError,
    );
    expect(mocks.createMockPrisma).not.toHaveBeenCalled();
  });

  it("propagates database connection failures and never switches to mock storage", async () => {
    const connectionError = Object.assign(new Error("Can't reach database server"), {
      name: "PrismaClientInitializationError",
    });
    const findUnique = vi.fn().mockRejectedValue(connectionError);
    mocks.PrismaClient.mockImplementation(() => ({ user: { findUnique } }));
    vi.stubEnv("DATABASE_URL", "postgresql://test:test@127.0.0.1:5432/test");

    const { prisma, DatabaseUnavailableError } = await import("./db");

    await expect(prisma.user.findUnique({ where: { email: "admin@example.test" } })).rejects.toBeInstanceOf(
      DatabaseUnavailableError,
    );
    expect(mocks.createMockPrisma).not.toHaveBeenCalled();
  });

  it("uses mock data only in the test runtime", async () => {
    vi.stubEnv("NODE_ENV", "test");
    const mockFindUnique = vi.fn().mockResolvedValue(null);
    mocks.createMockPrisma.mockReturnValue({ user: { findUnique: mockFindUnique } });
    const { prisma } = await import("./db");

    await expect(prisma.user.findUnique({ where: { email: "admin@example.test" } })).resolves.toBeNull();
    expect(mocks.createMockPrisma).toHaveBeenCalledOnce();
  });

  it("requires explicit opt-in before using mock data in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("AHANAGRIN_USE_MOCK_DB", "false");
    const { prisma, DatabaseUnavailableError } = await import("./db");

    await expect(prisma.user.findUnique({ where: { email: "admin@example.test" } })).rejects.toBeInstanceOf(
      DatabaseUnavailableError,
    );
    expect(mocks.createMockPrisma).not.toHaveBeenCalled();

    vi.resetModules();
    delete globalForPrisma.__ahanagrinPrisma;
    delete globalForPrisma.__ahanagrinMockPrisma;
    vi.stubEnv("AHANAGRIN_USE_MOCK_DB", "true");
    mocks.createMockPrisma.mockReturnValue({ user: { findUnique: vi.fn().mockResolvedValue(null) } });
    const developmentDb = await import("./db");

    await expect(
      developmentDb.prisma.user.findUnique({ where: { email: "admin@example.test" } }),
    ).resolves.toBeNull();
    expect(mocks.createMockPrisma).toHaveBeenCalledOnce();
  });
});
