import { afterEach, describe, expect, it, vi } from "vitest";

const productCreate = vi.fn();
const categoryFindUnique = vi.fn();
const productFindUnique = vi.fn();
const variantFindFirst = vi.fn();
const consumeRateLimitMock = vi.fn();

afterEach(() => {
  vi.unstubAllEnvs();
  for (const id of [
    "@/lib/db",
    "@/lib/rate-limit",
    "@/lib/auth/session",
    "@/lib/security",
    "@/lib/audit",
    "next/cache",
  ]) vi.doUnmock(id);
  vi.resetModules();
  vi.resetAllMocks();
});

async function loadRoute() {
  vi.doMock("@/lib/db", () => ({
    prisma: {
      category: { findUnique: categoryFindUnique },
      product: { findUnique: productFindUnique, create: productCreate },
      productVariant: { findFirst: variantFindFirst },
    },
  }));
  consumeRateLimitMock.mockResolvedValue({
    allowed: true, remaining: 9, retryAfterSeconds: 60,
  });
  vi.doMock("@/lib/rate-limit", () => ({
    consumeRateLimit: consumeRateLimitMock,
  }));
  vi.doMock("@/lib/auth/session", () => ({
    getClientContext: vi.fn().mockResolvedValue({ ip: "203.0.113.10", userAgent: "test" }),
    resolveClientIpFromHeaders: vi.fn().mockReturnValue("203.0.113.10"),
  }));
  vi.doMock("@/lib/security", () => ({
    hashIp: vi.fn().mockReturnValue("hashed-ip"),
    safeCompare: (a: string, b: string) => a === b,
  }));
  vi.doMock("@/lib/audit", () => ({ logAudit: vi.fn().mockResolvedValue(undefined) }));
  vi.doMock("next/cache", () => ({ revalidatePath: vi.fn() }));
  return import("@/app/api/integrations/products/route");
}

function request(body?: unknown, headers: Record<string, string> = {}) {
  return new Request("https://ahanagrin.ir/api/integrations/products", {
    method: "POST",
    headers: {
      authorization: "Bearer " + "x".repeat(48),
      "content-type": "application/json",
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

const validPayload = {
  name: "نمونه محصول فولادی",
  slug: "sample-steel-product",
  categorySlug: "ورق-گالوانیزه",
  description: "توضیحات فنی نمونه محصول که برای اعتبارسنجی حداقل طول لازم را دارد.",
  images: [{ url: "/assets/sample.jpg", alt: "تصویر نمونه محصول" }],
  variants: [{
    sku: "SAMPLE-01",
    displayTitle: "نمونه ۱ میلی‌متر",
    thicknessMm: 1,
  }],
};

describe("POST /api/integrations/products", () => {
  it("allows only POST and rejects credentials in query strings", async () => {
    vi.stubEnv("PRODUCTS_INTEGRATION_SECRET", "x".repeat(48));
    const route = await loadRoute();

    expect((await route.GET()).status).toBe(405);

    const queryRequest = new Request(
      "https://ahanagrin.ir/api/integrations/products?token=leaked",
      { method: "POST" },
    );
    expect((await route.POST(queryRequest)).status).toBe(400);
  });

  it("fails closed when the bearer token is missing or incorrect", async () => {
    vi.stubEnv("PRODUCTS_INTEGRATION_SECRET", "x".repeat(48));
    const route = await loadRoute();
    const res = await route.POST(request(validPayload, { authorization: "Bearer wrong" }));

    expect(res.status).toBe(401);
    expect(productCreate).not.toHaveBeenCalled();
    expect(consumeRateLimitMock).toHaveBeenCalledTimes(1);
    expect(consumeRateLimitMock.mock.calls[0][0]).toMatch(/^products-integration-auth:/);
  });

  it("creates an inactive quote-only draft with nested images and variants", async () => {
    vi.stubEnv("PRODUCTS_INTEGRATION_SECRET", "x".repeat(48));
    categoryFindUnique.mockResolvedValue({ id: "category-1", isActive: true });
    productFindUnique.mockResolvedValue(null);
    variantFindFirst.mockResolvedValue(null);
    productCreate.mockResolvedValue({
      id: "product-1",
      slug: validPayload.slug,
      name: validPayload.name,
      _count: { images: 1, variants: 1 },
    });

    const route = await loadRoute();
    const res = await route.POST(request(validPayload));
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(consumeRateLimitMock).toHaveBeenCalledTimes(2);
    expect(consumeRateLimitMock.mock.calls[0][0]).toMatch(/^products-integration-auth:/);
    expect(consumeRateLimitMock.mock.calls[1][0]).toMatch(/^products-integration:/);
    expect(body).toMatchObject({
      ok: true,
      product: { id: "product-1", status: "DRAFT", imageCount: 1, variantCount: 1 },
    });
    const data = productCreate.mock.calls[0][0].data;
    expect(data).toMatchObject({
      isActive: false,
      availability: "UNKNOWN",
      priceMode: "QUOTE",
      pricePublished: false,
      images: { create: [{ url: "/assets/sample.jpg" }] },
      variants: { create: [{ sku: "SAMPLE-01", isDefault: true, priceMode: "QUOTE" }] },
    });
    expect(data.priceAmount).toBeNull();
  });

  it("does not overwrite an existing product slug", async () => {
    vi.stubEnv("PRODUCTS_INTEGRATION_SECRET", "x".repeat(48));
    categoryFindUnique.mockResolvedValue({ id: "category-1", isActive: true });
    productFindUnique.mockResolvedValue({ id: "existing-product" });

    const route = await loadRoute();
    const res = await route.POST(request(validPayload));

    expect(res.status).toBe(409);
    expect(productCreate).not.toHaveBeenCalled();
  });
});
