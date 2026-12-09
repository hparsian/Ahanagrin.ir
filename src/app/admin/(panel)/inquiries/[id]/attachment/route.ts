import { readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { can } from "@/lib/permissions";
import { resolvePathInsideRoot } from "@/lib/security";

/** دانلود پیوست فقط برای کاربران دارای دسترسی مشاهدهٔ استعلام‌ها */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "inquiries.view")) {
    return new Response("forbidden", { status: 403 });
  }
  const { id } = await params;
  const inquiry = await prisma.inquiry.findUnique({
    where: { id },
    select: { attachmentPath: true, attachmentName: true },
  });
  if (!inquiry?.attachmentPath) return new Response("not found", { status: 404 });

  const root = process.env.UPLOAD_DIR || path.join(process.cwd(), "storage", "uploads");
  const safeName = path.basename(inquiry.attachmentPath);
  try {
    const safePath = resolvePathInsideRoot(root, safeName);
    const buffer = await readFile(safePath);
    const extension = path.extname(safeName).toLowerCase();
    const contentType =
      extension === ".pdf"
        ? "application/pdf"
        : extension === ".png"
          ? "image/png"
          : extension === ".webp"
            ? "image/webp"
            : "image/jpeg";
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(inquiry.attachmentName ?? safeName)}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("فایل یافت نشد", { status: 404 });
  }
}
