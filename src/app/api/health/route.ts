import { pingDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await pingDatabase();
    return Response.json(
      {
        ok: true,
        status: "healthy",
        service: "ahanagrin",
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error("[health] Healthcheck failed:", error instanceof Error ? error.message : error);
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
