export type TopicClusterKey = "profile" | "sheet" | "standards" | "calculator";

export type SeoClusterDefinition = {
  key: TopicClusterKey;
  name: string;
  clusterLabel: string;
  hubSlug: string;
  hubHref: string;
  categorySlugs: string[];
  landingSlugs: string[];
  primaryKeywords: string[];
  secondaryKeywords: string[];
};

/**
 * معماری خوشه‌های سئو (Topic Clusters) برای رقابت با پورتال‌های مرجع بازار فولاد
 * تمرکز اصلی: خوشهٔ «پروفیل و قوطی» و خوشهٔ «ورق فولادی»
 */
export const SEO_CLUSTERS: Record<TopicClusterKey, SeoClusterDefinition> = {
  profile: {
    key: "profile",
    name: "خوشهٔ پروفیل و قوطی فولادی",
    clusterLabel: "راهنمای خرید پروفیل",
    hubSlug: "خرید-پروفیل",
    hubHref: "/خرید-پروفیل",
    categorySlugs: ["پروفیل-صنعتی-و-ساختمانی", "قوطی-پروفیل", "پروفیل-استیل"],
    landingSlugs: [
      "خرید-پروفیل",
      "قیمت-پروفیل",
      "قیمت-قوطی-پروفیل",
      "پروفیل-صنعتی",
      "پروفیل-ساختمانی",
      "پروفیل-سبک",
      "پروفیل-مبلی",
      "پروفیل-درب-و-پنجره",
      "پروفیل-گالوانیزه",
      "پروفیل-زد",
      "پروفیل-استیل",
      "پروفیل-استیل-دکوراتیو",
      "وزن-پروفیل",
      "تفاوت-انواع-پروفیل",
    ],
    primaryKeywords: [
      "وزن و قیمت پروفیل",
      "قیمت پروفیل آهن آنلاین",
      "قیمت پروفیل امروز",
      "قیمت روز پروفیل",
      "خرید پروفیل سبک",
      "قیمت پروفیل سبک شاخه‌ای",
      "قیمت قوطی پروفیل ۴۰×۴۰",
      "قیمت پروفیل در و پنجره",
      "انواع پروفیل قوطی",
      "پروفیل مبلی ورق روغنی",
      "پروفیل استیل 304",
      "قیمت پروفیل استیل دکوراتیو",
    ],
    secondaryKeywords: [
      "وزن پروفیل",
      "قیمت پروفیل اصفهان",
      "فرق پروفیل و قوطی",
      "قیمت پروفیل سبک شادآباد",
      "قیمت قوطی سبک 2×2",
      "پروفیل سبک مشکی",
      "قیمت پروفیل سبک درب و پنجره",
      "فروش قوطی استیل در تهران",
      "قوطی استیل 40×40",
      "وزن پروفیل استیل 304",
      "قیمت پروفیل استیل طلایی",
      "پروفیل گالوانیزه UPVC",
      "پروفیل زد Z سوله",
    ],
  },
  sheet: {
    key: "sheet",
    name: "خوشهٔ ورق‌های فولادی، استیل و شیروانی",
    clusterLabel: "ورق فولادی",
    hubSlug: "قیمت-ورق-فولادی",
    hubHref: "/قیمت-ورق-فولادی",
    categorySlugs: ["ورق-سیاه", "ورق-روغنی", "ورق-گالوانیزه", "ورق-رنگی", "ورق-استیل", "ورق-فلاشینگ"],
    landingSlugs: [
      "قیمت-ورق-فولادی",
      "خرید-ورق-سیاه",
      "قیمت-ورق-سیاه",
      "ورق-روغنی",
      "ورق-گالوانیزه",
      "ورق-رنگی",
      "ورق-استیل",
      "ورق-فلاشینگ",
      "ورق-شیروانی",
      "ورق-اسیدشویی",
      "ورق-آجدار",
      "محاسبه-وزن-ورق",
    ],
    primaryKeywords: [
      "قیمت ورق فولادی",
      "قیمت ورق آهن ۲ میل",
      "قیمت ورق ۳ میل و ۱۰ میل",
      "قیمت ورق آهن کیلویی",
      "قیمت ورق آهن 1 میل روغنی",
      "قیمت ورق گالوانیزه کیلویی",
      "قیمت ورق گالوانیزه 6 متری",
      "قیمت ورق گالوانیزه ۱ میلیمتر",
      "قیمت ورق استیل 304 نگیر",
      "قیمت ورق استیل بگیر",
      "قیمت ورق فلاشینگ",
      "قیمت ورق شیروانی ۶ متری رنگی",
      "خرید ورق سیاه ST37",
      "ورق اسیدشویی",
      "ورق آجدار",
    ],
    secondaryKeywords: [
      "وزن و قیمت ورق آهن",
      "قیمت هر متر ورق گالوانیزه",
      "ورق استیل دکوراتیو",
      "خرده فروشی ورق استیل",
      "ورق فلاشینگ دیوار و نما",
      "قیمت هر متر مربع ورق گالوانیزه رنگی",
      "قیمت ورق رنگی هفت الماس",
      "محاسبه وزن ورق",
    ],
  },
  standards: {
    key: "standards",
    name: "استانداردها و مشخصات متالورژیکی",
    clusterLabel: "استانداردها",
    hubSlug: "استانداردهای-فولاد",
    hubHref: "/استانداردهای-فولاد",
    categorySlugs: ["پروفیل-صنعتی-و-ساختمانی", "ورق-سیاه", "ورق-استیل", "لوله-فولادی"],
    landingSlugs: ["استانداردهای-فولاد", "راهنمای-خرید-آهن-آلات"],
    primaryKeywords: ["استانداردهای فولاد", "تفاوت ST37 و ST52", "استاندارد ASTM A240 استیل", "استاندارد EN 10130"],
    secondaryKeywords: ["DIN 17100", "EN 10025", "گواهی کیفیت کارخانه"],
  },
  calculator: {
    key: "calculator",
    name: "محاسبات وزن و قیمت مقاطع و ورق",
    clusterLabel: "محاسبات فنی",
    hubSlug: "جدول-وزن-آهن-آلات",
    hubHref: "/tools/sheet-calculator",
    categorySlugs: ["قوطی-پروفیل", "پروفیل-صنعتی-و-ساختمانی", "پروفیل-استیل", "ورق-سیاه", "ورق-گالوانیزه", "ورق-استیل", "ورق-فلاشینگ", "تیرآهن", "میلگرد"],
    landingSlugs: ["وزن-پروفیل", "محاسبه-وزن-ورق", "جدول-وزن-آهن-آلات"],
    primaryKeywords: [
      "جدول وزن آهن آلات",
      "وزن و قیمت پروفیل",
      "محاسبه وزن ورق",
      "محاسبه وزن ورق گالوانیزه ۶ متری",
      "وزن قوطی استیل",
      "محاسبه وزن قوطی پروفیل",
      "وزن نظری فولاد",
    ],
    secondaryKeywords: ["جدول اشتال", "فرمول وزن پروفیل", "وزن شاخه ۶ متری", "محاسبه عرض بازشده فلاشینگ", "وزن پروفیل استیل 304"],
  },
};

