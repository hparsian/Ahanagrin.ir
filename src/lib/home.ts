import type { PublicSettings } from "@/lib/settings";

export type WhyItem = { title: string; body: string; icon: "network" | "warehouse" | "truck" | "quote" | "layers" | "support" };

export const WHY_ITEMS: WhyItem[] = [
  {
    icon: "layers",
    title: "تمرکز بر پروفیل و ورق",
    body: "گروه اصلی محصولات ما پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی است؛ همراه با تأمین تیرآهن، میلگرد، نبشی، ناودانی و لوله.",
  },
  {
    icon: "warehouse",
    title: "دفتر مرکزی و دو انبار مشخص",
    body: "دفتر مرکزی در صادقیه، بلوار فردوس شرق؛ انبار شماره ۱ در بازار آهن شادآباد (اخوان یارلو) و انبار شماره ۲ در شمس‌آباد (بلوار نخلستان، گلشید سه).",
  },
  {
    icon: "truck",
    title: "ارسال به سراسر ایران",
    body: "پوشش فروش تهران و سراسر کشور؛ ارسال بار مطابق مقصد و حجم سفارش هماهنگ می‌شود.",
  },
  {
    icon: "quote",
    title: "قیمت شفاف بر اساس استعلام",
    body: "قیمت آهن آلات روزانه تغییر می‌کند؛ به‌جای اعلام عدد قدیمی، قیمت را برای همان سفارش و تاریخ استعلام می‌کنیم.",
  },
  {
    icon: "network",
    title: "خرید خرد و عمده",
    body: "از خریدار فردی تا پیمانکار، تولیدکننده و بنکدار؛ مقدار و مشخصات سفارش تعیین‌کنندهٔ شرایط تأمین است.",
  },
  {
    icon: "support",
    title: "پیگیری با کد استعلام",
    body: "هر درخواست یک کد رهگیری یکتا دریافت می‌کند تا وضعیت بررسی و پاسخ قابل پیگیری باشد.",
  },
];

export type HomeContent = {
  hero: { eyebrow: string; title: string; highlight: string; subtitle: string; primaryCta: string; secondaryCta: string };
  why: { title: string; subtitle: string; items: WhyItem[] };
  categories: { title: string; subtitle: string };
  quote: { title: string; subtitle: string };
  calculator: { title: string; subtitle: string };
  articles: { title: string; subtitle: string };
  coverage: { title: string; body: string };
};

export const DEFAULT_HOME: HomeContent = {
  hero: {
    eyebrow: "تأمین فولاد صنعتی و ساختمانی",
    title: "پروفیل و ورق فولادی،",
    highlight: "با مشخصات دقیق و تأمین مطمئن",
    subtitle:
      "آهن آگرین تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی برای پیمانکاران، تولیدکنندگان و خریداران خرد و عمده است. برای دریافت قیمت روز و شرایط تحویل، استعلام ثبت کنید.",
    primaryCta: "درخواست استعلام قیمت",
    secondaryCta: "تماس با واحد فروش",
  },
  why: {
    title: "چرا آهن آگرین",
    subtitle: "آنچه به‌صورت واقعی می‌توانیم تعهد کنیم — بدون اغراق و بدون ادعای تأییدیه‌های ناموجود.",
    items: WHY_ITEMS,
  },
  categories: {
    title: "گروه‌های اصلی محصولات",
    subtitle: "از پروفیل و قوطی تا ورق، تیرآهن، میلگرد و لوله؛ مشخصات هر محصول را پیش از استعلام ببینید.",
  },
  quote: {
    title: "استعلام قیمت و موجودی",
    subtitle: "مشخصات مقطع، ضخامت، طول و مقدار را ثبت کنید؛ کارشناس فروش برای تأیید قیمت و شرایط تحویل تماس می‌گیرد.",
  },
  calculator: {
    title: "وزن را قبل از سفارش بدانید",
    subtitle: "محاسبهٔ وزن نظری قوطی، لوله، ورق، میلگرد و تیرآهن بر اساس ابعاد و چگالی فولاد.",
  },
  articles: {
    title: "راهنمای خرید و دانش فنی",
    subtitle: "مقاله‌های کاربردی دربارهٔ انواع پروفیل، استانداردها و محاسبات وزن.",
  },
  coverage: {
    title: "پوشش فروش و ارسال",
    body: "دفتر مرکزی ما در تهران است و سفارش‌ها به تهران و سراسر ایران ارسال می‌شود. مقصد، وزن بار و نوع محصول در انتخاب روش حمل تعیین‌کننده است.",
  },
};

type SectionRow = { title: string | null; subtitle: string | null; body: string | null; data: unknown };

/** محتوای صفحهٔ اصلی: پیش‌فرض‌های کد + بازنویسی از پنل مدیریت */
export function resolveHomeContent(sections: Record<string, SectionRow>): HomeContent {
  const hero = sections.hero;
  const why = sections.why;
  const categories = sections.categories;
  const quote = sections.quote;
  const calculator = sections.calculator;
  const articles = sections.articles;
  const coverage = sections.coverage;

  const whyData = why?.data as { items?: WhyItem[] } | undefined;

  return {
    hero: {
      eyebrow: hero?.subtitle ?? DEFAULT_HOME.hero.eyebrow,
      title: hero?.title ?? DEFAULT_HOME.hero.title,
      highlight: hero?.body ?? DEFAULT_HOME.hero.highlight,
      subtitle:
        (hero?.data as { subtitle?: string } | undefined)?.subtitle ?? DEFAULT_HOME.hero.subtitle,
      primaryCta: (hero?.data as { primaryCta?: string } | undefined)?.primaryCta ?? DEFAULT_HOME.hero.primaryCta,
      secondaryCta:
        (hero?.data as { secondaryCta?: string } | undefined)?.secondaryCta ?? DEFAULT_HOME.hero.secondaryCta,
    },
    why: {
      title: why?.title ?? DEFAULT_HOME.why.title,
      subtitle: why?.subtitle ?? DEFAULT_HOME.why.subtitle,
      items: whyData?.items?.length ? whyData.items : DEFAULT_HOME.why.items,
    },
    categories: {
      title: categories?.title ?? DEFAULT_HOME.categories.title,
      subtitle: categories?.subtitle ?? DEFAULT_HOME.categories.subtitle,
    },
    quote: {
      title: quote?.title ?? DEFAULT_HOME.quote.title,
      subtitle: quote?.subtitle ?? DEFAULT_HOME.quote.subtitle,
    },
    calculator: {
      title: calculator?.title ?? DEFAULT_HOME.calculator.title,
      subtitle: calculator?.subtitle ?? DEFAULT_HOME.calculator.subtitle,
    },
    articles: {
      title: articles?.title ?? DEFAULT_HOME.articles.title,
      subtitle: articles?.subtitle ?? DEFAULT_HOME.articles.subtitle,
    },
    coverage: {
      title: coverage?.title ?? DEFAULT_HOME.coverage.title,
      body: coverage?.body ?? DEFAULT_HOME.coverage.body,
    },
  };
}

export function contactAvailability(settings: PublicSettings): {
  hasPhone: boolean;
  hasWhatsapp: boolean;
  hasEmail: boolean;
  hasOffice: boolean;
} {
  return {
    hasPhone: Boolean(settings.phone || settings.mobile || settings.landline),
    hasWhatsapp: Boolean(settings.whatsapp || settings.mobile),
    hasEmail: Boolean(settings.email),
    hasOffice: Boolean(settings.officeAddress),
  };
}
