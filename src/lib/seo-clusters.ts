export type TopicClusterKey = "profile" | "sheet" | "structural" | "standards" | "calculator";

export type SeoClusterDefinition = {
  key: TopicClusterKey;
  name: string;
  clusterLabel: string;
  hubSlug: string;
  hubHref: string;
  calculatorHref: string;
  categorySlugs: string[];
  landingSlugs: string[];
  primaryKeywords: string[];
  secondaryKeywords: string[];
};

/**
 * معماری خوشه‌های سئو (Topic Clusters) برای پوشش کامل ۱۳ گروه محصولی و ۳۳+ صفحه تخصصی:
 * ۱) پروفیل و قوطی فولادی و استیل
 * ۲) ورق‌های فولادی، گالوانیزه، رنگی، استیل و فلاشینگ
 * ۳) تیرآهن، میلگرد، نبشی و ناودانی و لوله فولادی (مقاطع سازه‌ای)
 * ۴) استانداردها و متالورژی فولاد
 * ۵) محاسبات فنی و جداول وزن آهن‌آلات
 */
export const SEO_CLUSTERS: Record<TopicClusterKey, SeoClusterDefinition> = {
  profile: {
    key: "profile",
    name: "خوشهٔ پروفیل و قوطی فولادی",
    clusterLabel: "راهنمای خرید پروفیل",
    hubSlug: "خرید-پروفیل",
    hubHref: "/خرید-پروفیل",
    calculatorHref: "/tools/profile-calculator",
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
      "خرید پروفیل فولادی",
      "قیمت پروفیل امروز",
      "قیمت قوطی پروفیل ۴۰×۴۰",
      "پروفیل صنعتی و ساختمانی",
      "خرید پروفیل سبک شاخه‌ای",
      "قیمت پروفیل در و پنجره",
      "پروفیل مبلی ورق روغنی",
      "پروفیل استیل 304",
      "پروفیل گالوانیزه و زد Z",
      "قیمت پروفیل ساوه و جهان پروفیل",
      "جدول وزن قوطی ۶ متری",
    ],
    secondaryKeywords: [
      "وزن و قیمت پروفیل",
      "قیمت پروفیل اصفهان و تهران",
      "فرق پروفیل و قوطی",
      "قیمت قوطی سبک 2×2 شادآباد",
      "فروش قوطی استیل در تهران",
      "قیمت پروفیل استیل طلایی PVD",
      "تبدیل قیمت کیلویی به شاخه پروفیل",
      "پروفیل درب و پنجره کلافی و فرانسوی",
      "پروفیل زد Z16 تا Z22 سوله",
    ],
  },
  sheet: {
    key: "sheet",
    name: "خوشهٔ ورق‌های فولادی، استیل و شیروانی",
    clusterLabel: "ورق فولادی",
    hubSlug: "قیمت-ورق-فولادی",
    hubHref: "/قیمت-ورق-فولادی",
    calculatorHref: "/tools/sheet-calculator",
    categorySlugs: ["ورق-سیاه", "ورق-روغنی", "ورق-گالوانیزه", "ورق-عرشه-فولادی", "ورق-رنگی", "ورق-استیل", "ورق-فلاشینگ", "گل-میخ-و-برش-گیر"],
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
      "قیمت ورق سیاه ۲ میل و ۳ میل",
      "خرید ورق سیاه ST37 و ST52",
      "قیمت ورق ۱ میل روغنی",
      "قیمت ورق گالوانیزه ۶ متری",
      "قیمت ورق استیل 304 نگیر",
      "قیمت ورق فلاشینگ نما",
      "قیمت ورق شیروانی ۶ متری رنگی",
      "ورق اسیدشویی و آجدار",
      "ورق سیاه مبارکه اصفهان و اکسین",
      "برش CNC و رول‌بری ورق",
    ],
    secondaryKeywords: [
      "وزن و قیمت ورق آهن",
      "قیمت هر متر مربع ورق گالوانیزه",
      "قیمت ورق رنگی هفت الماس",
      "خرده فروشی ورق استیل ۴۳۰ بگیر",
      "ورق فلاشینگ دیوار و جان پناه",
      "محاسبه وزن ورق",
      "ورق روغنی ST12 ST13 ST14",
      "قیمت ورق سیاه ۶ میل و ۱۰ میل",
      "ورق شیروانی کرکره ذوزنقه شادولاین",
      "ورق عرشه فولادی گالوانیزه",
      "قیمت ورق عرشه فولادی",
      "گل میخ عرشه فولادی",
      "فرول سرامیکی گل میخ",
    ],
  },
  structural: {
    key: "structural",
    name: "خوشهٔ تیرآهن، میلگرد، نبشی و لوله فولادی",
    clusterLabel: "مقاطع سازه‌ای و خرید",
    hubSlug: "راهنمای-خرید-آهن-آلات",
    hubHref: "/راهنمای-خرید-آهن-آلات",
    calculatorHref: "/tools/weight-calculator",
    categorySlugs: ["تیرآهن", "میلگرد", "نبشی-و-ناودانی", "لوله-فولادی"],
    landingSlugs: [
      "راهنمای-خرید-آهن-آلات",
      "قیمت-تیرآهن",
      "قیمت-میلگرد",
      "نبشی-و-ناودانی",
      "لوله-فولادی",
      "جدول-وزن-آهن-آلات",
    ],
    primaryKeywords: [
      "قیمت تیرآهن IPE و IPB",
      "قیمت میلگرد آجدار A2 و A3",
      "قیمت نبشی و ناودانی",
      "لوله فولادی درزدار و مانیسمان",
      "راهنمای خرید آهن آلات",
      "جدول وزن آهن آلات",
    ],
    secondaryKeywords: [
      "تیرآهن ذوب آهن اصفهان و فایکو",
      "جدول وزن میلگرد ۸ تا ۳۲",
      "تفاوت نبشی پرسی و فابریک",
      "لوله بدون درز رده ۴۰",
      "خرید آهن آلات شادآباد تهران",
    ],
  },
  standards: {
    key: "standards",
    name: "استانداردها و مشخصات متالورژیکی",
    clusterLabel: "استانداردها",
    hubSlug: "استانداردهای-فولاد",
    hubHref: "/استانداردهای-فولاد",
    calculatorHref: "/tools/weight-calculator",
    categorySlugs: [],
    landingSlugs: ["استانداردهای-فولاد"],
    primaryKeywords: [
      "استانداردهای فولاد",
      "تفاوت ST37 و ST52",
      "استاندارد EN 10219 پروفیل",
      "استاندارد ASTM A240 استیل",
      "استاندارد EN 10130 ورق روغنی",
    ],
    secondaryKeywords: ["DIN 17100", "EN 10025", "EN 10346 گالوانیزه", "گواهی آنالیز کارخانه"],
  },
  calculator: {
    key: "calculator",
    name: "محاسبات وزن و قیمت مقاطع و ورق",
    clusterLabel: "محاسبات فنی",
    hubSlug: "جدول-وزن-آهن-آلات",
    hubHref: "/جدول-وزن-آهن-آلات",
    calculatorHref: "/tools/weight-calculator",
    categorySlugs: [],
    landingSlugs: ["جدول-وزن-آهن-آلات", "وزن-پروفیل", "محاسبه-وزن-ورق"],
    primaryKeywords: [
      "جدول وزن آهن آلات",
      "وزن پروفیل و قوطی ۶ متری",
      "محاسبه وزن ورق فولادی",
      "وزن نظری جدول اشتال",
      "فرمول وزن میلگرد و تیرآهن",
    ],
    secondaryKeywords: [
      "تفاوت وزن جدول اشتال و باسکول",
      "چگالی فولاد و استیل ۳۰۴",
      "محاسبه وزن ورق گالوانیزه ۶ متری",
      "محاسبه عرض بازشده فلاشینگ",
    ],
  },
};

