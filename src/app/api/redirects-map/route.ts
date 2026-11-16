import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * نقشهٔ ریدایرکت‌ها برای middleware.
 * فقط مسیر و مقصد؛ هیچ دادهٔ کاربری یا محرمانه‌ای در این پاسخ نیست.
 */
export async function GET() {
  try {
    const rules = await prisma.redirect.findMany({
      where: { isActive: true },
      select: { fromPath: true, toPath: true, statusCode: true },
      take: 2000,
    });
    const map: Record<string, { to: string; status: number }> = {};
    for (const rule of rules) {
      map[rule.fromPath] = { to: rule.toPath, status: rule.statusCode };
    }
    return Response.json(map, {
      headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
    });
  } catch {
    return Response.json({}, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}
