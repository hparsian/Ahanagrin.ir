import { availabilityLabel, formatDimension, type PriceDisplay, type ProductDetail, type ProductVariantDetail } from "@/lib/catalog";
import type { PublicSettings } from "@/lib/settings";
import { formatNumber } from "@/lib/format";
import { WAREHOUSE_1_ADDRESS, WAREHOUSE_2_ADDRESS } from "@/lib/constants";

export type FaqItem = {
  question: string;
  answer: string;
};

function cleanText(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function normalizeQuestionKey(question: string): string {
  return cleanText(question).replace(/[؟?!.\u200c]+/g, "").toLowerCase();
}

export function deduplicateFaqs(items: FaqItem[]): FaqItem[] {
  const seen = new Set<string>();
  const result: FaqItem[] = [];
  for (const item of items) {
    const question = cleanText(item.question);
    const answer = cleanText(item.answer);
    if (!question || !answer) continue;
    const key = normalizeQuestionKey(question);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ question, answer });
  }
  return result;
}

export function parseFaqJson(value: unknown): FaqItem[] {
  if (!Array.isArray(value)) return [];
  const raw: FaqItem[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as { question?: unknown; answer?: unknown };
    if (typeof record.question !== "string" || typeof record.answer !== "string") continue;
    raw.push({ question: record.question, answer: record.answer });
  }
  return deduplicateFaqs(raw);
}