/**
 * کلمات کلیدی متمرکز و اختصاصی هر صفحه فرود و دسته‌بندی (جلوگیری از هم‌نوع‌خواری کلمات کلیدی / Cannibalization)
 */
export const SPOKE_KEYWORDS: Record<string, string[]> = {
  // ─── خوشه پروفیل ───
  "خرید-پروفیل": ["خرید پروفیل فولادی", "خرید قوطی پروفیل", "تفاوت انواع پروفیل", "پروفیل صنعتی و ساختمانی", "خرید پروفیل شادآباد تهران", "قیمت پروفیل ساوه و جهان پروفیل"],
  "قیمت-پروفیل": ["قیمت پروفیل امروز", "وزن و قیمت پروفیل", "قیمت پروفیل آهن آنلاین", "قیمت پروفیل اصفهان", "تبدیل قیمت کیلویی به شاخه", "قیمت پروفیل تهران شادآباد"],
  "قیمت-قوطی-پروفیل": ["قیمت قوطی پروفیل", "قیمت قوطی ۴۰×۴۰ ضخامت ۲", "قیمت قوطی ۸۰×۴۰", "قوطی مربع و مستطیل ۶ متری", "نرخ روز قوطی آهن", "قیمت قوطی ۵۰×۵۰"],
  "پروفیل-صنعتی": ["پروفیل صنعتی سنگین", "قوطی صنعتی گرید ST52", "پروفیل شاسی و ماشین آلات", "ضخامت ۳ تا ۱۰ میل پروفیل", "استاندارد EN 10219", "پروفیل سوله و قفسه سنگین"],
  "پروفیل-ساختمانی": ["پروفیل ساختمانی", "پروفیل نرده و حفاظ", "پروفیل ۲۰×۲۰ تا ۶۰×۶۰", "قوطی ساختمانی ST37", "طول شاخه ۶ متری پروفیل", "زیرسازی نمای خشک و سایبان"],
  "پروفیل-سبک": ["قیمت پروفیل سبک شاخه‌ای", "خرید پروفیل سبک", "قیمت قوطی سبک 2×2", "پروفیل سبک مشکی", "قیمت پروفیل سبک شادآباد", "پروفیل سبک اصفهان و تبریز"],
  "پروفیل-مبلی": ["پروفیل مبلی ورق روغنی", "پروفیل خم کاری و آبکاری", "پروفیل سردنورد ST12", "لوله و قوطی مبلی ۰٫۷ تا ۱٫۵ میل", "جوش CO2 پروفیل مبلی", "قیمت پروفیل مبلی"],
  "پروفیل-درب-و-پنجره": ["قیمت پروفیل در و پنجره", "پروفیل لنگه و کلافی", "چهارچوب فرانسوی و مکزیکی", "قوطی ۳۰×۵۰ و ۴۰×۶۰", "پروفیل سبک درب و پنجره", "پروفیل سپری آهنی"],
  "پروفیل-گالوانیزه": ["قیمت پروفیل گالوانیزه", "پروفیل تقویتی UPVC", "پروفیل گلخانه ضدزنگ", "گالوانیزه گرم غوطه وری", "پروفیل محیط مرطوب", "قوطی گالوانیزه ۶ متری"],
  "پروفیل-زد": ["قیمت پروفیل زد Z", "پرلین و لاپه سقف سوله", "پروفیل Z16 تا Z22", "وزن پروفیل زد سوله", "پروفیل Z سیاه و گالوانیزه", "سفارش پروفیل Z طول سفارشی"],
  "پروفیل-استیل": ["قیمت پروفیل استیل 304", "قیمت قوطی استیل ۲۰۱ و ۳۱۶", "فروش قوطی استیل در تهران", "وزن پروفیل استیل ۳۰۴", "قوطی استیل ۲۰×۲۰ و ۴۰×۴۰", "پروفیل استنلس استیل نگیر"],
  "پروفیل-استیل-دکوراتیو": ["قیمت پروفیل استیل دکوراتیو", "قیمت پروفیل استیل طلایی PVD", "پروفیل استیل آینه ای 8K و خش دار", "قوطی استیل دودی و رزگلد", "پروفیل دکوراتیو آسانسور و لابی", "پروفیل استیل ۲×۲ طلایی"],
  "تفاوت-انواع-پروفیل": ["پروفیل چیست", "انواع پروفیل قوطی", "فرق پروفیل و قوطی", "پروفیل باز و بسته", "ترسیم فنی مقطع پروفیل", "کاربرد انواع پروفیل ساختمانی"],
  // ─── دسته‌های خوشه پروفیل ───
  "پروفیل-صنعتی-و-ساختمانی": ["پروفیل صنعتی و ساختمانی", "استعلام قیمت پروفیل", "پروفیل درودگری و سوله", "پروفیل ST37 و ST52", "پروفیل ۴۰×۴۰ و ۲۰×۲۰"],
  "قوطی-پروفیل": ["قوطی پروفیل مربع و مستطیل", "قیمت قوطی پروفیل ۴۰×۴۰", "قوطی ۸۰×۴۰ و ۵۰×۵۰", "وزن شاخه ۶ متری قوطی", "قوطی سبک و ساختمانی"],
  // ─── خوشه ورق ───
  "ورق-سیاه": ["ورق سیاه گرم نورد", "قیمت ورق سیاه ۲ میل و ۳ میل", "خرید ورق سیاه ST37 و ST52", "ورق سیاه مبارکه اصفهان و اکسین", "ورق سیاه ۶ میل و ۱۰ میل", "جدول وزن ورق سیاه"],
  "قیمت-ورق-فولادی": ["قیمت ورق فولادی", "قیمت ورق آهن کیلویی", "ورق فولادی به انگلیسی Steel Sheet", "انواع ورق آهن ۱ تا ۱۰ میل", "خرید ورق از انبار شادآباد", "فروش رول و شیت ورق"],
  "خرید-ورق-سیاه": ["خرید ورق سیاه ST37", "خرید ورق سیاه ST52", "تفاوت رول و شیت فابریک ورق", "برش CNC و پلاسما ورق سیاه", "تلرانس ضخامت ورق گرم نورد", "ورق سیاه اکسین و کاویان"],
  "قیمت-ورق-سیاه": ["قیمت ورق سیاه امروز", "قیمت ورق آهن ۲ میل", "قیمت ورق ۳ میل و ۱۰ میل", "قیمت ورق ۲ میل اصفهان و تهران", "جدول وزن ورق سیاه مبارکه و اکسین", "قیمت ورق سیاه ۶ میل"],
  "ورق-روغنی": ["قیمت ورق ۱ میل روغنی", "خرید ورق روغنی سردنورد", "تفاوت گرید ST12 و ST13 و ST14", "وزن ورق آهن ۱ میل روغنی", "ورق روغنی مبارکه و هفت الماس", "قیمت ورق روغنی ۲ میل"],
  "ورق-گالوانیزه": [
    "قیمت ورق گالوانیزه کیلویی",
    "قیمت ورق گالوانیزه 6 متری",
    "قیمت ورق گالوانیزه ۱ میلیمتر",
    "قیمت هر متر ورق گالوانیزه",
    "ورق گالوانیزه سقفی و کانال",
    "گالوانیزه کاشان و هفت الماس",
    "ورق عرشه فولادی گالوانیزه",
    "قیمت ورق عرشه فولادی",
    "گل میخ عرشه فولادی",
    "فرول سرامیکی گل میخ",
  ],
  "گل-میخ-و-برش-گیر": ["قیمت گل‌میخ عرشه فولادی", "خرید گل‌میخ برش‌گیر", "مشخصات فنی استاد بولت سقف مرکب", "قطر و طول گل‌میخ عرشه فولادی", "فرول سرامیکی گل‌میخ", "استعلام گل‌میخ جوشی پروژه‌ای"],
  "ورق-رنگی": ["قیمت ورق رنگی", "قیمت هر متر مربع ورق گالوانیزه رنگی", "قیمت ورق رنگی هفت الماس", "ورق گالوانیزه رنگی ساده", "کد رنگ RAL ورق رنگی", "ورق رنگی سفید ۰٫۵ میل"],
  "ورق-استیل": ["قیمت ورق استیل 304 نگیر", "قیمت ورق استیل بگیر ۴۳۰", "خرده فروشی ورق استیل", "قیمت و وزن ورق استیل", "ورق استیل دکوراتیو و ۳۱۶", "ورق استیل طلایی و خش دار"],
  "ورق-فلاشینگ": ["قیمت ورق فلاشینگ", "ورق فلاشینگ دیوار و نما", "ضخامت ورق فلاشینگ", "محاسبه عرض بازشده فلاشینگ", "سفارش ساخت فلاشینگ جان پناه", "فلاشینگ گالوانیزه رنگی"],
  "ورق-شیروانی": ["قیمت ورق شیروانی ۶ متری رنگی", "ورق شیروانی کرکره و ذوزنقه", "قیمت ورق شیروانی رنگی اصفهان", "تعداد ورق شیروانی سقف سوله", "عرض مفید ورق شیروانی", "ورق شادولاین و طرح سفال"],
  "ورق-اسیدشویی": ["قیمت ورق اسیدشویی", "ورق اسیدشویی STW22 و DD11", "تفاوت ورق اسیدشویی با ورق سیاه و روغنی", "ورق بدون پوسته برش لیزر", "ورق اسیدشویی مبارکه"],
  "ورق-آجدار": ["قیمت ورق آجدار گرم و گالوانیزه", "ورق آجدار طرح بادامی", "تفاوت ورق آجدار فابریک و پرسی", "وزن ورق آجدار ۳ میل", "ورق کف پله و کف سوله"],
  // ─── خوشه سازه‌ای ───
  "راهنمای-خرید-آهن-آلات": ["راهنمای خرید آهن آلات", "چک لیست خرید آهن پروژه", "پیش فاکتور رسمی ۱۰ درصد ارزش افزوده", "مقایسه بارگیری کارخانه و شادآباد"],
  "قیمت-تیرآهن": ["قیمت تیرآهن امروز", "تیرآهن IPE بال موازی", "تیرآهن هاش IPB سنگین و سبک", "تیرآهن ذوب آهن اصفهان و فایکو", "وزن شاخه ۱۲ متری تیرآهن"],
  "قیمت-میلگرد": ["قیمت میلگرد آجدار امروز", "میلگرد گرید A2 و A3", "جدول وزن میلگرد ۸ تا ۳۲", "میلگرد ذوب آهن، کویر و نیشابور", "خرید میلگرد شاخه و تناژ"],
  "نبشی-و-ناودانی": ["قیمت نبشی و ناودانی", "تفاوت نبشی پرسی و فابریک", "ناودانی سبک و سنگین اروپایی UPN", "نبشی ۵۰×۵۰ و ناودانی ۱۰", "وزن نبشی و ناودانی ۶ متری"],
  "لوله-فولادی": ["قیمت لوله فولادی", "لوله درزدار صنعتی و جوشی", "لوله بدون درز مانیسمان رده ۴۰", "استاندارد API 5L و ASTM A53", "وزن لوله ۶ متری"],
  "تیرآهن": ["تیرآهن IPE و IPB", "قیمت روز تیرآهن ۱۴ تا ۲۴", "تیرآهن ذوب آهن اصفهان", "وزن و مشخصات تیرآهن"],
  "میلگرد": ["میلگرد آجدار A2 و A3", "قیمت روز میلگرد", "قطر ۸ تا ۳۲ میلگرد", "استاندارد ISIRI 3132 میلگرد"],
  // ─── خوشه محاسبات و استانداردها ───
  "وزن-پروفیل": ["وزن پروفیل", "جدول وزن قوطی ۶ متری", "فرمول محاسبه وزن پروفیل", "وزن قوطی ۴۰×۴۰ ضخامت ۲", "تفاوت وزن نظری و باسکول", "وزن پروفیل استیل ۳۰۴"],
  "محاسبه-وزن-ورق": ["محاسبه وزن ورق", "فرمول وزن ورق فولادی", "چگالی ورق استیل ۳۰۴ و ۴۳۰", "وزن ورق ۲ میل ۱۲۵۰×۲۵۰۰", "وزن ورق سیاه و گالوانیزه", "وزن ورق ۶ متری"],
  "جدول-وزن-آهن-آلات": ["جدول وزن آهن آلات", "جدول اشتال مقاطع فولادی", "وزن نظری ورق، قوطی، میلگرد و تیرآهن", "برآورد تناژ حمل نیسان تا تریلی"],
  "استانداردهای-فولاد": ["استانداردهای فولاد", "تفاوت ST37 و ST52", "استاندارد EN 10219 و DIN 17100", "گواهی آنالیز شیمیایی کارخانه"],
};

