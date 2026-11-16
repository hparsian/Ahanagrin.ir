/**
 * کنترل کیفیت داده‌های فنی (مطابق بخش ۱۰.۴ سند مرجع)
 * جلوگیری از انتشار محصول ناقص، تشخیص تعارض بین عنوان و مشخصات، و ساخت خودکار عنوان تنوع.
 */

const FA_DIGITS: Record<string, string> = {
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
  "٫": ".",
  "،": ",",
};

export function normalizeDigits(input: string): string {
  return input.replace(/[۰-۹٠-٩٫،]/g, (ch) => FA_DIGITS[ch] ?? ch);
}

export function normalizeDimensionToken(input: string): string {
  return normalizeDigits(input)
    .toLowerCase()
    .replace(/[×*xX]/g, "x")
    .replace(/\s+/g, "");
}

export function detectTitleSpecMismatch(input: {
  name: string;
  dimensions?: string | null;
  thicknessMm?: number | string | null;
  lengthMm?: number | string | null;
  specs?: Record<string, string> | null;
}): string[] {
  const warnings: string[] = [];
  const normName = normalizeDigits(input.name);
  const specs = input.specs ?? {};

  // 1. تطبیق ضخامت در عنوان با فیلد ضخامت عددی یا specs
  const thicknessMatch = normName.match(/(?:ضخامت|میل)\s*[:\-]?\s*(\d+(?:\.\d+)?)/);
  const specThicknessRaw = input.thicknessMm ?? specs.wall_thickness ?? specs.thickness;
  if (thicknessMatch && specThicknessRaw !== undefined && specThicknessRaw !== null && String(specThicknessRaw).trim() !== "") {
    const titleVal = Number(thicknessMatch[1]);
    const fieldVal = Number(normalizeDigits(String(specThicknessRaw)));
    if (Number.isFinite(titleVal) && Number.isFinite(fieldVal) && Math.abs(titleVal - fieldVal) > 0.05) {
      warnings.push(
        `تعارض در ضخامت: در عنوان «${thicknessMatch[1]}» ذکر شده اما مقدار ثبت‌شده «${specThicknessRaw}» میلی‌متر است.`,
      );
    }
  }

  // 2. تطبیق ابعاد مقطع (مثل 40x40 یا 80x40)
  const dimMatch = normName.match(/(\d+(?:\.\d+)?\s*[×xX*]\s*\d+(?:\.\d+)?)/);
  const specSection = specs.section_size || input.dimensions;
  if (dimMatch && specSection) {
    const normTitleDim = normalizeDimensionToken(dimMatch[1]);
    const normSpecDim = normalizeDimensionToken(String(specSection));
    if (normTitleDim && normSpecDim && !normSpecDim.includes(normTitleDim)) {
      warnings.push(
        `تعارض در ابعاد مقطع: در عنوان «${dimMatch[1]}» آمده اما ابعاد/مقطع ثبت‌شده «${specSection}» است.`,
      );
    }
  }

  // 3. تطبیق طول شاخه در عنوان (اگر «۶ متری» یا «۱۲ متری» ذکر شده باشد)
  const lenMatch = normName.match(/(\d+)\s*متر/);
  const barLenRaw = specs.bar_length ?? (input.lengthMm ? String(Number(input.lengthMm) / 1000) : undefined);
  if (lenMatch && barLenRaw) {
    const titleLen = Number(lenMatch[1]);
    const specLen = Number(normalizeDigits(String(barLenRaw)));
    if (Number.isFinite(titleLen) && Number.isFinite(specLen) && Math.abs(titleLen - specLen) > 0.1) {
      warnings.push(
        `تعارض در طول شاخه: در عنوان «${lenMatch[1]} متر» ذکر شده اما طول ثبت‌شده «${specLen}» متر است.`,
      );
    }
  }

  return warnings;
}