export const HOME_SEO_KEYWORDS: string[] = [
  ...SEO_CLUSTERS.profile.primaryKeywords,
  ...SEO_CLUSTERS.sheet.primaryKeywords,
  "آهن آگرین",
  "بازار آهن شادآباد تهران",
  "استعلام قیمت آهن آلات",
];

export function resolveLandingClusterContext(input: {
  slug: string;
  cluster?: string | null;
  relatedCategorySlugs?: string[];
}): {
  clusterDef: SeoClusterDefinition | null;
  keywords: string[];
  siblingSlugs: string[];
} {
  const { slug, cluster, relatedCategorySlugs = [] } = input;
  const allClusters = Object.values(SEO_CLUSTERS);

  const matched =
    allClusters.find((c) => c.landingSlugs.includes(slug)) ??
    allClusters.find(
      (c) =>
        (cluster && (cluster.includes("ورق") ? c.key === "sheet" : cluster.includes("پروفیل") ? c.key === "profile" : c.clusterLabel === cluster)) ||
        relatedCategorySlugs.some((catSlug) => c.categorySlugs.includes(catSlug)),
    ) ??
    null;

  if (!matched) {
    return {
      clusterDef: null,
      keywords: [slug.replace(/-/g, " "), "آهن آگرین", "استعلام قیمت روز"],
      siblingSlugs: [],
    };
  }

  return {
    clusterDef: matched,
    keywords: Array.from(new Set([...matched.primaryKeywords, ...matched.secondaryKeywords])),
    siblingSlugs: matched.landingSlugs.filter((s) => s !== slug),
  };
}

export function resolveCategoryClusterContext(categorySlug: string): {
  clusterDef: SeoClusterDefinition | null;
  keywords: string[];
  recommendedLandingSlugs: string[];
} {
  const matched =
    Object.values(SEO_CLUSTERS).find((c) => c.categorySlugs.includes(categorySlug)) ?? null;

  if (!matched) {
    return {
      clusterDef: null,
      keywords: [categorySlug.replace(/-/g, " "), "قیمت روز آهن آلات", "آهن آگرین"],
      recommendedLandingSlugs: [],
    };
  }

  return {
    clusterDef: matched,
    keywords: Array.from(new Set([...matched.primaryKeywords, ...matched.secondaryKeywords])),
    recommendedLandingSlugs: matched.landingSlugs,
  };
}

export function resolveArticleClusterContext(input: {
  cluster?: string | null;
  tags?: string[];
}): {
  clusterDef: SeoClusterDefinition | null;
  keywords: string[];
  recommendedLandingSlugs: string[];
  recommendedCategorySlugs: string[];
} {
  const clusterText = input.cluster ?? "";
  let matched: SeoClusterDefinition | null = null;
  if (clusterText.includes("ورق")) matched = SEO_CLUSTERS.sheet;
  else if (clusterText.includes("پروفیل")) matched = SEO_CLUSTERS.profile;
  else if (clusterText.includes("محاسبات")) matched = SEO_CLUSTERS.calculator;
  else if (clusterText.includes("استاندارد")) matched = SEO_CLUSTERS.standards;

  const baseKeywords = matched
    ? [...matched.primaryKeywords.slice(0, 6), ...matched.secondaryKeywords.slice(0, 4)]
    : ["مقاطع فولادی", "آهن آگرین"];

  return {
    clusterDef: matched,
    keywords: Array.from(new Set([...(input.tags ?? []), ...baseKeywords])),
    recommendedLandingSlugs: matched ? matched.landingSlugs.slice(0, 6) : [],
    recommendedCategorySlugs: matched ? matched.categorySlugs : [],
  };
}