/** نگاشت خوشه‌های هم‌پیوند برای صفحات میانی (مانند محاسبات وزن پروفیل/ورق یا استانداردها) */
const CROSS_CLUSTER_LANDINGS: Record<string, string[]> = {
  "وزن-پروفیل": ["خرید-پروفیل", "قیمت-پروفیل", "قیمت-قوطی-پروفیل", "جدول-وزن-آهن-آلات", "محاسبه-وزن-ورق"],
  "محاسبه-وزن-ورق": ["قیمت-ورق-فولادی", "قیمت-ورق-سیاه", "ورق-گالوانیزه", "ورق-استیل", "جدول-وزن-آهن-آلات", "وزن-پروفیل"],
  "جدول-وزن-آهن-آلات": ["وزن-پروفیل", "محاسبه-وزن-ورق", "قیمت-تیرآهن", "قیمت-میلگرد", "نبشی-و-ناودانی", "لوله-فولادی"],
  "استانداردهای-فولاد": ["خرید-ورق-سیاه", "پروفیل-صنعتی", "ورق-روغنی", "ورق-استیل", "قیمت-تیرآهن", "لوله-فولادی"],
};

export const HOME_SEO_KEYWORDS: string[] = [
  ...SEO_CLUSTERS.profile.primaryKeywords.slice(0, 7),
  ...SEO_CLUSTERS.sheet.primaryKeywords.slice(0, 7),
  ...SEO_CLUSTERS.structural.primaryKeywords.slice(0, 4),
  "آهن آگرین",
  "بازار آهن شادآباد تهران",
  "انبار آهن شمس آباد",
  "استعلام قیمت آهن آلات",
  "خرید قوطی پروفیل و ورق فولادی",
];

