"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { assertSameOrigin, hasValidFileSignature, resolvePathInsideRoot, sanitizeText } from "@/lib/security";
import { hashPassword, passwordIssues } from "@/lib/auth/password";
import { logAudit } from "@/lib/audit";
import type { Permission } from "@/lib/permissions";
import {
  articleFormSchema,
  bulkPriceFormSchema,
  categoryFormSchema,
  fieldErrors,
  landingFormSchema,
  navigationFormSchema,
  parseCsv,
  priceFormSchema,
  productFormSchema,
  redirectFormSchema,
  settingsFormSchema,
  userFormSchema,
  variantFormSchema,
} from "@/lib/validation/schemas";
import { buildVariantDisplayTitle, evaluateProductPublishReadiness } from "@/lib/quality";
import { ALLOWED_UPLOAD_BYTES } from "@/lib/constants";
import { normalizeSearchConsoleToken } from "@/lib/settings";

function flash(path: string, key: "success" | "error", message: string): never {
  redirect(`${path}?${key}=${encodeURIComponent(message)}`);
}

async function guard(permission: Permission) {
  const user = await requirePermission(permission);
  try {
    await assertSameOrigin();
  } catch {
    flash("/admin", "error", "درخواست نامعتبر است.");
  }
  return user;
}

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}
function bool(formData: FormData, key: string): boolean {
  return formData.get(key) === "on" || formData.get(key) === "true";
}
function numOrNull(value: string): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/* ————————————— گروه‌های محصول ————————————— */

export async function saveCategoryAction(formData: FormData): Promise<void> {
  const user = await guard("categories.manage");
  const id = str(formData, "id");
  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    shortName: formData.get("shortName"),
    tagline: formData.get("tagline"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl"),
    imageAlt: formData.get("imageAlt"),
    iconKey: formData.get("iconKey"),
    specTemplateKey: formData.get("specTemplateKey"),
    parentId: formData.get("parentId") || undefined,
    sortOrder: formData.get("sortOrder") || 0,
    isActive: bool(formData, "isActive"),
    featured: bool(formData, "featured"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
  };
  const parsed = categoryFormSchema.safeParse(raw);
  if (!parsed.success) {
    flash(id ? `/admin/categories/${id}` : "/admin/categories", "error", Object.values(fieldErrors(parsed.error))[0]);
  }
  const data = parsed.data;
  try {
    const saved = id
      ? await prisma.category.update({
          where: { id },
          data: { ...data, parentId: data.parentId ?? null, imageUrl: data.imageUrl ?? null },
        })
      : await prisma.category.create({
          data: { ...data, parentId: data.parentId ?? null, imageUrl: data.imageUrl ?? null },
        });
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: id ? "category.update" : "category.create",
      entity: "Category",
      entityId: saved.id,
      meta: { name: saved.name, slug: saved.slug },
    });
    revalidatePath("/products");
    revalidatePath("/admin/categories");
    flash("/admin/categories", "success", "گروه محصول ذخیره شد.");
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    flash(id ? `/admin/categories/${id}` : "/admin/categories", "error", "ذخیره ناموفق بود؛ نامک تکراری است؟");
  }
}

export async function saveSpecFieldAction(formData: FormData): Promise<void> {
  const user = await guard("categories.manage");
  const categoryId = str(formData, "categoryId");
  const id = str(formData, "id");
  const key = str(formData, "key");
  const label = str(formData, "label");
  if (!categoryId || !key || !label) {
    flash(`/admin/categories/${categoryId}`, "error", "کلید و عنوان مشخصه الزامی است.");
  }
  if (!/^[a-z][a-zA-Z0-9_]{1,39}$/.test(key)) {
    flash(`/admin/categories/${categoryId}`, "error", "کلید باید با حرف لاتین شروع شود و فقط حروف/عدد داشته باشد.");
  }
  const payload = {
    key,
    label,
    unit: str(formData, "unit") || null,
    type: (str(formData, "type") || "TEXT") as "TEXT" | "NUMBER" | "SELECT" | "BOOLEAN",
    options: parseCsv(str(formData, "options")),
    placeholder: str(formData, "placeholder") || null,
    helpText: str(formData, "helpText") || null,
    required: bool(formData, "required"),
    showInCard: bool(formData, "showInCard"),
    sortOrder: numOrNull(str(formData, "sortOrder")) ?? 0,
  };
  try {
    const saved = id
      ? await prisma.specificationField.update({ where: { id }, data: payload })
      : await prisma.specificationField.create({ data: { ...payload, categoryId } });
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: id ? "spec_field.update" : "spec_field.create",
      entity: "SpecificationField",
      entityId: saved.id,
      meta: { categoryId, key },
    });
    revalidatePath(`/admin/categories/${categoryId}`);
    flash(`/admin/categories/${categoryId}`, "success", "مشخصه ذخیره شد.");
  } catch (error) {
    unstable_rethrow(error);
    flash(`/admin/categories/${categoryId}`, "error", "ذخیرهٔ مشخصه ناموفق بود؛ کلید تکراری است؟");
  }
}

export async function deleteSpecFieldAction(formData: FormData): Promise<void> {
  const user = await guard("categories.manage");
  const id = str(formData, "id");
  const categoryId = str(formData, "categoryId");
  await prisma.specificationField.delete({ where: { id } }).catch(() => null);
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "spec_field.delete",
    entity: "SpecificationField",
    entityId: id,
    meta: { categoryId },
  });
  revalidatePath(`/admin/categories/${categoryId}`);
  flash(`/admin/categories/${categoryId}`, "success", "مشخصه حذف شد.");
}

/* ————————————— محصولات ————————————— */