export function buildProductFaqs(input: {
  product: ProductDetail;
  activeVariant?: ProductVariantDetail | null;
  price: PriceDisplay;
  settings: PublicSettings;
}): FaqItem[] {
  const { product, activeVariant, price, settings } = input;
  const faqs: FaqItem[] = [];

  const subjectName = activeVariant?.displayTitle
    ? `${product.name} (${activeVariant.displayTitle})`
    : product.name;
  const unitOfSale = cleanText(activeVariant?.unitOfSale ?? product.unitOfSale) || "شاخه / کیلوگرم";
  const availability = availabilityLabel(activeVariant?.availability ?? product.availability);
  const manufacturer = cleanText(activeVariant?.manufacturer ?? product.manufacturer ?? product.brand);
  const standard = cleanText(activeVariant?.standard ?? product.standard);
  const weightRaw = activeVariant?.unitWeightKg ?? product.unitWeightKg;
  const weightNum = weightRaw ? Number(weightRaw) : NaN;

  // ۱) استعلام قیمت و واحد فروش
  const contactPart = settings.phone
    ? ` یا تماس با دفتر مرکزی (${settings.phone})`
    : "";
  if (price.kind === "price") {
    faqs.push({
      question: `قیمت و نحوهٔ ثبت سفارش ${product.name} چگونه است؟`,
      answer: `قیمت مرجع فعلی برای ${subjectName} برابر با ${price.text} و واحد فروش آن «${unitOfSale}» است. به دلیل نوسان بازار فولاد، موجودی و نرخ نهایی پیش از صدور پیش‌فاکتور از طریق فرم استعلام همین صفحه${contactPart} تأیید می‌شود.`,
    });
  } else {
    faqs.push({
      question: `قیمت روز و نحوهٔ استعلام ${product.name} چگونه است؟`,
      answer: `قیمت ${product.name} بر اساس تاریخ استعلام، کارخانهٔ تولیدکننده، ضخامت و ابعاد انتخابی، مقدار سفارش (${unitOfSale}) و مقصد تحویل تعیین می‌شود. مشخصات و تناژ مورد نظر را در فرم استعلام همین صفحه ثبت کنید${contactPart} تا قیمت معتبر برای سفارش شما اعلام شود.`,
    });
  }

  // ۲) مشخصات فنی، استاندارد و سایزبندی
  const dimensionParts = [
    formatDimension(activeVariant?.thicknessMm ?? product.thicknessMm)
      ? `ضخامت ${formatDimension(activeVariant?.thicknessMm ?? product.thicknessMm)}`
      : null,
    formatDimension(activeVariant?.lengthMm ?? product.lengthMm)
      ? `طول ${formatDimension(activeVariant?.lengthMm ?? product.lengthMm)}`
      : null,
    formatDimension(activeVariant?.widthMm ?? product.widthMm)
      ? `عرض ${formatDimension(activeVariant?.widthMm ?? product.widthMm)}`
      : null,
    cleanText(activeVariant?.dimensions ?? product.dimensions)
      ? `ابعاد ${cleanText(activeVariant?.dimensions ?? product.dimensions)}`
      : null,
  ].filter(Boolean) as string[];

  const specSummaryParts: string[] = [];
  if (dimensionParts.length) {
    specSummaryParts.push(`مشخصات ابعادی مرجع شامل ${dimensionParts.join("، ")}`);
  }
  if (standard) {
    specSummaryParts.push(`استاندارد تولید ${standard}`);
  }
  if (manufacturer) {
    specSummaryParts.push(`تولید / برند ${manufacturer}`);
  }
  if (product.variants.length > 1) {
    const sampleTitles = product.variants
      .slice(0, 4)
      .map((v) => cleanText(v.displayTitle))
      .filter(Boolean);
    specSummaryParts.push(
      `این محصول در ${formatNumber(product.variants.length)} تنوع ابعادی/ضخامتی${
        sampleTitles.length ? ` (از جمله ${sampleTitles.join("، ")})` : ""
      } عرضه می‌شود`,
    );
  }
  const extraSpecValues = product.specificationFields
    .map((f) => {
      const val = cleanText(activeVariant?.specs?.[f.key] ?? product.specs[f.key]);
      if (!val) return null;
      return f.unit ? `${f.label}: ${val} ${f.unit}` : `${f.label}: ${val}`;
    })
    .filter(Boolean)
    .slice(0, 3) as string[];

  if (specSummaryParts.length || extraSpecValues.length) {
    const sentences = [
      `${product.name} در گروه «${product.category.name}» قرار دارد.`,
      specSummaryParts.length ? `${specSummaryParts.join(" و ")} است.` : null,
      extraSpecValues.length ? `از دیگر مشخصات ثبت‌شده می‌توان به ${extraSpecValues.join("، ")} اشاره کرد.` : null,
    ].filter(Boolean);
    faqs.push({
      question: `مشخصات فنی، استاندارد و سایزهای قابل سفارش ${product.name} کدام است؟`,
      answer: sentences.join(" "),
    });
  }

  // ۳) موجودی، بارگیری از انبارها و محدوده ارسال
  const warehouse1 = cleanText(settings.warehouseAddress) || WAREHOUSE_1_ADDRESS;
  const warehouse2 = cleanText(settings.warehouse2Address) || WAREHOUSE_2_ADDRESS;
  const coverage = cleanText(settings.salesCoverage) || "تهران و سراسر ایران";
  const deliveryNote = cleanText(settings.deliveryNote);
  faqs.push({
    question: `وضعیت موجودی، محل تحویل و شرایط ارسال ${product.name} چیست؟`,
    answer: `وضعیت فعلی ${subjectName} در کاتالوگ «${availability}» ثبت شده است. بارگیری و تأمین سفارش‌ها از انبار شماره ۱ (${warehouse1}) و انبار شماره ۲ (${warehouse2}) با پوشش ارسال به ${coverage} انجام می‌شود${
      deliveryNote ? `؛ ${deliveryNote}` : ""
    }. زمان و هزینهٔ دقیق حمل هنگام صدور پیش‌فاکتور اعلام می‌گردد.`,
  });

  // ۴) وزن و محاسبه برآورد بار
  if (Number.isFinite(weightNum) && weightNum > 0) {
    faqs.push({
      question: `وزن هر ${unitOfSale} از ${product.name} چقدر است و چطور برآورد وزن انجام شود؟`,
      answer: `وزن مبنای ثبت‌شده برای ${subjectName} حدود ${formatNumber(weightNum, weightNum % 1 === 0 ? 0 : 2)} کیلوگرم به ازای هر واحد است. توجه داشته باشید به دلیل تلرانس تولید کارخانه‌ها، وزن نهایی بارگیری مطابق با باسکول اعلام می‌شود. برای برآورد وزن کل پروژه می‌توانید از محاسبه‌گر وزن آنلاین سایت نیز استفاده کنید.`,
    });
  } else {
    faqs.push({
      question: `چگونه وزن تقریبی سفارش ${product.name} را قبل از استعلام محاسبه کنیم؟`,
      answer: `برای برآورد وزن بر اساس ابعاد مقطع، ضخامت و طول شاخه یا ورق، می‌توانید پیش از ثبت سفارش از ابزار «محاسبه‌گر وزن» در وب‌سایت ${settings.brandName} استفاده کنید و سپس وزن یا تعداد دقیق (${unitOfSale}) را در فرم استعلام وارد نمایید.`,
    });
  }

  return deduplicateFaqs(faqs);
}

