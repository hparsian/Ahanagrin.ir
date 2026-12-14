import { PrismaClient } from "@prisma/client";
import { createMockPrisma } from "@/lib/mock-prisma";

const globalForPrisma = globalThis as unknown as {
  realPrisma?: PrismaClient | null;
  realPrismaUrl?: string;
  mockPrisma?: PrismaClient;
  useMockPrisma?: boolean;
};

export function isMockModeAllowed(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.DISABLE_MOCK_DB !== "true";
}

function getMockPrisma(): PrismaClient {
  if (!isMockModeAllowed()) {
    throw new Error("MOCK_PRISMA_FORBIDDEN_IN_PRODUCTION");
  }
  if (!globalForPrisma.mockPrisma) {
    globalForPrisma.mockPrisma = createMockPrisma();
  }
  return globalForPrisma.mockPrisma;
}

function getRealPrisma(): PrismaClient | null {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  if (globalForPrisma.realPrisma !== undefined && globalForPrisma.realPrismaUrl === databaseUrl) {
    return globalForPrisma.realPrisma;
  }
  if (!databaseUrl) {
    if (isMockModeAllowed()) {
      globalForPrisma.realPrisma = null;
      globalForPrisma.realPrismaUrl = "";
      globalForPrisma.useMockPrisma = true;
    }
    return null;
  }
  try {
    const client = new PrismaClient({
      log: ["error"],
    });
    globalForPrisma.realPrisma = client;
    globalForPrisma.realPrismaUrl = databaseUrl;
    return client;
  } catch {
    if (isMockModeAllowed()) {
      globalForPrisma.realPrisma = null;
      globalForPrisma.realPrismaUrl = databaseUrl;
      globalForPrisma.useMockPrisma = true;
    }
    return null;
  }
}

function isDbConnectionError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { name?: string; message?: string; code?: string };
  const msg = String(e.message ?? "");
  return (
    e.name === "PrismaClientInitializationError" ||
    msg.includes("Can't reach database server") ||
    msg.includes("Environment variable not found") ||
    msg.includes("ECONNREFUSED") ||
    msg.includes("Connection refused") ||
    e.code === "P1001"
  );
}

function switchToMock(err: unknown): PrismaClient {
  if (!isMockModeAllowed()) {
    throw err instanceof Error ? err : new Error("DATABASE_UNAVAILABLE_IN_PRODUCTION");
  }
  if (!globalForPrisma.useMockPrisma) {
    globalForPrisma.useMockPrisma = true;
    console.warn(
      "[Dev/Test] Database unreachable — using seeded in-memory Prisma store",
      err instanceof Error ? err.message.split("\n")[0] : "",
    );
  }
  return getMockPrisma();
}

function requireDatabaseClient(): PrismaClient {
  const real = getRealPrisma();
  if (!real) {
    if (isMockModeAllowed()) {
      globalForPrisma.useMockPrisma = true;
      return getMockPrisma();
    }
    throw new Error("DATABASE_UNAVAILABLE_IN_PRODUCTION");
  }
  return real;
}

/**
 * بررسی سلامت واقعی پایگاه داده (در Production هرگز به حافظهٔ ماک سقوط نمی‌کند).
 */
export async function pingDatabase(): Promise<void> {
  if (process.env.NODE_ENV === "production" || process.env.HEALTHCHECK_STRICT_DB === "true") {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL_MISSING");
    }
    const client = new PrismaClient({ log: ["error"] });
    try {
      await client.$queryRaw`SELECT 1`;
    } finally {
      await client.$disconnect().catch(() => undefined);
    }
    return;
  }

  const real = getRealPrisma();
  if (real) {
    await real.$queryRaw`SELECT 1`;
    return;
  }
  if (!isMockModeAllowed()) {
    throw new Error("DATABASE_UNAVAILABLE");
  }
}

function createResilientPrisma(): PrismaClient {
  return new Proxy({} as PrismaClient, {
    get(_target, prop: string | symbol) {
      if (typeof prop === "symbol") return undefined;

      if (prop === "$transaction") {
        return async (arg: any, ...rest: any[]) => {
          if (isMockModeAllowed() && globalForPrisma.useMockPrisma) {
            return getMockPrisma().$transaction(arg);
          }
          const client = requireDatabaseClient();
          try {
            return await (client.$transaction as (...args: any[]) => Promise<any>)(arg, ...rest);
          } catch (err) {
            if (isMockModeAllowed() && isDbConnectionError(err)) {
              return switchToMock(err).$transaction(arg);
            }
            throw err;
          }
        };
      }

      if (prop === "$queryRaw" || prop === "$executeRaw" || prop === "$connect" || prop === "$disconnect") {
        return async (...args: any[]) => {
          if (isMockModeAllowed() && globalForPrisma.useMockPrisma) {
            return (getMockPrisma() as any)[prop](...args);
          }
          const client = requireDatabaseClient();
          try {
            return await (client as any)[prop](...args);
          } catch (err) {
            if (isMockModeAllowed() && isDbConnectionError(err)) {
              return (switchToMock(err) as any)[prop](...args);
            }
            throw err;
          }
        };
      }

      return new Proxy(
        {},
        {
          get(_mTarget, method: string | symbol) {
            if (typeof method === "symbol") return undefined;
            return async (...args: any[]) => {
              if (isMockModeAllowed() && globalForPrisma.useMockPrisma) {
                return (getMockPrisma() as any)[prop][method](...args);
              }
              const client = requireDatabaseClient();
              try {
                return await (client as any)[prop][method](...args);
              } catch (err) {
                if (isMockModeAllowed() && isDbConnectionError(err)) {
                  return (switchToMock(err) as any)[prop][method](...args);
                }
                throw err;
              }
            };
          },
        },
      );
    },
  });
}

export const prisma: PrismaClient = createResilientPrisma();

export type Db = PrismaClient;