function matchClusterByLabel(cluster?: string | null): SeoClusterDefinition | null {
  if (!cluster) return null;
  if (cluster.includes("محاسبات")) return SEO_CLUSTERS.calculator;
  if (cluster.includes("استاندارد")) return SEO_CLUSTERS.standards;
  if (cluster.includes("سازه‌ای") || cluster === "راهنمای خرید" || cluster.includes("تیرآهن") || cluster.includes("میلگرد")) {
    return SEO_CLUSTERS.structural;
  }
  if (cluster.includes("ورق")) return SEO_CLUSTERS.sheet;
  if (cluster.includes("پروفیل")) return SEO_CLUSTERS.profile;
  return Object.values(SEO_CLUSTERS).find((c) => c.clusterLabel === cluster) ?? null;
}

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

  // اولویت ۱: تطبیق دقیق برچسب خوشه (مثلاً «محاسبات فنی» برای وزن-پروفیل)
  // اولویت ۲: جست‌وجوی اسلاگ در خوشه‌ها
  // اولویت ۳: تطبیق دسته‌بندی مرتبط
  const byLabel = matchClusterByLabel(cluster);
  const matched =
    (byLabel && byLabel.landingSlugs.includes(slug) ? byLabel : null) ??
    allClusters.find((c) => c.landingSlugs.includes(slug)) ??
    byLabel ??
    allClusters.find((c) => relatedCategorySlugs.some((catSlug) => c.categorySlugs.includes(catSlug))) ??
    null;

  const spoke = SPOKE_KEYWORDS[slug] ?? [];
  const crossSiblings = CROSS_CLUSTER_LANDINGS[slug] ?? [];

  if (!matched) {
    return {
      clusterDef: null,
      keywords: Array.from(new Set([...spoke, slug.replace(/-/g, " "), "آهن آگرین", "استعلام قیمت روز"])),
      siblingSlugs: crossSiblings.filter((s) => s !== slug),
    };
  }

  const focusedKeywords = Array.from(
    new Set([
      ...spoke,
      ...matched.primaryKeywords.slice(0, 4),
      matched.clusterLabel,
      "آهن آگرین",
    ]),
  );

  // مرتب‌سازی هم‌خوشه‌ها: ابتدا هاب خوشه، سپس لینک‌های میان‌خوشه‌ای هدفمند، سپس سایر اسلاگ‌های خوشه
  const orderedSiblings = Array.from(
    new Set([
      matched.hubSlug,
      ...crossSiblings,
      ...matched.landingSlugs,
    ]),
  ).filter((s) => s !== slug);

  return {
    clusterDef: matched,
    keywords: focusedKeywords,
    siblingSlugs: orderedSiblings,
  };
}

