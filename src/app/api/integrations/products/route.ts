import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { consumeRateLimit } from "@/lib/rate-limit";
import { getClientContext, resolveClientIpFromHeaders } from "@/lib/auth/session";
import { hashIp, safeCompare } from "@/lib/security";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;
const MAX_BODY_BYTES = 32_000;

const imageSchema = z.object({
  url: z.string().trim().min(1).max(500).refine(
    (value) =>
      value.startsWith("/assets/") ||
      value.startsWith("https://ahanagrin.ir/") ||
      value.startsWith("https://www.ahanagrin.ir/"),
    "تصویر باید از مسیر رسانهٔ سایت آهن آگرین باشد.",
  ),
  alt: z.string().trim().min(2).max(200),
}).strict();

const variantSchema = z.object({
  sku: z.string().trim().min(2).max(60).regex(/^[A-Za-z0-9_-]+$/),
  displayTitle: z.string().trim().min(2).max(200),
  manufacturer: z.string().trim().max(120).optional(),
  standard: z.string().trim().max(120).optional(),
  dimensions: z.string().trim().max(120).optional(),
  thicknessMm: z.number().positive().max(1000).optional(),
  lengthMm: z.number().positive().max(60000).optional(),
  widthMm: z.number().positive().max(60000).optional(),
  unitWeightKg: z.number().positive().max(100000).optional(),
  unitOfSale: z.string().trim().min(1).max(40).default("شاخه"),
  specs: z.record(z.string(), z.string().max(400)).optional(),
}).strict();

const payloadSchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(120).regex(/^[\p{L}\p{N}][\p{L}\p{N}-]*$/u),
  categorySlug: z.string().trim().min(2).max(120),
  description: z.string().trim().min(30).max(12000),
  application: z.string().trim().max(4000).optional(),
  standard: z.string().trim().max(200).optional(),
  dimensions: z.string().trim().max(120).optional(),
  thicknessMm: z.number().positive().max(1000).optional(),
  lengthMm: z.number().positive().max(60000).optional(),
  widthMm: z.number().positive().max(60000).optional(),
  unitWeightKg: z.number().positive().max(100000).optional(),
  unitOfSale: z.string().trim().min(1).max(40).default("شاخه"),
  seoTitle: z.string().trim().max(120).optional(),
  seoDescription: z.string().trim().max(300).optional(),
  tags: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  specs: z.record(z.string(), z.string().max(400)).optional(),
  images: z.array(imageSchema).max(8).default([]),
  variants: z.array(variantSchema).max(30).default([]),
}).strict();

function json(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE });
}

function bearerToken(header: string | null): string {
  const match = header?.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() ?? "";
}

function methodNotAllowed(): Response {
  return json({ ok: false, error: "method_not_allowed" }, 405);
}

async function readBodyLimited(request: Request, maxBytes: number): Promise<string> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("PAYLOAD_TOO_LARGE");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(merged);
}

/**
 * ماشین‌به‌ماشین: فقط ایجاد محصول جدید؛ هیچ عملیات خواندن عمومی، ویرایش،
 * حذف، قیمت‌گذاری یا فعال‌سازی محصول از این API ارائه نمی‌شود.
 */
