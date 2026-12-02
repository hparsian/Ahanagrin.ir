import { z } from "zod";
import { isValidIranMobile, normalizePhone, toEnglishDigits } from "@/lib/format";
import { isSafeRedirectTarget } from "@/lib/redirect-safety";

const emptyToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

export const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

export const phoneSchema = z
  .string({ required_error: "شمارهٔ تماس الزامی است." })
  .transform((v) => normalizePhone(v))
  .refine((v) => v.length >= 8 && v.length <= 15 && /^\d+$/.test(v), {
    message: "شمارهٔ تماس معتبر نیست. نمونه: ۰۹۱۲۱۲۳۴۵۶۷",
  });

export const mobileSchema = z
  .string()
  .transform((v) => normalizePhone(v))
  .refine(isValidIranMobile, { message: "شمارهٔ موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد." });

export const inquiryTypeSchema = z.enum(["QUOTE", "PRE_INVOICE", "ORDER_INQUIRY", "CONTACT"]);

export const inquirySchema = z
  .object({
    type: inquiryTypeSchema.default("QUOTE"),
    name: z
      .string({ required_error: "نام و نام خانوادگی الزامی است." })
      .trim()
      .min(2, "نام باید حداقل ۲ کاراکتر باشد.")
      .max(80, "نام بیش از حد بلند است."),
    phone: phoneSchema,
    company: optionalText(120),
    email: z.preprocess(emptyToUndefined, z.string().email("ایمیل معتبر نیست.").optional()),
    categoryId: optionalText(40),
    productId: optionalText(40),
    variantId: optionalText(40),
    productNameText: optionalText(200),
    specsText: optionalText(600),
    specsSnapshotJson: optionalText(4000),
    quantity: z.preprocess(
      (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
      z.number().int("تعداد باید عدد صحیح باشد.").positive("تعداد باید بزرگ‌تر از صفر باشد.").max(1_000_000).optional(),
    ),
    unit: optionalText(30),
    city: optionalText(80),
    description: optionalText(3000),
    preferredContact: z.enum(["PHONE", "WHATSAPP", "SMS", "EMAIL"]).default("PHONE"),
    trackingCode: optionalText(24),
    sourcePath: optionalText(300),
    // ضد ربات
    website: z.string().max(0, "درخواست مشکوک است.").optional().default(""),
    formStartedAt: z.preprocess(
      (v) => (v === "" || v === undefined ? undefined : Number(v)),
      z.number().optional(),
    ),
  })
  .strict();

export type InquiryInput = z.infer<typeof inquirySchema>;

export const searchSchema = z.object({
  q: z.string().trim().max(100, "عبارت جست‌وجو طولانی است.").optional().default(""),
  page: z.coerce.number().int().min(1).max(50).optional().default(1),
});

export const trackingLookupSchema = z.object({
  trackingCode: z
    .string({ required_error: "کد پیگیری الزامی است." })
    .transform((v) => toEnglishDigits(v).trim().toUpperCase())
    .refine((v) => /^AG-[A-Z0-9]{4,12}$/.test(v), {
      message: "کد پیگیری باید با قالب AG-XXXXXX وارد شود.",
    }),
  phone: phoneSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("ایمیل معتبر نیست."),
  password: z.string().min(1, "گذرواژه الزامی است.").max(200),
});

/* ————— مدیریت ————— */

export const slugSchema = z
  .string()
  .trim()
  .min(2, "نامک الزامی است.")
  .max(120, "نامک طولانی است.")
  .regex(/^[\p{L}\p{N}][\p{L}\p{N}-]*$/u, "نامک فقط شامل حروف، اعداد و خط تیره باشد.");

export const productFormSchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug: slugSchema,
  categoryId: z.string().min(1, "دسته‌بندی الزامی است."),
  brand: optionalText(120),
  manufacturer: optionalText(120),
  description: z.string().trim().min(30, "توضیحات باید حداقل ۳۰ کاراکتر باشد.").max(12000),
  application: optionalText(4000),
  standard: optionalText(200),
  dimensions: optionalText(120),
  thicknessMm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().positive().max(1000).optional(),
  ),
  lengthMm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().positive().max(60000).optional(),
  ),
  widthMm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().positive().max(60000).optional(),
  ),
  unitWeightKg: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().positive().max(100000).optional(),
  ),
  unitOfSale: z.string().trim().min(1).max(40).default("شاخه"),
  availability: z.enum(["IN_STOCK", "ORDER_ONLY", "OUT_OF_STOCK", "UNKNOWN"]).default("UNKNOWN"),
  priceMode: z.enum(["QUOTE", "FIXED"]).default("QUOTE"),
  priceAmount: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : String(v)),
    z.string().regex(/^\d{1,15}$/, "قیمت باید عدد صحیح باشد.").optional(),
  ),
  priceUnit: optionalText(40),
  priceSource: optionalText(200),
  priceExpiresHours: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().int().min(1).max(720).optional(),
  ),
  pricePublished: z.coerce.boolean().default(false),
  seoTitle: optionalText(120),
  seoDescription: optionalText(300),
  featured: z.coerce.boolean().default(false),
  isActive: z.coerce.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  tags: optionalText(400),
  specs: z.record(z.string(), z.string().max(400)).optional(),
});

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: slugSchema,
  shortName: optionalText(80),
  tagline: optionalText(200),
  description: z.string().trim().min(20, "توضیحات کوتاه است.").max(6000),
  imageUrl: optionalText(500),
  imageAlt: optionalText(200),
  iconKey: optionalText(40),
  specTemplateKey: optionalText(60),
  parentId: optionalText(40),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.coerce.boolean().default(true),
  featured: z.coerce.boolean().default(false),
  seoTitle: optionalText(120),
  seoDescription: optionalText(300),
});

