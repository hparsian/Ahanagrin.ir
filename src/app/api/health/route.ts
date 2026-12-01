import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json(
      {
        ok: true,
        status: "healthy",
        service: "ahanagrin",
        dbMode: process.env.DATABASE_URL ? "postgresql" : "fallback",
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error("[health] Healthcheck failed:", error);
    return Response.json(
      {
        ok: false,
        status: "unhealthy",
        service: "ahanagrin",
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