export function buildVariantDisplayTitle(input: {
  productName?: string;
  dimensions?: string | null;
  thicknessMm?: number | string | null;
  lengthMm?: number | string | null;
  standard?: string | null;
  manufacturer?: string | null;
  specs?: Record<string, string> | null;
}): string {
  const parts: string[] = [];
  const specs = input.specs ?? {};

  if (specs.section_size) {
    parts.push(`مقطع ${specs.section_size}`);
  } else if (input.dimensions) {
    parts.push(input.dimensions);
  }

  const thickness = input.thicknessMm ?? specs.wall_thickness ?? specs.thickness;
  if (thickness !== undefined && thickness !== null && String(thickness).trim() !== "") {
    parts.push(`ضخامت ${thickness} میلی‌متر`);
  }

  if (specs.bar_length) {
    parts.push(`شاخه ${specs.bar_length} متری`);
  } else if (input.lengthMm && Number(input.lengthMm) > 0) {
    const lenNum = Number(input.lengthMm);
    parts.push(lenNum >= 1000 ? `طول ${lenNum / 1000} متر` : `طول ${lenNum} میلی‌متر`);
  }

  if (specs.steel_grade) parts.push(`گرید ${specs.steel_grade}`);
  if (specs.surface) parts.push(specs.surface);
  if (specs.color) parts.push(`رنگ ${specs.color}`);
  if (input.standard) parts.push(input.standard);
  if (input.manufacturer) parts.push(`کارخانه ${input.manufacturer}`);

  if (parts.length === 0 && input.productName) {
    return `${input.productName} — استاندارد`;
  }
  return parts.join(" · ");
}

export type PublishReadinessReport = {
  ready: boolean;
  errors: string[];
  warnings: string[];
};

export function evaluateProductPublishReadiness(input: {
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  isActive: boolean;
  dimensions?: string | null;
  thicknessMm?: number | string | null;
  lengthMm?: number | string | null;
  standard?: string | null;
  unitWeightKg?: number | string | null;
  specs?: Record<string, string> | null;
  variantsCount?: number;
  priceMode?: string;
  pricePublished?: boolean;
  priceAmount?: string | number | null;
  priceSource?: string | null;
}): PublishReadinessReport {
  const errors: string[] = [];
  const warnings = detectTitleSpecMismatch({
    name: input.name,
    dimensions: input.dimensions,
    thicknessMm: input.thicknessMm,
    lengthMm: input.lengthMm,
    specs: input.specs,
  });

  if (!input.name || input.name.trim().length < 2) {
    errors.push("نام محصول کامل نیست.");
  }
  if (!input.slug || input.slug.trim().length < 2) {
    errors.push("نامک (Slug) محصول الزامی است.");
  }
  if (!input.categoryId) {
    errors.push("دسته‌بندی محصول انتخاب نشده است.");
  }
  if (!input.description || input.description.trim().length < 30) {
    errors.push("توضیحات فنی محصول برای انتشار باید حداقل ۳۰ کاراکتر باشد.");
  }

  const nonEmptySpecs = Object.values(input.specs ?? {}).filter((v) => String(v ?? "").trim() !== "").length;
  if (input.isActive && nonEmptySpecs === 0 && (input.variantsCount ?? 0) === 0 && !input.dimensions && !input.thicknessMm) {
    errors.push("برای فعال‌سازی محصول در سایت، حداقل یک مشخصهٔ فنی یا یک تنوع (Variant) ثبت کنید.");
  }

  if (input.priceMode === "FIXED" && input.pricePublished) {
    if (!input.priceAmount || Number(input.priceAmount) <= 0) {
      errors.push("در حالت قیمت منتشرشده، مبلغ معتبر الزامی است.");
    }
    if (!input.priceSource || input.priceSource.trim().length < 2) {
      errors.push("برای انتشار قیمت روز، ثبت منبع قیمت الزامی است.");
    }
  }

  if (!input.standard) {
    warnings.push("استاندارد تولید ثبت نشده است (ثبت استاندارد اعتماد فنی خریدار را افزایش می‌دهد).");
  }
  if (!input.unitWeightKg) {
    warnings.push("وزن نظری هر واحد ثبت نشده است.");
  }
  if ((input.variantsCount ?? 0) === 0) {
    warnings.push("هنوز تنوع (Variant) اختصاصی برای این محصول تعریف نشده است.");
  }

  return {
    ready: errors.length === 0,
    errors,
    warnings,
  };
}