export async function saveProductAction(formData: FormData): Promise<void> {
  const user = await guard("products.manage");
  const id = str(formData, "id");
  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    categoryId: formData.get("categoryId"),
    brand: formData.get("brand"),
    manufacturer: formData.get("manufacturer"),
    description: formData.get("description"),
    application: formData.get("application"),
    standard: formData.get("standard"),
    dimensions: formData.get("dimensions"),
    thicknessMm: formData.get("thicknessMm"),
    lengthMm: formData.get("lengthMm"),
    widthMm: formData.get("widthMm"),
    unitWeightKg: formData.get("unitWeightKg"),
    unitOfSale: formData.get("unitOfSale") || "شاخه",
    availability: formData.get("availability") || "UNKNOWN",
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    featured: bool(formData, "featured"),
    isActive: bool(formData, "isActive"),
    sortOrder: formData.get("sortOrder") || 0,
    tags: formData.get("tags"),
    specs: Object.fromEntries(
      Array.from(formData.entries())
        .filter(([key]) => key.startsWith("spec_"))
        .map(([key, value]) => [key.replace("spec_", ""), String(value)]),
    ),
  };

  const parsed = productFormSchema.safeParse(raw);
  if (!parsed.success) {
    flash(
      id ? `/admin/products/${id}` : "/admin/products/new",
      "error",
      Object.values(fieldErrors(parsed.error))[0],
    );
  }
  const data = parsed.data;
  const specs = data.specs ?? {};
  const imageUrl = str(formData, "imageUrl");
  const imageAlt = str(formData, "imageAlt") || data.name;

  const variantsCount = id
    ? await prisma.productVariant.count({ where: { productId: id, isActive: true } })
    : 0;

  const readiness = evaluateProductPublishReadiness({
    name: data.name,
    slug: data.slug,
    categoryId: data.categoryId,
    description: data.description,
    isActive: data.isActive,
    dimensions: data.dimensions,
    thicknessMm: data.thicknessMm,
    lengthMm: data.lengthMm,
    standard: data.standard,
    unitWeightKg: data.unitWeightKg,
    specs,
    variantsCount,
    // Catalog edits do not validate or mutate independent price records.
    priceMode: "QUOTE",
    pricePublished: false,
  });

  if (data.isActive && !readiness.ready) {
    flash(
      id ? `/admin/products/${id}` : "/admin/products/new",
      "error",
      `امکان انتشار محصول با وضعیت فعال وجود ندارد: ${readiness.errors[0]}`,
    );
  }

  const payload = {
    name: data.name,
    slug: data.slug,
    categoryId: data.categoryId,
    brand: data.brand ?? null,
    manufacturer: data.manufacturer ?? null,
    description: data.description,
    application: data.application ?? null,
    standard: data.standard ?? null,
    dimensions: data.dimensions ?? null,
    thicknessMm: data.thicknessMm ?? null,
    lengthMm: data.lengthMm ?? null,
    widthMm: data.widthMm ?? null,
    unitWeightKg: data.unitWeightKg ?? null,
    unitOfSale: data.unitOfSale,
    availability: data.availability,
    seoTitle: data.seoTitle ?? null,
    seoDescription: data.seoDescription ?? null,
    featured: data.featured,
    isActive: data.isActive,
    sortOrder: data.sortOrder,
    tags: parseCsv(data.tags),
    specs: specs as Prisma.InputJsonValue,
  };

  try {
    const saved = await prisma.$transaction(async (tx) => {
      // Omit all pricing fields, even if a stale browser form submits them.
      // Product creation uses the database's inquiry-only defaults.
      const product = id
        ? await tx.product.update({ where: { id }, data: payload })
        : await tx.product.create({ data: payload });

      if (imageUrl) {
        const existing = await tx.productImage.findFirst({
          where: { productId: product.id },
          orderBy: { sortOrder: "asc" },
        });
        if (existing) {
          await tx.productImage.update({ where: { id: existing.id }, data: { url: imageUrl, alt: imageAlt } });
        } else {
          await tx.productImage.create({ data: { productId: product.id, url: imageUrl, alt: imageAlt } });
        }
      }
      return product;
    });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: id ? "product.update" : "product.create",
      entity: "Product",
      entityId: saved.id,
      meta: { name: saved.name, warnings: readiness.warnings.length },
    });
    revalidatePath("/products");
    revalidatePath(`/products/${encodeURIComponent(saved.slug)}`);
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${saved.id}`);
    const successMsg = readiness.warnings.length
      ? `محصول ذخیره شد. توجه کنترل کیفیت: ${readiness.warnings[0]}`
      : "محصول ذخیره شد.";
    flash(`/admin/products/${saved.id}`, "success", successMsg);
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    flash(id ? `/admin/products/${id}` : "/admin/products/new", "error", "ذخیرهٔ محصول ناموفق بود؛ نامک تکراری است؟");
  }
}

export async function toggleProductAction(formData: FormData): Promise<void> {
  const user = await guard("products.manage");
  const id = str(formData, "id");
  const product = await prisma.product.findUnique({
    where: { id },
    include: { _count: { select: { variants: { where: { isActive: true } } } } },
  });
  if (!product) flash("/admin/products", "error", "محصول یافت نشد.");

  const nextActive = !product.isActive;
  if (nextActive) {
    const readiness = evaluateProductPublishReadiness({
      name: product.name,
      slug: product.slug,
      categoryId: product.categoryId,
      description: product.description,
      isActive: true,
      dimensions: product.dimensions,
      thicknessMm: product.thicknessMm?.toString(),
      lengthMm: product.lengthMm?.toString(),
      standard: product.standard,
      unitWeightKg: product.unitWeightKg?.toString(),
      specs: (product.specs ?? {}) as Record<string, string>,
      variantsCount: product._count?.variants ?? 0,
      priceMode: product.priceMode,
      pricePublished: product.pricePublished,
      priceAmount: product.priceAmount?.toString(),
      priceSource: product.priceSource,
    });
    if (!readiness.ready) {
      flash("/admin/products", "error", `فعال‌سازی ممکن نیست (${product.name}): ${readiness.errors[0]}`);
    }
  }

  await prisma.product.update({ where: { id }, data: { isActive: nextActive } });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "product.toggle_active",
    entity: "Product",
    entityId: id,
    meta: { isActive: nextActive },
  });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  flash("/admin/products", "success", "وضعیت نمایش محصول تغییر کرد.");
}

/* ————————————— تنوع محصولات (Variants) ————————————— */

export async function saveVariantAction(formData: FormData): Promise<void> {
  const user = await guard("products.manage");
  const id = str(formData, "id");
  const productId = str(formData, "productId");
  const backPath = `/admin/products/${productId}`;

  const specs = Object.fromEntries(
    Array.from(formData.entries())
      .filter(([key]) => key.startsWith("vspec_"))
      .map(([key, value]) => [key.replace("vspec_", ""), String(value).trim()])
      .filter(([, value]) => value.length > 0),
  );

  const parsed = variantFormSchema.safeParse({
    productId,
    id: id || undefined,
    sku: formData.get("sku"),
    displayTitle: formData.get("displayTitle"),
    manufacturer: formData.get("manufacturer"),
    standard: formData.get("standard"),
    dimensions: formData.get("dimensions"),
    thicknessMm: formData.get("thicknessMm"),
    lengthMm: formData.get("lengthMm"),
    widthMm: formData.get("widthMm"),
    unitWeightKg: formData.get("unitWeightKg"),
    unitOfSale: formData.get("unitOfSale") || "شاخه",
    availability: formData.get("availability") || "UNKNOWN",
    isDefault: bool(formData, "isDefault"),
    isActive: bool(formData, "isActive"),
    sortOrder: formData.get("sortOrder") || 0,
    specs,
  });

  if (!parsed.success) {
    flash(backPath, "error", Object.values(fieldErrors(parsed.error))[0]);
  }
  const data = parsed.data;

  const product = await prisma.product.findUnique({
    where: { id: data.productId },
    include: { category: { include: { specFields: { orderBy: { sortOrder: "asc" } } } } },
  });
  if (!product) {
    flash("/admin/products", "error", "محصول یافت نشد.");
  }

  const displayTitle =
    data.displayTitle && data.displayTitle.trim().length > 0
      ? data.displayTitle.trim()
      : buildVariantDisplayTitle({
          productName: product.name,
          dimensions: data.dimensions,
          thicknessMm: data.thicknessMm,
          lengthMm: data.lengthMm,
          standard: data.standard,
          manufacturer: data.manufacturer,
          specs: data.specs,
        });

  try {
    if (data.isDefault) {
      await prisma.productVariant.updateMany({
        where: { productId: data.productId, ...(data.id ? { id: { not: data.id } } : {}) },
        data: { isDefault: false },
      });
    }

    const payload = {
      productId: data.productId,
      sku: data.sku,
      displayTitle,
      manufacturer: data.manufacturer ?? null,
      standard: data.standard ?? null,
      dimensions: data.dimensions ?? null,
      thicknessMm: data.thicknessMm ?? null,
      lengthMm: data.lengthMm ?? null,
      widthMm: data.widthMm ?? null,
      unitWeightKg: data.unitWeightKg ?? null,
      unitOfSale: data.unitOfSale,
      availability: data.availability,
      isDefault: data.isDefault,
      isActive: data.isActive,
      sortOrder: data.sortOrder,
      specs: (data.specs ?? {}) as Prisma.InputJsonValue,
    };

    const saved = data.id
      ? await prisma.productVariant.update({ where: { id: data.id }, data: payload })
      : await prisma.productVariant.create({ data: payload });

    await prisma.variantSpecValue.deleteMany({ where: { variantId: saved.id } });
    for (const field of product.category.specFields) {
      const value = data.specs?.[field.key];
      if (!value) continue;
      await prisma.variantSpecValue.create({
        data: {
          variantId: saved.id,
          specFieldId: field.id,
          key: field.key,
          label: field.label,
          value: String(value),
          unit: field.unit ?? null,
          sortOrder: field.sortOrder,
        },
      });
    }

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: data.id ? "variant.update" : "variant.create",
      entity: "ProductVariant",
      entityId: saved.id,
      meta: { productId: product.id, sku: saved.sku, displayTitle },
    });

    revalidatePath(`/products/${encodeURIComponent(product.slug)}`);
    revalidatePath(backPath);
    revalidatePath("/admin/prices");
    flash(backPath, "success", `تنوع «${displayTitle}» ذخیره شد.`);
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    flash(backPath, "error", "ذخیرهٔ تنوع ناموفق بود؛ کد SKU تکراری است؟");
  }
}

export async function deleteVariantAction(formData: FormData): Promise<void> {
  const user = await guard("products.manage");
  const id = str(formData, "id");
  const productId = str(formData, "productId");
  const backPath = `/admin/products/${productId}`;

  const variant = await prisma.productVariant.findUnique({ where: { id }, select: { id: true, sku: true } });
  if (!variant) flash(backPath, "error", "تنوع یافت نشد.");

  await prisma.variantSpecValue.deleteMany({ where: { variantId: id } }).catch(() => null);
  await prisma.productVariant.delete({ where: { id } }).catch(() => null);

  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "variant.delete",
    entity: "ProductVariant",
    entityId: id,
    meta: { productId, sku: variant.sku },
  });

  revalidatePath(backPath);
  revalidatePath("/products");
  flash(backPath, "success", "تنوع حذف شد.");
}

/* ————————————— قیمت‌ها ————————————— */

async function sellerPriceTerms(tx: Prisma.TransactionClient, inputUnit: string, viewedCurrency: string) {
  const settings = await tx.siteSetting.findUnique({
    where: { id: "singleton" },
    select: { currency: true },
  });
  const currency = settings?.currency === "RIAL" ? "RIAL" : "TOMAN";
  // Older forms included a currency prefix in the unit. Do not
  // silently relabel a submitted toman amount as rial (or vice versa).
  const supplied = /^(تومان|ریال)\s*[/／]\s*(.+)$/.exec(inputUnit.trim());
  if ((viewedCurrency && viewedCurrency !== currency) ||
      (supplied && supplied[1] !== (currency === "RIAL" ? "ریال" : "تومان"))) {
    flash("/admin/prices", "error", "ارز مبلغ با تنظیمات فعلی سایت هم‌خوان نیست؛ صفحه را تازه کنید.");
  }
  return { currency, unit: supplied?.[2].trim() ?? inputUnit };
}

export async function savePriceAction(formData: FormData): Promise<void> {
  const user = await guard("prices.manage");
  const parsed = priceFormSchema.safeParse({
    productId: formData.get("productId"),
    variantId: formData.get("variantId"),
    amount: formData.get("amount"),
    unit: formData.get("unit"),
    source: formData.get("source"),
    expiresHours: formData.get("expiresHours") || 24,
    note: formData.get("note"),
    published: bool(formData, "published"),
  });
  if (!parsed.success) {
    flash("/admin/prices", "error", Object.values(fieldErrors(parsed.error))[0]);
  }
  const data = parsed.data;
  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product) flash("/admin/prices", "error", "محصول یافت نشد.");

  const variant = data.variantId
    ? await prisma.productVariant.findFirst({ where: { id: data.variantId, productId: data.productId } })
    : null;
  if (data.variantId && !variant) {
    flash("/admin/prices", "error", "تنوع انتخاب‌شده متعلق به این محصول نیست.");
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + data.expiresHours * 3600 * 1000);

  try {
    await prisma.$transaction(async (tx) => {
      const { unit, currency } = await sellerPriceTerms(tx, data.unit, str(formData, "viewedCurrency"));
      await tx.priceEntry.create({
        data: {
          productId: data.productId,
          variantId: variant?.id ?? null,
          amount: data.amount,
          unit,
          currency,
          origin: "SELLER",
          effectiveAt: now,
          source: data.source,
          note: data.note ?? null,
          published: data.published,
          expiresAt,
          createdById: user.id,
        },
      });
      if (data.published) {
        if (variant) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: {
              priceMode: "FIXED",
              priceAmount: data.amount,
              priceUnit: unit,
              priceSource: data.source,
              pricePublished: true,
              priceUpdatedAt: now,
              priceExpiresAt: expiresAt,
            },
          });
        } else {
          await tx.product.update({
            where: { id: data.productId },
            data: {
              priceMode: "FIXED",
              priceAmount: data.amount,
              priceUnit: unit,
              priceSource: data.source,
              pricePublished: true,
              priceUpdatedAt: now,
              priceExpiresAt: expiresAt,
            },
          });
        }
      }
    });
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: data.published ? "price.publish" : "price.create_draft",
      entity: variant ? "ProductVariant" : "Product",
      entityId: variant ? variant.id : data.productId,
      meta: { amount: data.amount, unit: data.unit, source: data.source, expiresAt: expiresAt.toISOString() },
    });
    revalidatePath("/prices");
    revalidatePath(`/products/${encodeURIComponent(product.slug)}`);
    revalidatePath("/admin/prices");
    flash(
      "/admin/prices",
      "success",
      data.published ? "قیمت با تاریخ انقضا ثبت و منتشر شد." : "قیمت به‌صورت پیش‌نویس ثبت شد.",
    );
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    flash("/admin/prices", "error", "ثبت قیمت ناموفق بود.");
  }
}

export async function unpublishPriceAction(formData: FormData): Promise<void> {
  const user = await guard("prices.manage");
  const productId = str(formData, "productId");
  const variantId = str(formData, "variantId");
  if (variantId) {
    await prisma.productVariant.update({
      where: { id: variantId },
      data: { pricePublished: false, priceMode: "QUOTE", priceUpdatedAt: null, priceExpiresAt: null },
    });
  } else {
    await prisma.product.update({
      where: { id: productId },
      data: { pricePublished: false, priceMode: "QUOTE", priceUpdatedAt: null, priceExpiresAt: null },
    });
  }
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price.unpublish",
    entity: variantId ? "ProductVariant" : "Product",
    entityId: variantId || productId,
  });
  revalidatePath("/prices");
  revalidatePath("/admin/prices");
  flash("/admin/prices", "success", "انتشار قیمت متوقف شد؛ به حالت استعلامی بازگشت.");
}

export async function bulkUpdatePricesAction(formData: FormData): Promise<void> {
  const user = await guard("prices.manage");

  let rawTargets: { productId: string; variantId?: string }[] = [];
  const targetsJson = str(formData, "targetsJson");
  if (targetsJson) {
    try {
      const parsedJson = JSON.parse(targetsJson);
      if (Array.isArray(parsedJson)) {
        rawTargets = parsedJson
          .filter((item) => item && typeof item.productId === "string")
          .map((item) => ({
            productId: String(item.productId).trim(),
            variantId: item.variantId ? String(item.variantId).trim() : undefined,
          }));
      }
    } catch {
      flash("/admin/prices", "error", "ساختار لیست اقلام انتخاب‌شده معتبر نیست.");
    }
  } else {
    rawTargets = formData
      .getAll("targets")
      .map((entry) => String(entry).trim())
      .filter(Boolean)
      .map((token) => {
        const [productId, variantId] = token.split("::");
        return { productId: productId ?? "", variantId: variantId || undefined };
      })
      .filter((t) => t.productId.length > 0);
  }

  const parsed = bulkPriceFormSchema.safeParse({
    targets: rawTargets,
    amount: formData.get("amount"),
    unit: formData.get("unit"),
    source: formData.get("source"),
    expiresHours: formData.get("expiresHours") || 24,
    note: formData.get("note"),
    published: bool(formData, "published"),
  });

  if (!parsed.success) {
    flash("/admin/prices", "error", Object.values(fieldErrors(parsed.error))[0]);
  }

  const data = parsed.data;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + data.expiresHours * 3600 * 1000);

  // Deduplicate targets cleanly
  const deduped = new Map<string, { productId: string; variantId?: string }>();
  for (const t of data.targets) {
    const key = `${t.productId}::${t.variantId ?? ""}`;
    if (!deduped.has(key)) deduped.set(key, t);
  }
  const uniqueTargets = Array.from(deduped.values());

  const updatedProducts = new Set<string>();
  let updatedCount = 0;

  try {
    await prisma.$transaction(async (tx) => {
      const { unit, currency } = await sellerPriceTerms(tx, data.unit, str(formData, "viewedCurrency"));
      for (const target of uniqueTargets) {
        const product = await tx.product.findUnique({
          where: { id: target.productId },
          select: { id: true, slug: true },
        });
        if (!product) continue;

        let validVariantId: string | null = null;
        if (target.variantId) {
          const variant = await tx.productVariant.findFirst({
            where: { id: target.variantId, productId: product.id },
            select: { id: true },
          });
          if (!variant) continue;
          validVariantId = variant.id;
        }

        await tx.priceEntry.create({
          data: {
            productId: product.id,
            variantId: validVariantId,
            amount: data.amount,
            unit,
            currency,
            origin: "SELLER",
            effectiveAt: now,
            source: data.source,
            note: data.note ?? null,
            published: data.published,
            expiresAt,
            createdById: user.id,
          },
        });

        if (data.published) {
          if (validVariantId) {
            await tx.productVariant.update({
              where: { id: validVariantId },
              data: {
                priceMode: "FIXED",
                priceAmount: data.amount,
                priceUnit: unit,
                priceSource: data.source,
                pricePublished: true,
                priceUpdatedAt: now,
                priceExpiresAt: expiresAt,
              },
            });
          } else {
            await tx.product.update({
              where: { id: product.id },
              data: {
                priceMode: "FIXED",
                priceAmount: data.amount,
                priceUnit: unit,
                priceSource: data.source,
                pricePublished: true,
                priceUpdatedAt: now,
                priceExpiresAt: expiresAt,
              },
            });
          }
        }

        updatedProducts.add(product.slug);
        updatedCount += 1;
      }
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    flash("/admin/prices", "error", "به‌روزرسانی گروهی قیمت ناموفق بود.");
  }

  if (updatedCount === 0) {
    flash("/admin/prices", "error", "هیچ محصول یا تنوع معتبری برای به‌روزرسانی یافت نشد.");
  }

  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price.bulk_update",
    entity: "PriceEntry",
    entityId: "bulk",
    meta: {
      count: updatedCount,
      amount: data.amount,
      unit: data.unit,
      source: data.source,
      published: data.published,
      expiresAt: expiresAt.toISOString(),
    },
  });

  revalidatePath("/");
  revalidatePath("/prices");
  revalidatePath("/products");
  for (const slug of updatedProducts) {
    revalidatePath(`/products/${encodeURIComponent(slug)}`);
  }
  revalidatePath("/admin/prices");

  flash(
    "/admin/prices",
    "success",
    data.published
      ? `قیمت ${updatedCount} قلم با موفقیت ثبت و منتشر شد.`
      : `قیمت ${updatedCount} قلم به‌صورت پیش‌نویس ثبت شد.`,
  );
}

/* ————————————— استعلام‌ها ————————————— */

export async function updateInquiryAction(formData: FormData): Promise<void> {
  const user = await guard("inquiries.manage");
  const id = str(formData, "id");
  const status = str(formData, "status") as
    | "NEW"
    | "IN_PROGRESS"
    | "WAITING_CUSTOMER"
    | "QUOTED"
    | "CLOSED"
    | "CANCELLED"
    | "SPAM";
  const adminNote = sanitizeText(str(formData, "adminNote"), 4000);
  const assignToMe = bool(formData, "assignToMe");

  const updated = await prisma.inquiry.update({
    where: { id },
    data: {
      status,
      adminNote: adminNote || null,
      ...(assignToMe ? { assignedToId: user.id } : {}),
    },
  });
  await prisma.inquiryEvent.create({
    data: { inquiryId: id, status, note: adminNote || null, userId: user.id },
  });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "inquiry.update",
    entity: "Inquiry",
    entityId: id,
    meta: { status, trackingCode: updated.trackingCode },
  });
  revalidatePath(`/admin/inquiries/${id}`);
  flash(`/admin/inquiries/${id}`, "success", "وضعیت استعلام به‌روزرسانی شد.");
}

export async function addInquiryNoteAction(formData: FormData): Promise<void> {
  const user = await guard("inquiries.manage");
  const id = str(formData, "id");
  const note = sanitizeText(str(formData, "note"), 2000);
  if (!note) flash(`/admin/inquiries/${id}`, "error", "متن یادداشت خالی است.");
  await prisma.inquiryEvent.create({ data: { inquiryId: id, note, userId: user.id } });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "inquiry.note",
    entity: "Inquiry",
    entityId: id,
  });
  revalidatePath(`/admin/inquiries/${id}`);
  flash(`/admin/inquiries/${id}`, "success", "یادداشت ثبت شد.");
}

/* ————————————— مقالات ————————————— */

export async function saveArticleAction(formData: FormData): Promise<void> {
  const user = await guard("content.manage");
  const id = str(formData, "id");
  const parsed = articleFormSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    contentMd: formData.get("contentMd"),
    coverImageUrl: formData.get("coverImageUrl"),
    coverAlt: formData.get("coverAlt"),
    cluster: formData.get("cluster"),
    readMinutes: formData.get("readMinutes") || 5,
    status: formData.get("status") || "DRAFT",
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    authorName: formData.get("authorName"),
    tags: formData.get("tags"),
    relatedProductSlugs: formData.get("relatedProductSlugs"),
  });
  if (!parsed.success) {
    flash(id ? `/admin/articles/${id}` : "/admin/articles/new", "error", Object.values(fieldErrors(parsed.error))[0]);
  }
  const data = parsed.data;
  const existing = id ? await prisma.article.findUnique({ where: { id } }) : null;
  const status = data.status;
  const publishedAt =
    status === "PUBLISHED" ? (existing?.publishedAt ?? new Date()) : (existing?.publishedAt ?? null);

  try {
    const saved = id
      ? await prisma.article.update({
          where: { id },
          data: {
            ...data,
            status,
            publishedAt,
            coverImageUrl: data.coverImageUrl ?? null,
            tags: parseCsv(data.tags),
            relatedProductSlugs: parseCsv(data.relatedProductSlugs),
            authorName: data.authorName ?? existing?.authorName ?? user.name,
            authorId: existing?.authorId ?? user.id,
          },
        })
      : await prisma.article.create({
          data: {
            ...data,
            status,
            publishedAt,
            coverImageUrl: data.coverImageUrl ?? null,
            tags: parseCsv(data.tags),
            relatedProductSlugs: parseCsv(data.relatedProductSlugs),
            authorName: data.authorName ?? user.name,
            authorId: user.id,
          },
        });
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: id ? "article.update" : "article.create",
      entity: "Article",
      entityId: saved.id,
      meta: { status, slug: saved.slug },
    });
    revalidatePath("/blog");
    revalidatePath(`/blog/${saved.slug}`);
    flash("/admin/articles", "success", "مقاله ذخیره شد.");
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    flash(id ? `/admin/articles/${id}` : "/admin/articles/new", "error", "ذخیره ناموفق بود؛ نامک تکراری است؟");
  }
}

/* ————————————— صفحه‌های فرود ————————————— */

export async function saveLandingAction(formData: FormData): Promise<void> {
  const user = await guard("landing.manage");
  const id = str(formData, "id");
  const faqRaw = str(formData, "faq");
  let faq: { question: string; answer: string }[] | null = null;
  if (faqRaw) {
    try {
      const parsedFaq = JSON.parse(faqRaw);
      if (!Array.isArray(parsedFaq)) throw new Error("faq");
      faq = parsedFaq
        .filter((item) => item && item.question && item.answer)
        .map((item) => ({ question: String(item.question), answer: String(item.answer) }));
    } catch {
      flash(id ? `/admin/landing/${id}` : "/admin/landing/new", "error", "قالب FAQ معتبر نیست (JSON آرایه).");
    }
  }
  const parsed = landingFormSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    metaTitle: formData.get("metaTitle"),
    metaDescription: formData.get("metaDescription"),
    summary: formData.get("summary"),
    contentMd: formData.get("contentMd"),
    faq: faqRaw,
    relatedCategorySlugs: formData.get("relatedCategorySlugs"),
    relatedArticleSlugs: formData.get("relatedArticleSlugs"),
    cluster: formData.get("cluster"),
    isActive: bool(formData, "isActive"),
    sortOrder: formData.get("sortOrder") || 0,
  });
  if (!parsed.success) {
    flash(id ? `/admin/landing/${id}` : "/admin/landing/new", "error", Object.values(fieldErrors(parsed.error))[0]);
  }
  const data = parsed.data;
  try {
    const saved = id
      ? await prisma.landingPage.update({
          where: { id },
          data: {
            ...data,
            faq: faq ? (faq as Prisma.InputJsonValue) : undefined,
            relatedCategorySlugs: parseCsv(data.relatedCategorySlugs),
            relatedArticleSlugs: parseCsv(data.relatedArticleSlugs),
          },
        })
      : await prisma.landingPage.create({
          data: {
            ...data,
            faq: faq ? (faq as Prisma.InputJsonValue) : undefined,
            relatedCategorySlugs: parseCsv(data.relatedCategorySlugs),
            relatedArticleSlugs: parseCsv(data.relatedArticleSlugs),
          },
        });
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: id ? "landing.update" : "landing.create",
      entity: "LandingPage",
      entityId: saved.id,
      meta: { slug: saved.slug },
    });
    revalidatePath(`/${saved.slug}`);
    flash("/admin/landing", "success", "صفحهٔ فرود ذخیره شد.");
  } catch (error) {
    unstable_rethrow(error);
    flash(id ? `/admin/landing/${id}` : "/admin/landing/new", "error", "ذخیره ناموفق بود؛ نامک تکراری است؟");
  }
}

/* ————————————— صفحهٔ اصلی ————————————— */

export async function saveHomeSectionAction(formData: FormData): Promise<void> {
  const user = await guard("homepage.manage");
  const key = str(formData, "key");
  const dataRaw = str(formData, "data");
  let data: Prisma.InputJsonValue | undefined;
  if (dataRaw) {
    try {
      data = JSON.parse(dataRaw) as Prisma.InputJsonValue;
    } catch {
      flash("/admin/homepage", "error", `JSON بخش «${key}» معتبر نیست.`);
    }
  }
  await prisma.homeSection.upsert({
    where: { key },
    create: {
      key,
      title: str(formData, "title") || null,
      subtitle: str(formData, "subtitle") || null,
      body: str(formData, "body") || null,
      data,
      isActive: bool(formData, "isActive"),
    },
    update: {
      title: str(formData, "title") || null,
      subtitle: str(formData, "subtitle") || null,
      body: str(formData, "body") || null,
      data,
      isActive: bool(formData, "isActive"),
    },
  });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "home.section_update",
    entity: "HomeSection",
    entityId: key,
  });
  revalidatePath("/");
  flash("/admin/homepage", "success", "بخش صفحهٔ اصلی ذخیره شد.");
}

/* ————————————— منو ————————————— */

export async function saveNavigationAction(formData: FormData): Promise<void> {
  const user = await guard("navigation.manage");
  const id = str(formData, "id");
  const parsed = navigationFormSchema.safeParse({
    label: formData.get("label"),
    href: formData.get("href"),
    location: formData.get("location") || "HEADER",
    parentId: formData.get("parentId"),
    sortOrder: formData.get("sortOrder") || 0,
    isActive: bool(formData, "isActive"),
    openInNewTab: bool(formData, "openInNewTab"),
  });
  if (!parsed.success) flash("/admin/navigation", "error", Object.values(fieldErrors(parsed.error))[0]);
  const data = parsed.data;
  const payload = { ...data, parentId: data.parentId ?? null };
  const saved = id
    ? await prisma.navigationItem.update({ where: { id }, data: payload })
    : await prisma.navigationItem.create({ data: payload });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: id ? "navigation.update" : "navigation.create",
    entity: "NavigationItem",
    entityId: saved.id,
  });
  revalidatePath("/");
  flash("/admin/navigation", "success", "آیتم منو ذخیره شد.");
}

export async function deleteNavigationAction(formData: FormData): Promise<void> {
  const user = await guard("navigation.manage");
  const id = str(formData, "id");
  await prisma.navigationItem.delete({ where: { id } }).catch(() => null);
  await logAudit({ userId: user.id, actorEmail: user.email, action: "navigation.delete", entity: "NavigationItem", entityId: id });
  revalidatePath("/");
  flash("/admin/navigation", "success", "آیتم منو حذف شد.");
}

/* ————————————— ریدایرکت ————————————— */

export async function saveRedirectAction(formData: FormData): Promise<void> {
  const user = await guard("redirects.manage");
  const id = str(formData, "id");
  const parsed = redirectFormSchema.safeParse({
    fromPath: formData.get("fromPath"),
    toPath: formData.get("toPath"),
    statusCode: formData.get("statusCode") || 301,
    note: formData.get("note"),
    isActive: bool(formData, "isActive"),
  });
  if (!parsed.success) flash("/admin/redirects", "error", Object.values(fieldErrors(parsed.error))[0]);
  const data = parsed.data;
  try {
    const saved = id
      ? await prisma.redirect.update({ where: { id }, data })
      : await prisma.redirect.create({ data });
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: id ? "redirect.update" : "redirect.create",
      entity: "Redirect",
      entityId: saved.id,
      meta: { from: data.fromPath, to: data.toPath, status: data.statusCode },
    });
    revalidatePath("/api/redirects-map");
    revalidatePath(data.fromPath);
    flash("/admin/redirects", "success", "ریدایرکت ذخیره شد.");
  } catch (error) {
    unstable_rethrow(error);
    flash("/admin/redirects", "error", "ذخیره ناموفق بود؛ مسیر مبدأ تکراری است؟");
  }
}

export async function deleteRedirectAction(formData: FormData): Promise<void> {
  const user = await guard("redirects.manage");
  const id = str(formData, "id");
  await prisma.redirect.delete({ where: { id } }).catch(() => null);
  await logAudit({ userId: user.id, actorEmail: user.email, action: "redirect.delete", entity: "Redirect", entityId: id });
  revalidatePath("/api/redirects-map");
  flash("/admin/redirects", "success", "ریدایرکت حذف شد.");
}

/* ————————————— تنظیمات ————————————— */

export async function saveSettingsAction(formData: FormData): Promise<void> {
  const user = await guard("settings.manage");
  const parsed = settingsFormSchema.safeParse({
    brandName: formData.get("brandName"),
    brandLatin: formData.get("brandLatin") || "Ahan Agrin",
    slogan: formData.get("slogan"),
    managerName: formData.get("managerName"),
    phone: formData.get("phone"),
    mobile: formData.get("mobile"),
    whatsapp: formData.get("whatsapp"),
    landline: formData.get("landline"),
    email: formData.get("email"),
    officeAddress: formData.get("officeAddress"),
    officePostalCode: formData.get("officePostalCode"),
    officeHours: formData.get("officeHours"),
    officeMapUrl: formData.get("officeMapUrl"),
    warehouseAddress: formData.get("warehouseAddress"),
    warehouseMapUrl: formData.get("warehouseMapUrl"),
    warehouseNote: formData.get("warehouseNote"),
    salesCoverage: formData.get("salesCoverage"),
    deliveryNote: formData.get("deliveryNote"),
    currency: formData.get("currency") || "TOMAN",
    logoUrl: formData.get("logoUrl"),
    aboutShort: formData.get("aboutShort"),
    priceDisclaimer: formData.get("priceDisclaimer"),
    pricesEnabled: bool(formData, "pricesEnabled"),
    priceStaleHours: formData.get("priceStaleHours") || 48,
    emailNotificationsEnabled: bool(formData, "emailNotificationsEnabled"),
    notificationEmail: formData.get("notificationEmail"),
    smsNotificationsEnabled: bool(formData, "smsNotificationsEnabled"),
    whatsappMessageTemplate: formData.get("whatsappMessageTemplate"),
  });
  if (!parsed.success) flash("/admin/settings", "error", Object.values(fieldErrors(parsed.error))[0]);
  const data = { ...parsed.data };
  // فیلدهای سئو و تحلیل از صفحهٔ /admin/seo مدیریت می‌شوند؛ در ذخیرهٔ تنظیمات عمومی بازنویسی نشوند
  if (!formData.has("analyticsEnabled")) delete (data as Record<string, unknown>).analyticsEnabled;
  if (!formData.has("gaMeasurementId")) delete (data as Record<string, unknown>).gaMeasurementId;
  if (!formData.has("gtmContainerId")) delete (data as Record<string, unknown>).gtmContainerId;
  if (!formData.has("searchConsoleVerification")) delete (data as Record<string, unknown>).searchConsoleVerification;
  await prisma.siteSetting.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", ...data },
    update: data,
  });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "settings.update",
    entity: "SiteSetting",
    entityId: "singleton",
    meta: { pricesEnabled: data.pricesEnabled },
  });
  revalidatePath("/", "layout");
  flash("/admin/settings", "success", "تنظیمات ذخیره شد.");
}

/* ————————————— کاربران ————————————— */

export async function saveUserAction(formData: FormData): Promise<void> {
  const user = await guard("users.manage");
  const id = str(formData, "id");
  const parsed = userFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    role: formData.get("role"),
    isActive: bool(formData, "isActive"),
    password: formData.get("password"),
  });
  if (!parsed.success) flash("/admin/users", "error", Object.values(fieldErrors(parsed.error))[0]);
  const data = parsed.data;

  if (id === user.id && (!data.isActive || data.role !== "SUPER_ADMIN")) {
    flash("/admin/users", "error", "نمی‌توانید دسترسی مدیر ارشد خودتان را حذف کنید.");
  }
  if (data.password) {
    const issues = passwordIssues(data.password);
    if (issues.length) flash("/admin/users", "error", issues[0]);
  }
  try {
    if (id) {
      await prisma.user.update({
        where: { id },
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone ?? null,
          role: data.role,
          isActive: data.isActive,
          ...(data.password ? { passwordHash: await hashPassword(data.password) } : {}),
        },
      });
      if (data.password) {
        await prisma.session.deleteMany({ where: { userId: id } });
      }
    } else {
      if (!data.password) flash("/admin/users", "error", "برای کاربر جدید گذرواژه الزامی است.");
      await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone ?? null,
          role: data.role,
          isActive: data.isActive,
          passwordHash: await hashPassword(data.password as string),
        },
      });
    }
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: id ? "user.update" : "user.create",
      entity: "User",
      entityId: id || data.email,
      meta: { role: data.role, isActive: data.isActive },
    });
    flash("/admin/users", "success", "کاربر ذخیره شد.");
  } catch (error) {
    unstable_rethrow(error);
    flash("/admin/users", "error", "ذخیره ناموفق بود؛ ایمیل تکراری است؟");
  }
}

/* ————————————— رسانه ————————————— */

const MEDIA_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export async function uploadMediaAction(formData: FormData): Promise<void> {
  const user = await guard("media.manage");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    flash("/admin/media", "error", "فایلی انتخاب نشده است.");
  }
  if (file.size > ALLOWED_UPLOAD_BYTES) {
    flash("/admin/media", "error", "حجم فایل باید کمتر از ۵ مگابایت باشد.");
  }
  if (!MEDIA_TYPES[file.type]) {
    flash("/admin/media", "error", "فرمت مجاز: JPG، PNG، WebP یا AVIF.");
  }
  const dir = path.join(process.cwd(), "public", "media");
  await mkdir(dir, { recursive: true });
  const filename = `${randomUUID()}${MEDIA_TYPES[file.type]}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  // نوع اعلام‌شده کافی نیست؛ محتوای واقعی فایل باید تصویر معتبر باشد
  if (!hasValidFileSignature(file.type, buffer)) {
    flash("/admin/media", "error", "محتوای فایل با فرمت اعلام‌شده مطابقت ندارد.");
  }
  await writeFile(path.join(dir, filename), buffer, { flag: "wx" });
  const url = `/media/${filename}`;
  await prisma.mediaAsset.create({
    data: {
      url,
      filename: filename,
      mimeType: file.type,
      sizeBytes: file.size,
      alt: str(formData, "alt") || null,
      uploadedById: user.id,
    },
  });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "media.upload",
    entity: "MediaAsset",
    entityId: url,
    meta: { size: file.size, type: file.type },
  });
  flash("/admin/media", "success", `فایل بارگذاری شد: ${url}`);
}