export function buildLandingFaqs(input: {
  title: string;
  summary?: string | null;
  cluster?: string | null;
  storedFaq?: unknown;
  relatedCategories?: { name: string; productCount: number }[];
  sampleProducts?: { name: string }[];
  settings: PublicSettings;
}): FaqItem[] {
  const { title, cluster, storedFaq, relatedCategories = [], sampleProducts = [], settings } = input;
  const existing = parseFaqJson(storedFaq);

  const dynamic: FaqItem[] = [];
  const topic = cleanText(cluster) || cleanText(title);
  const warehouse1 = cleanText(settings.warehouseAddress) || WAREHOUSE_1_ADDRESS;
  const warehouse2 = cleanText(settings.warehouse2Address) || WAREHOUSE_2_ADDRESS;
  const coverage = cleanText(settings.salesCoverage) || "تهران و سراسر ایران";
  const phonePart = settings.phone ? ` یا تماس با دفتر مرکزی (${settings.phone})` : "";

  if (relatedCategories.length || sampleProducts.length) {
    const categoryText = relatedCategories.length
      ? relatedCategories
          .map((cat) => `${cat.name} (${formatNumber(cat.productCount)} محصول)`)
          .join(" و ")
      : "";
    const productText = sampleProducts.length
      ? sampleProducts
          .slice(0, 3)
          .map((item) => cleanText(item.name))
          .filter(Boolean)
          .join("، ")
      : "";
    const parts = [
      categoryText ? `در بخش ${topic}، گروه‌های کالایی ${categoryText} در کاتالوگ ${settings.brandName} قابل بررسی هستند.` : "",
      productText ? `نمونه محصولات این حوزه شامل ${productText} است.` : "",
    ].filter(Boolean);
    if (parts.length) {
      dynamic.push({
        question: `چه محصولاتی در حوزهٔ «${topic}» قابل استعلام و تأمین هستند؟`,
        answer: parts.join(" "),
      });
    }
  }

  dynamic.push({
    question: `قیمت و شرایط سفارش در راهنمای «${topic}» چگونه تعیین می‌شود؟`,
    answer: `به دلیل تغییر روزانهٔ نرخ مقاطع فولادی، قیمت نهایی بر اساس تاریخ استعلام، کارخانهٔ تولیدکننده، ابعاد و ضخامت واقعی، مقدار سفارش و مقصد تحویل محاسبه می‌شود. برای دریافت نرخ معتبر، مشخصات را در فرم استعلام همین صفحه ثبت کنید${phonePart}.`,
  });

  dynamic.push({
    question: `تحویل و ارسال بار در ${settings.brandName} از کجا و به چه شهرهایی انجام می‌شود؟`,
    answer: `تأمین و بارگیری کالاها از انبار شماره ۱ (${warehouse1}) و انبار شماره ۲ (${warehouse2}) برای ${coverage} انجام می‌شود.${
      settings.officeAddress ? ` دفتر مرکزی در ${settings.officeAddress} مستقر است.` : ""
    } شرایط حمل و هزینهٔ کرایه بار پیش از نهایی‌سازی سفارش در پیش‌فاکتور درج می‌گردد.`,
  });

  // اگر پرسش‌های اختصاصی در CMS ثبت شده باشند، ابتدا آن‌ها نمایش داده می‌شوند و سپس موارد پویا بدون تکرار اضافه می‌گردند
  return deduplicateFaqs([...existing, ...dynamic]);
}

export function buildCategoryFaqs(input: {
  categoryName: string;
  shortName?: string | null;
  productCount: number;
  standards: string[];
  specFieldLabels: string[];
  sampleProducts: { name: string }[];
  settings: PublicSettings;
}): FaqItem[] {
  const { categoryName, shortName, productCount, standards, specFieldLabels, sampleProducts, settings } = input;
  const label = cleanText(shortName) || cleanText(categoryName);
  const warehouse1 = cleanText(settings.warehouseAddress) || WAREHOUSE_1_ADDRESS;
  const warehouse2 = cleanText(settings.warehouse2Address) || WAREHOUSE_2_ADDRESS;
  const coverage = cleanText(settings.salesCoverage) || "تهران و سراسر ایران";
  const phonePart = settings.phone ? ` یا تماس با دفتر مرکزی (${settings.phone})` : "";
  const faqs: FaqItem[] = [];

  faqs.push({
    question: `قیمت روز و نحوهٔ خرید ${categoryName} در ${settings.brandName} چگونه است؟`,
    answer: `نرخ ${categoryName} روزانه و بر اساس کارخانهٔ تولیدکننده، ضخامت، ابعاد، مقدار سفارش و مقصد تحویل تعیین می‌شود. پس از ثبت درخواست در فرم استعلام همین صفحه${phonePart}، قیمت به‌روز و پیش‌فاکتور برای سفارش شما اعلام می‌گردد.`,
  });

  if (productCount > 0 || sampleProducts.length || specFieldLabels.length) {
    const samples = sampleProducts
      .slice(0, 4)
      .map((p) => cleanText(p.name))
      .filter(Boolean)
      .join("، ");
    const specText = specFieldLabels.length ? specFieldLabels.slice(0, 4).join("، ") : "";
    const stdText = standards.length ? standards.join("، ") : "";
    const parts = [
      productCount > 0 ? `در حال حاضر ${formatNumber(productCount)} محصول فعال در گروه «${categoryName}» ثبت شده است` : null,
      samples ? `از جمله ${samples}` : null,
      stdText ? `با استانداردهای مرجع ${stdText}` : null,
      specText ? `و پارامترهای فنی قابل استعلام شامل ${specText}` : null,
    ].filter(Boolean);
    faqs.push({
      question: `در استعلام ${label} چه مشخصات و تنوع‌هایی قابل بررسی است؟`,
      answer: `${parts.join("؛ ")}.`,
    });
  }

  faqs.push({
    question: `بارگیری و ارسال سفارش‌های ${categoryName} از کجا انجام می‌شود؟`,
    answer: `تأمین و بارگیری از انبار شماره ۱ (${warehouse1}) و انبار شماره ۲ (${warehouse2}) و همچنین هماهنگی ارسال مستقیم به ${coverage} انجام می‌شود. پیش از نهایی‌سازی سفارش، زمان تحویل و شرایط حمل به‌صورت شفاف اعلام می‌گردد.`,
  });

  return deduplicateFaqs(faqs);
}
