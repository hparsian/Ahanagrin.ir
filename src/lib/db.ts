import { PrismaClient } from "@prisma/client";
import { createMockPrisma } from "@/lib/mock-prisma";

const globalForPrisma = globalThis as unknown as {
  realPrisma?: PrismaClient | null;
  mockPrisma?: PrismaClient;
  useMockPrisma?: boolean;
};

function getMockPrisma(): PrismaClient {
  if (!globalForPrisma.mockPrisma) {
    globalForPrisma.mockPrisma = createMockPrisma();
  }
  return globalForPrisma.mockPrisma;
}

function getRealPrisma(): PrismaClient | null {
  if (globalForPrisma.realPrisma !== undefined) {
    return globalForPrisma.realPrisma;
  }
  if (!process.env.DATABASE_URL) {
    globalForPrisma.realPrisma = null;
    globalForPrisma.useMockPrisma = true;
    return null;
  }
  try {
    const client = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
    });
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.realPrisma = client;
    }
    return client;
  } catch {
    globalForPrisma.realPrisma = null;
    globalForPrisma.useMockPrisma = true;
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
  if (!globalForPrisma.useMockPrisma) {
    globalForPrisma.useMockPrisma = true;
    console.warn(
      "[AI Studio] Database unreachable — using seeded in-memory Prisma store",
      err instanceof Error ? err.message.split("\n")[0] : "",
    );
  }
  return getMockPrisma();
}

function createResilientPrisma(): PrismaClient {
  const real = getRealPrisma();
  if (!real) {
    globalForPrisma.useMockPrisma = true;
  }

  return new Proxy({} as PrismaClient, {
    get(_target, prop: string | symbol) {
      if (typeof prop === "symbol") return undefined;

      if (prop === "$transaction") {
        return async (arg: any) => {
          if (globalForPrisma.useMockPrisma || !real) {
            return getMockPrisma().$transaction(arg);
          }
          try {
            return await real.$transaction(arg);
          } catch (err) {
            if (isDbConnectionError(err)) {
              return switchToMock(err).$transaction(arg);
            }
            throw err;
          }
        };
      }

      if (prop === "$queryRaw" || prop === "$executeRaw" || prop === "$connect" || prop === "$disconnect") {
        return async (...args: any[]) => {
          if (globalForPrisma.useMockPrisma || !real) {
            return (getMockPrisma() as any)[prop](...args);
          }
          try {
            return await (real as any)[prop](...args);
          } catch (err) {
            if (isDbConnectionError(err)) {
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
              if (globalForPrisma.useMockPrisma || !real) {
                return (getMockPrisma() as any)[prop][method](...args);
              }
              try {
                return await (real as any)[prop][method](...args);
              } catch (err) {
                if (isDbConnectionError(err)) {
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