export const articleFormSchema = z.object({
  title: z.string().trim().min(5).max(200),
  slug: slugSchema,
  excerpt: z.string().trim().min(20, "خلاصه کوتاه است.").max(400),
  contentMd: z.string().trim().min(200, "متن مقاله باید حداقل ۲۰۰ کاراکتر باشد.").max(60000),
  coverImageUrl: optionalText(500),
  coverAlt: optionalText(200),
  cluster: optionalText(80),
  readMinutes: z.coerce.number().int().min(1).max(90).default(5),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  seoTitle: optionalText(120),
  seoDescription: optionalText(300),
  authorName: optionalText(120),
  tags: optionalText(400),
  relatedProductSlugs: optionalText(600),
});

export const landingFormSchema = z.object({
  title: z.string().trim().min(5).max(200),
  slug: slugSchema,
  metaTitle: z.string().trim().min(10).max(120),
  metaDescription: z.string().trim().min(30).max(300),
  summary: z.string().trim().min(30).max(500),
  contentMd: z.string().trim().min(300).max(60000),
  faq: optionalText(8000),
  relatedCategorySlugs: optionalText(600),
  relatedArticleSlugs: optionalText(600),
  cluster: optionalText(80),
  isActive: z.coerce.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const priceFormSchema = z.object({
  productId: z.string().min(1, "محصول الزامی است."),
  variantId: optionalText(40),
  amount: z.preprocess(
    (v) => String(v ?? ""),
    z.string().regex(/^\d{1,15}$/, "قیمت باید عدد صحیح و بدون جداکننده باشد."),
  ),
  unit: z.string().trim().min(1, "واحد الزامی است.").max(40),
  source: z.string().trim().min(2, "منبع قیمت الزامی است.").max(200),
  expiresHours: z.coerce.number().int().min(1).max(720).default(24),
  note: optionalText(300),
  published: z.coerce.boolean().default(false),
});

export const bulkPriceTargetSchema = z.object({
  productId: z.string().min(1),
  variantId: optionalText(40),
});

export const bulkPriceFormSchema = z.object({
  targets: z
    .array(bulkPriceTargetSchema)
    .min(1, "حداقل یک محصول یا تنوع را برای به‌روزرسانی انتخاب کنید.")
    .max(200, "در هر مرحله حداکثر ۲۰۰ مورد قابل به‌روزرسانی است."),
  amount: z.preprocess(
    (v) => String(v ?? ""),
    z.string().regex(/^\d{1,15}$/, "قیمت باید عدد صحیح و بدون جداکننده باشد."),
  ),
  unit: z.string().trim().min(1, "واحد الزامی است.").max(40),
  source: z.string().trim().min(2, "منبع قیمت الزامی است.").max(200),
  expiresHours: z.coerce.number().int().min(1).max(720).default(24),
  note: optionalText(300),
  published: z.coerce.boolean().default(true),
});

export const variantFormSchema = z.object({
  productId: z.string().min(1, "محصول الزامی است."),
  id: optionalText(40),
  sku: z
    .string()
    .trim()
    .min(2, "کد تنوع (SKU) الزامی است.")
    .max(60)
    .regex(/^[A-Za-z0-9_-]+$/, "کد تنوع فقط شامل حروف لاتین، اعداد، خط تیره و زیرخط باشد."),
  displayTitle: optionalText(200),
  manufacturer: optionalText(120),
  standard: optionalText(120),
  dimensions: optionalText(120),
  thicknessMm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().positive().max(1000).optional(),
  ),
  lengthMm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().positive().max(60000).optional(),
  ),
  widthMm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().positive().max(60000).optional(),
  ),
  unitWeightKg: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().positive().max(100000).optional(),
  ),
  unitOfSale: z.string().trim().min(1).max(40).default("شاخه"),
  availability: z.enum(["IN_STOCK", "ORDER_ONLY", "OUT_OF_STOCK", "UNKNOWN"]).default("UNKNOWN"),
  isDefault: z.coerce.boolean().default(false),
  isActive: z.coerce.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  specs: z.record(z.string(), z.string().max(400)).optional(),
});

