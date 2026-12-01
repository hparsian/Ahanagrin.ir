import { PrismaClient } from "@prisma/client";
import { createMockPrisma } from "@/lib/mock-prisma";

type GlobalForPrisma = typeof globalThis & {
  __ahanagrinPrisma?: PrismaClient;
  __ahanagrinMockPrisma?: PrismaClient;
};

const globalForPrisma = globalThis as GlobalForPrisma;

export class DatabaseUnavailableError extends Error {
  constructor(message = "Database is unavailable", options?: ErrorOptions) {
    super(message, options);
    this.name = "DatabaseUnavailableError";
  }
}

function isMockAllowed(): boolean {
  return (
    process.env.NODE_ENV === "test" ||
    (process.env.NODE_ENV === "development" && process.env.AHANAGRIN_USE_MOCK_DB === "true")
  );
}

function getPrismaClient(): PrismaClient {
  if (isMockAllowed()) {
    globalForPrisma.__ahanagrinMockPrisma ??= createMockPrisma();
    return globalForPrisma.__ahanagrinMockPrisma;
  }

  if (!process.env.DATABASE_URL) {
    throw new DatabaseUnavailableError("DATABASE_URL is required outside the explicit mock environments");
  }

  if (!globalForPrisma.__ahanagrinPrisma) {
    try {
      globalForPrisma.__ahanagrinPrisma = new PrismaClient({ log: ["error"] });
    } catch (error) {
      throw new DatabaseUnavailableError("Failed to initialize the database client", { cause: error });
    }
  }

  return globalForPrisma.__ahanagrinPrisma;
}

function isDbConnectionError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { name?: string; message?: string; code?: string };
  const message = String(candidate.message ?? "");
  return (
    candidate.name === "PrismaClientInitializationError" ||
    /^P10(00|01|02|03|08|17)$/.test(candidate.code ?? "") ||
    message.includes("ECONNREFUSED") ||
    message.includes("Connection refused") ||
    message.includes("Can't reach database server")
  );
}

async function invokeDatabase(
  model: string,
  method: string | undefined,
  args: unknown[],
): Promise<unknown> {
  const client = getPrismaClient() as unknown as Record<string, unknown>;
  const target = client[model];
  const operation =
    method === undefined
      ? target
      : target && typeof target === "object"
        ? (target as Record<string, unknown>)[method]
        : undefined;

  if (typeof operation !== "function") {
    throw new Error(`Unknown Prisma operation: ${model}${method ? `.${method}` : ""}`);
  }

  try {
    return await operation.apply(method === undefined ? client : target, args);
  } catch (error) {
    if (isDbConnectionError(error)) {
      throw new DatabaseUnavailableError("Database connection failed", { cause: error });
    }
    throw error;
  }
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, model: string | symbol) {
    if (typeof model === "symbol") return undefined;
    if (model.startsWith("$")) {
      return (...args: unknown[]) => invokeDatabase(model, undefined, args);
    }

    return new Proxy(
      {},
      {
        get(_delegate, method: string | symbol) {
          if (typeof method === "symbol") return undefined;
          return (...args: unknown[]) => invokeDatabase(model, method, args);
        },
      },
    );
  },
});

export type Db = PrismaClient;
