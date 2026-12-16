import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { savePriceAction, saveProductAction } from "@/app/actions/admin";

const mocks = vi.hoisted(() => ({
  transaction: vi.fn(),
  productUpdate: vi.fn(),
  productCreate: vi.fn(),
  priceEntryCreate: vi.fn(),
  priceSettings: vi.fn(),
  requirePermission: vi.fn(),
}));
class TestRedirect extends Error {}

vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new TestRedirect(url); },
  unstable_rethrow: (error: unknown) => { if (error instanceof TestRedirect) throw error; },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ requirePermission: mocks.requirePermission }));
vi.mock("@/lib/security", () => ({ assertSameOrigin: vi.fn() }));
vi.mock("@/lib/audit", () => ({ logAudit: vi.fn() }));
vi.mock("@/lib/db", () => ({ prisma: {
  $transaction: mocks.transaction,
  productVariant: { count: vi.fn().mockResolvedValue(0) },
  product: { findUnique: vi.fn().mockResolvedValue({ id: "p1", slug: "ورق-سیاه" }) },
} }));

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [k, v] of Object.entries(values)) data.set(k, v);
  return data;
}

const productFields = {
  name: "ورق سیاه صنعتی",
  slug: "ورق-سیاه",
  categoryId: "cat",
  description: "ورق سیاه مناسب مصارف ساختمانی و صنعتی با مشخصات فنی قابل بررسی.",
  dimensions: "1000×2000",
  unitOfSale: "کیلوگرم",
  isActive: "on",
  priceMode: "FIXED",
  priceAmount: "85000",
  pricePublished: "on",
  priceExpiresHours: "24",
  priceUnit: "کیلوگرم",
  priceSource: "قدیمی",
  priceUpdatedAt: "2026-01-01",
  priceExpiresAt: "2026-01-02",
};

describe("admin catalogue and price writes are separate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({ id: "u", email: "fixture@example.com" });
    mocks.productUpdate.mockResolvedValue({ id: "p1", slug: "ورق-سیاه", name: productFields.name });
    mocks.productCreate.mockResolvedValue({ id: "p1", slug: "ورق-سیاه", name: productFields.name });
    mocks.priceSettings.mockResolvedValue({ currency: "TOMAN" });
    mocks.transaction.mockImplementation((cb) => cb({
      product: { update: mocks.productUpdate, create: mocks.productCreate },
      priceEntry: { create: mocks.priceEntryCreate },
      siteSetting: { findUnique: mocks.priceSettings },
    }));
  });

  it.each(["p1", ""])("ignores old pricing form fields when saving catalog record '%s'", async (id) => {
    await expect(saveProductAction(form({ ...productFields, id }))).rejects.toThrow("?success=");
    expect(mocks.requirePermission).toHaveBeenCalledWith("products.manage");
    const writer = id ? mocks.productUpdate : mocks.productCreate;
    const payload = writer.mock.calls[0][0].data;
    expect(payload).toMatchObject({ name: productFields.name, description: productFields.description });
    expect(Object.keys(payload).filter((key) => key.startsWith("price"))).toEqual([]);
    expect(mocks.priceEntryCreate).not.toHaveBeenCalled();
    expect(revalidatePath).toHaveBeenCalledWith(`/products/${encodeURIComponent(productFields.slug)}`);
  });

  it("still records history and updates current price in the dedicated action", async () => {
    await expect(savePriceAction(form({
      productId: "p1", amount: "۸۵۰۰۰", unit: "کیلوگرم", source: "تأیید تلفنی تأمین‌کننده",
      expiresHours: "24", published: "on",
    }))).rejects.toThrow("?success=");
    expect(mocks.requirePermission).toHaveBeenCalledWith("prices.manage");
    expect(revalidatePath).toHaveBeenCalledWith(`/products/${encodeURIComponent(productFields.slug)}`);
    expect(mocks.transaction).toHaveBeenCalledTimes(1);
    expect(mocks.priceEntryCreate.mock.calls[0][0].data).toMatchObject({
      amount: "85000", origin: "SELLER", currency: "TOMAN", effectiveAt: expect.any(Date), source: "تأیید تلفنی تأمین‌کننده", published: true,
    });
    const data = mocks.productUpdate.mock.calls[0][0].data;
    expect(data).toMatchObject({ pricePublished: true, priceUpdatedAt: expect.any(Date), priceExpiresAt: expect.any(Date) });
    expect(data.priceExpiresAt).toEqual(mocks.priceEntryCreate.mock.calls[0][0].data.expiresAt);
    expect(data.priceUpdatedAt).toEqual(mocks.priceEntryCreate.mock.calls[0][0].data.effectiveAt);
  });

  it("does not relabel an already-open toman form after a currency settings change", async () => {
    mocks.priceSettings.mockResolvedValue({ currency: "RIAL" });
    await expect(savePriceAction(form({
      productId: "p1", amount: "85000", unit: "کیلوگرم", source: "تأیید تلفنی تأمین‌کننده",
      expiresHours: "24", published: "on", viewedCurrency: "TOMAN",
    }))).rejects.toThrow("?error=");
    expect(mocks.priceEntryCreate).not.toHaveBeenCalled();
    expect(mocks.productUpdate).not.toHaveBeenCalled();
  });

  it.each(["0", "100000000000000"])("rejects amounts PostgreSQL cannot publish as a positive valid rate: %s", async (amount) => {
    await expect(savePriceAction(form({
      productId: "p1", amount, unit: "کیلوگرم", source: "تأیید تلفنی تأمین‌کننده", published: "on",
    }))).rejects.toThrow("?error=");
    expect(mocks.transaction).not.toHaveBeenCalled();
  });
});