export function resolveCategoryClusterContext(categorySlug: string): {
  clusterDef: SeoClusterDefinition | null;
  keywords: string[];
  recommendedLandingSlugs: string[];
} {
  const matched =
    Object.values(SEO_CLUSTERS).find((c) => c.categorySlugs.includes(categorySlug)) ?? null;
  const spoke = SPOKE_KEYWORDS[categorySlug] ?? [];

  if (!matched) {
    return {
      clusterDef: null,
      keywords: Array.from(new Set([...spoke, categorySlug.replace(/-/g, " "), "قیمت روز آهن آلات", "آهن آگرین"])),
      recommendedLandingSlugs: [],
    };
  }

  // اولویت‌دهی اسلاگ مرتبط مستقیم با دسته در صدر فهرست
  const prioritizedLandings = Array.from(
    new Set([
      ...matched.landingSlugs.filter((s) => s === categorySlug || s.includes(categorySlug) || categorySlug.includes(s)),
      matched.hubSlug,
      ...matched.landingSlugs,
    ]),
  );

  return {
    clusterDef: matched,
    keywords: Array.from(new Set([...spoke, ...matched.primaryKeywords.slice(0, 5), "آهن آگرین"])),
    recommendedLandingSlugs: prioritizedLandings,
  };
}

export function resolveProductClusterContext(input: {
  productName: string;
  categorySlug: string;
  tags?: string[];
  standard?: string | null;
}): {
  clusterDef: SeoClusterDefinition | null;
  keywords: string[];
  recommendedLandingSlugs: string[];
  calculatorHref: string;
} {
  const catCtx = resolveCategoryClusterContext(input.categorySlug);
  const customTags = (input.tags ?? []).filter(Boolean);
  const keywords = Array.from(
    new Set([
      input.productName,
      ...customTags,
      ...(input.standard ? [`استاندارد ${input.standard}`] : []),
      ...catCtx.keywords.slice(0, 6),
    ]),
  );

  // رتبه‌بندی صفحات فرود مرتبط بر اساس نام محصول، برچسب‌ها و تطابق مستقیم با گروه
  let recommendedLandingSlugs = catCtx.recommendedLandingSlugs;
  if (catCtx.recommendedLandingSlugs.length > 1) {
    const signalText = `${input.productName} ${customTags.join(" ")} ${input.standard ?? ""}`;
    const ignoreTokens = new Set(["قیمت", "خرید", "فولادی", "و"]);
    const genericNouns = new Set(["ورق", "پروفیل", "قوطی", "آهن", "آلات", "انواع", "تفاوت", "راهنمای", "جدول", "وزن", "محاسبه"]);
    const scored = catCtx.recommendedLandingSlugs.map((slug, originalIndex) => {
      const tokens = slug.split("-").filter((t) => t.length >= 2 && !ignoreTokens.has(t));
      const tokenMatches = tokens.reduce((acc, tok) => {
        if (!signalText.includes(tok)) return acc;
        return acc + (genericNouns.has(tok) ? 2 : 6);
      }, 0);
      const exactSlugMatch =
        slug === input.categorySlug || slug.includes(input.categorySlug) || input.categorySlug.includes(slug)
          ? 3
          : 0;
      const hubBonus = slug === catCtx.clusterDef?.hubSlug ? 2 : 0;
      return {
        slug,
        score: tokenMatches + exactSlugMatch + hubBonus,
        originalIndex,
      };
    });
    scored.sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex);
    recommendedLandingSlugs = scored.map((item) => item.slug);
  }

  return {
    clusterDef: catCtx.clusterDef,
    keywords,
    recommendedLandingSlugs,
    calculatorHref: catCtx.clusterDef?.calculatorHref ?? "/tools/weight-calculator",
  };
}