export async function deleteMediaAction(formData: FormData): Promise<void> {
  const user = await guard("media.manage");
  const id = str(formData, "id");
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) flash("/admin/media", "error", "فایل یافت نشد.");
  await prisma.mediaAsset.delete({ where: { id } }).catch(() => null);
  if (asset.url.startsWith("/media/")) {
    try {
      const mediaRoot = path.join(process.cwd(), "public", "media");
      const safePath = resolvePathInsideRoot(mediaRoot, asset.url);
      await unlink(safePath).catch(() => null);
    } catch {
      // مسیر نامعتبر نادیده گرفته می‌شود
    }
  }
  await logAudit({ userId: user.id, actorEmail: user.email, action: "media.delete", entity: "MediaAsset", entityId: asset.url });
  flash("/admin/media", "success", "فایل حذف شد.");
}

/* ————————————— سئو و تحلیل ————————————— */

export async function saveSeoAction(formData: FormData): Promise<void> {
  const user = await guard("seo.manage");
  const optional = (key: string) => str(formData, key) || null;
  const gaMeasurementId = optional("gaMeasurementId");
  const gtmContainerId = optional("gtmContainerId");
  if (gaMeasurementId && !/^G-[A-Z0-9]{4,20}$/i.test(gaMeasurementId)) {
    flash("/admin/seo", "error", "شناسهٔ GA4 باید با G- شروع شود.");
  }
  if (gtmContainerId && !/^GTM-[A-Z0-9]{4,20}$/i.test(gtmContainerId)) {
    flash("/admin/seo", "error", "شناسهٔ Tag Manager باید با GTM- شروع شود.");
  }

  const searchConsoleVerification = normalizeSearchConsoleToken(optional("searchConsoleVerification"));

  const { FALLBACK_SETTINGS } = await import("@/lib/settings");
  await prisma.siteSetting.upsert({
    where: { id: "singleton" },
    create: {
      id: "singleton",
      phone: FALLBACK_SETTINGS.phone,
      mobile: FALLBACK_SETTINGS.mobile,
      whatsapp: FALLBACK_SETTINGS.whatsapp,
      landline: FALLBACK_SETTINGS.landline,
      email: FALLBACK_SETTINGS.email,
      officeAddress: FALLBACK_SETTINGS.officeAddress,
      warehouseAddress: FALLBACK_SETTINGS.warehouseAddress,
      salesCoverage: FALLBACK_SETTINGS.salesCoverage,
      deliveryNote: FALLBACK_SETTINGS.deliveryNote,
      analyticsEnabled: bool(formData, "analyticsEnabled"),
      gaMeasurementId,
      gtmContainerId,
      searchConsoleVerification,
      priceDisclaimer: optional("priceDisclaimer"),
    },
    update: {
      analyticsEnabled: bool(formData, "analyticsEnabled"),
      gaMeasurementId,
      gtmContainerId,
      searchConsoleVerification,
      priceDisclaimer: optional("priceDisclaimer"),
    },
  });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "seo.update",
    entity: "SiteSetting",
    entityId: "singleton",
    meta: { analyticsEnabled: bool(formData, "analyticsEnabled") },
  });
  revalidatePath("/", "layout");
  flash("/admin/seo", "success", "تنظیمات سئو و تحلیل ذخیره شد.");
}

/* ————————————— برداشت روزانهٔ ترب ————————————— */

export async function saveTorobSnapshotAction(formData: FormData) {
  const user = await guard("prices.manage");
  const { parseTorobPaste, saveTorobSnapshot } = await import("@/lib/torob-snapshot");
  const items = parseTorobPaste(String(formData.get("paste") ?? "").slice(0, 300_000));
  if (items.length === 0) flash("/admin/prices/torob", "error", "هیچ ردیف معتبری (عنوان | قیمت) پیدا نشد.");
  const saved = await saveTorobSnapshot(items, user.id);
  await logAudit({
    action: "price_bot.torob_snapshot",
    entity: "ExternalPriceSnapshot",
    entityId: saved.id,
    userId: user.id,
    actorEmail: user.email,
    meta: { items: saved.itemCount },
  });
  revalidatePath("/admin/prices/torob");
  flash("/admin/prices/torob", "success", `برداشت ترب با ${saved.itemCount} ردیف ثبت شد؛ اجرای بعدی ربات از آن استفاده می‌کند.`);
}