export const settingsFormSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  brandLatin: z.string().trim().max(80).default("Ahan Agrin"),
  slogan: optionalText(200),
  managerName: optionalText(120),
  phone: optionalText(30),
  mobile: optionalText(30),
  whatsapp: optionalText(30),
  landline: optionalText(30),
  email: z.preprocess(emptyToUndefined, z.string().email("ایمیل معتبر نیست.").optional()),
  officeAddress: optionalText(400),
  officePostalCode: optionalText(20),
  officeHours: optionalText(120),
  officeMapUrl: z.preprocess(emptyToUndefined, z.string().url("لینک نقشه معتبر نیست.").optional()),
  warehouseAddress: optionalText(400),
  warehouseMapUrl: z.preprocess(emptyToUndefined, z.string().url("لینک نقشه معتبر نیست.").optional()),
  warehouseNote: optionalText(400),
  salesCoverage: optionalText(200),
  deliveryNote: optionalText(300),
  currency: z.enum(["TOMAN", "RIAL"]).default("TOMAN"),
  logoUrl: optionalText(500),
  aboutShort: optionalText(1200),
  priceDisclaimer: optionalText(400),
  pricesEnabled: z.coerce.boolean().default(false),
  priceStaleHours: z.coerce.number().int().min(1).max(720).default(48),
  emailNotificationsEnabled: z.coerce.boolean().default(false),
  notificationEmail: z.preprocess(emptyToUndefined, z.string().email().optional()),
  smsNotificationsEnabled: z.coerce.boolean().default(false),
  analyticsEnabled: z.coerce.boolean().default(false),
  gaMeasurementId: optionalText(40),
  gtmContainerId: optionalText(40),
  searchConsoleVerification: optionalText(200),
  whatsappMessageTemplate: optionalText(300),
});

export const userFormSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email("ایمیل معتبر نیست."),
  phone: optionalText(30),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_OPERATOR", "CONTENT_EDITOR"]),
  isActive: z.coerce.boolean().default(true),
  password: z.preprocess(emptyToUndefined, z.string().min(10, "گذرواژه حداقل ۱۰ کاراکتر.").max(200).optional()),
});

export const navigationFormSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((val) => isSafeRedirectTarget(val, { allowHttpUrls: true, allowAnchors: true }), {
      message: "نشانی لینک منو معتبر نیست (باید مسیر نسبی با / یا نشانی https:// باشد).",
    }),
  location: z.enum(["HEADER", "FOOTER", "FOOTER_LEGAL"]).default("HEADER"),
  parentId: optionalText(40),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.coerce.boolean().default(true),
  openInNewTab: z.coerce.boolean().default(false),
});

export const redirectFormSchema = z.object({
  fromPath: z
    .string()
    .trim()
    .min(2)
    .max(300)
    .refine((val) => isSafeRedirectTarget(val, { allowHttpUrls: false }), {
      message: "مسیر مبدأ باید با یک / شروع شود و معتبر باشد.",
    }),
  toPath: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((val) => isSafeRedirectTarget(val, { allowHttpUrls: true }), {
      message: "مسیر مقصد معتبر نیست (فقط مسیر داخلی / یا نشانی http/https مجاز است).",
    }),
  statusCode: z.coerce.number().int().refine((v) => [301, 302, 308, 410].includes(v), {
    message: "کد وضعیت باید ۳۰۱، ۳۰۲، ۳۰۸ یا ۴۱۰ باشد.",
  }),
  note: optionalText(300),
  isActive: z.coerce.boolean().default(true),
});

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

export function parseCsv(value?: string | null): string[] {
  if (!value) return [];
  return value
    .split(/[,،\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}