export async function POST(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (url.searchParams.has("token") || url.searchParams.has("secret")) {
    return json({ ok: false, error: "query_credentials_forbidden" }, 400);
  }

  const ip = resolveClientIpFromHeaders(request.headers);
  const ipKey = hashIp(ip);

  // محدودیت مستقل برای تلاش‌های احراز هویت؛ درخواست نامعتبر نباید
  // سهمیهٔ درخواست‌های معتبر یکپارچه‌سازی را مصرف کند.
  const authRate = await consumeRateLimit(
    `products-integration-auth:${ipKey}`,
    30,
    60,
  );
  if (!authRate.allowed) {
    return Response.json(
      { ok: false, error: authRate.backendUnavailable ? "rate_limit_unavailable" : "authentication_rate_limited" },
      {
        status: authRate.backendUnavailable ? 503 : 429,
        headers: { ...NO_STORE, "Retry-After": String(authRate.retryAfterSeconds) },
      },
    );
  }

  const secret = process.env.PRODUCTS_INTEGRATION_SECRET ?? "";
  if (secret.length < 32) {
    return json({ ok: false, error: "integration_not_configured" }, 503);
  }

  const supplied = bearerToken(request.headers.get("authorization"));
  if (!supplied || !safeCompare(supplied, secret)) {
    return json({ ok: false, error: "unauthorized" }, 401);
  }

  // فقط درخواست‌های احراز هویت‌شده از سهمیهٔ عملیاتی endpoint استفاده می‌کنند.
  const rate = await consumeRateLimit(
    `products-integration:${ipKey}`,
    10,
    60,
  );
  if (!rate.allowed) {
    return Response.json(
      { ok: false, error: rate.backendUnavailable ? "rate_limit_unavailable" : "rate_limited" },
      {
        status: rate.backendUnavailable ? 503 : 429,
        headers: { ...NO_STORE, "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    return json({ ok: false, error: "application_json_required" }, 415);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return json({ ok: false, error: "payload_too_large" }, 413);
  }

  let raw: string;
  try {
    raw = await readBodyLimited(request, MAX_BODY_BYTES);
  } catch (error) {
    return json(
      { ok: false, error: error instanceof Error && error.message === "PAYLOAD_TOO_LARGE" ? "payload_too_large" : "invalid_body" },
      error instanceof Error && error.message === "PAYLOAD_TOO_LARGE" ? 413 : 400,
    );
  }

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  const parsed = payloadSchema.safeParse(input);
  if (!parsed.success) {
    return json(
      { ok: false, error: "validation_failed", issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        code: issue.code,
      })) },
      400,
    );
  }

  const data = parsed.data;
  const category = await prisma.category.findUnique({
    where: { slug: data.categorySlug },
    select: { id: true, isActive: true },
  });
  if (!category || !category.isActive) {
    return json({ ok: false, error: "category_not_found_or_inactive" }, 404);
  }

  const existing = await prisma.product.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (existing) {
    return json({ ok: false, error: "product_slug_already_exists" }, 409);
  }

  const duplicateSku = data.variants.length
    ? await prisma.productVariant.findFirst({
        where: { sku: { in: data.variants.map((variant) => variant.sku) } },
        select: { sku: true },
      })
    : null;
  if (duplicateSku) {
    return json({ ok: false, error: "variant_sku_already_exists" }, 409);
  }

  try {
    const created = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        categoryId: category.id,
        description: data.description,
        application: data.application ?? null,
        standard: data.standard ?? null,
        dimensions: data.dimensions ?? null,
        thicknessMm: data.thicknessMm ?? null,
        lengthMm: data.lengthMm ?? null,
        widthMm: data.widthMm ?? null,
        unitWeightKg: data.unitWeightKg ?? null,
        unitOfSale: data.unitOfSale,
        availability: "UNKNOWN",
        priceMode: "QUOTE",
        priceAmount: null,
        priceUnit: null,
        priceSource: null,
        pricePublished: false,
        seoTitle: data.seoTitle ?? null,
        seoDescription: data.seoDescription ?? null,
        tags: data.tags,
        specs: data.specs ?? undefined,
        // محصول جدید ابتدا پیش‌نویس غیرفعال است؛ انتشار فقط از پنل مجاز است.
        isActive: false,
        featured: false,
        images: {
          create: data.images.map((image, index) => ({
            url: image.url,
            alt: image.alt,
            sortOrder: index,
          })),
        },
        variants: {
          create: data.variants.map((variant, index) => ({
            sku: variant.sku,
            displayTitle: variant.displayTitle,
            manufacturer: variant.manufacturer ?? null,
            standard: variant.standard ?? null,
            dimensions: variant.dimensions ?? null,
            thicknessMm: variant.thicknessMm ?? null,
            lengthMm: variant.lengthMm ?? null,
            widthMm: variant.widthMm ?? null,
            unitWeightKg: variant.unitWeightKg ?? null,
            unitOfSale: variant.unitOfSale,
            availability: "UNKNOWN",
            priceMode: "QUOTE",
            priceAmount: null,
            priceUnit: null,
            pricePublished: false,
            isActive: true,
            isDefault: index === 0,
            sortOrder: index,
            specs: variant.specs ?? undefined,
          })),
        },
      },
      select: { id: true, slug: true, name: true, _count: { select: { images: true, variants: true } } },
    });

    const context = await getClientContext().catch(() => ({ ip, userAgent: "" }));
    await logAudit({
      actorEmail: "products-integration",
      ip: context.ip,
      action: "integration.product.create",
      entity: "Product",
      entityId: created.id,
      meta: {
        slug: created.slug,
        imageCount: created._count.images,
        variantCount: created._count.variants,
        activated: false,
      },
    });

    try {
      revalidatePath("/products");
      revalidatePath(`/products/${encodeURIComponent(created.slug)}`);
    } catch {
      // Cache invalidation failure must not turn a committed create into an ambiguous retry.
    }
    return json({
      ok: true,
      product: {
        id: created.id,
        slug: created.slug,
        name: created.name,
        status: "DRAFT",
        imageCount: created._count.images,
        variantCount: created._count.variants,
      },
    }, 201);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return json({ ok: false, error: "product_or_variant_identifier_already_exists" }, 409);
    }
    console.error("[products-integration] create failed:", error instanceof Error ? error.message : "unknown");
    return json({ ok: false, error: "product_creation_failed" }, 500);
  }
}

export async function GET(): Promise<Response> {
  return methodNotAllowed();
}

export async function PUT(): Promise<Response> {
  return methodNotAllowed();
}

export async function PATCH(): Promise<Response> {
  return methodNotAllowed();
}

export async function DELETE(): Promise<Response> {
  return methodNotAllowed();
}