export function resolveArticleClusterContext(input: {
  cluster?: string | null;
  tags?: string[];
  title?: string | null;
}): {
  clusterDef: SeoClusterDefinition | null;
  keywords: string[];
  recommendedLandingSlugs: string[];
  recommendedCategorySlugs: string[];
} {
  const matched = matchClusterByLabel(input.cluster);

  const baseKeywords = matched
    ? [...matched.primaryKeywords.slice(0, 5), ...matched.secondaryKeywords.slice(0, 3)]
    : ["مقاطع فولادی", "آهن آگرین"];

  let recommendedLandingSlugs: string[] = [];
  if (matched) {
    // رتبه‌بندی لندینگ‌های خوشه بر اساس هم‌پوشانی با برچسب‌ها و عنوان مقاله (به‌جای برش کور ۶ مورد اول)
    const signalText = `${input.title ?? ""} ${(input.tags ?? []).join(" ")}`;
    const scored = matched.landingSlugs.map((slug) => {
      const tokens = slug.split("-").filter((t) => t.length >= 2);
      const score =
        (slug === matched.hubSlug ? 2 : 0) +
        tokens.reduce((acc, tok) => (signalText.includes(tok) ? acc + 3 : acc), 0);
      return { slug, score };
    });
    scored.sort((a, b) => b.score - a.score);
    recommendedLandingSlugs = scored.slice(0, 6).map((item) => item.slug);
  }

  return {
    clusterDef: matched,
    keywords: Array.from(new Set([...(input.tags ?? []), ...baseKeywords, "آهن آگرین"])),
    recommendedLandingSlugs,
    recommendedCategorySlugs: matched ? matched.categorySlugs : [],
  };
}
