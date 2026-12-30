import { reviewProductSnippet } from "@/lib/editorial-review";
import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getProductEditorial } from "@/lib/editorial-catalog";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { encodePath, legacySlugBase, paramToSlug } from "@/lib/slug";
import { ProductCard } from "@/components/site/Cards";
import { InquiryForm } from "@/components/site/InquiryForm";
import {
  ProductVariantSelector,
  type ProductConfiguratorBase,
  type SerializableVariant,
} from "@/components/site/ProductVariantSelector";
import { Prose } from "@/components/ui/Prose";
import { JsonLd } from "@/components/ui/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { FaqSection } from "@/components/site/FaqSection";
import { displayPrice, getCategories, getProductBySlug, formatDimension } from "@/lib/catalog";
import { getLandingPages } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { buildProductFaqs } from "@/lib/faq";
import { resolveProductClusterContext } from "@/lib/seo-clusters";
import { getProductMedia, isLegacySharedImage } from "@/lib/category-media";
import { buildMetadata, faqJsonLd, productJsonLd, webPageJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali, truncate } from "@/lib/format";
import { getProductPriceHistories } from "@/lib/price-history";
import { productDatedDescription, productDatedTitle, productLivePrice } from "@/lib/product-price-seo";

export const dynamic = "force-dynamic";

const zincGuides = new Map([
  ["ورق-گالوانیزه-ضخامت-05", {
    heading: "ضخامت پایه یا نهایی؟",
    title: "ورق گالوانیزه ۰٫۳ تا ۰٫۷ میل | تعیین ضخامت سفارش",
    meta: "برای خرید ورق گالوانیزه نازک، ضخامت فولاد پایه را از ضخامت نهایی جدا کنید و کد پوشش و عرض رول را در استعلام بنویسید.",
    question: "نیم میل در پیش‌فاکتور به کدام لایه اشاره دارد؟",
    example: "اگر ضخامت پایه ۰٫۵ میلی‌متر و ضخامت فرضی روی در هر طرف ۱۵ میکرومتر باشد، ضخامت نهایی حدود ۰٫۵۳ میلی‌متر است. برای دستگاهی که محدودیت دهانه دارد، بازه مجاز ضخامت نهایی را با سازنده دستگاه کنترل کنید. در سفارش نیم میل، مبنای اندازه، تلرانس، عرض رول و کد پوشش را جداگانه بخواهید.",
  }],
  ["ورق-گالوانیزه-ضخامت-1", {
    heading: "وزن پوشش و مساحت سفارش",
    title: "ورق گالوانیزه ۰٫۸ تا ۲ میل | محاسبه جرم پوشش",
    meta: "در سفارش ورق گالوانیزه ۰٫۸ تا ۲ میل، مساحت برگ و جرم روی دو طرف را حساب کنید و مبنای وزن صورتحساب را بررسی کنید.",
    question: "برای صد برگ یک میل چقدر روی در محاسبه وارد می‌شود؟",
    example: "صد برگ ۱ در ۲ متر، ۲۰۰ متر مربع سطح مبنا دارد. اگر گواهی میانگین جرم دوطرفه ۱۸۰ گرم بر متر مربع را نشان دهد، سهم تخمینی روی ۳۶ کیلوگرم است. این مقدار را دوباره به وزن خالص ورق پوشش‌دار روی باسکول اضافه نکنید. برای مقایسه پیشنهادها، ضخامت پایه و گواهی همان کلاف را بگیرید.",
  }],
  ["ورق-شیروانی-گالوانیزه-رنگی-6-متری", {
    heading: "عرض مفید و تعداد برگ",
    title: "ورق شیروانی رنگی ۶ متری | عرض مفید و تعداد برگ",
    meta: "تعداد ورق شیروانی رنگی ۶ متری را با عرض مفید پس از همپوشانی محاسبه کنید. برای استعلام، نوع فرم، پوشش روی و سمت رنگ را مشخص کنید.",
    question: "برای یک ضلع ۹ متری چند برگ شیروانی لازم است؟",
    example: "اگر طول مورد نیاز روی شیب با احتساب پیش‌آمدگی دقیقاً ۶ متر باشد و هر برگ پس از همپوشانی ۰٫۹۵ متر عرض مفید بدهد، برای عرض ۹ متر به ۱۰ برگ نیاز دارید. عرض مفید را از نقشه فرم بگیرید. عرض خام برای محاسبه مصرف ورق است. کد رنگ و پوشش فلزی زیر رنگ را جداگانه استعلام کنید.",
  }],
]);

const rebarGuides = new Map([
  ["میلگرد-آجدار-12-a2", {
    heading: "وزن شاخه و تعداد سفارش",
    title: "میلگرد ۱۲ A2 | وزن شاخه ۱۲ متری و تعداد در بندیل",
    meta: "وزن نظری شاخه ۱۲ متری میلگرد ۱۲ و تعداد تقریبی شاخه‌ها را با وزن خالص بندیل کنترل کنید.",
    question: "یک بندیل میلگرد ۱۲ چند شاخه دارد؟",
    example: "با فرض جرم نظری ۰٫۸۸۸ کیلوگرم در متر، هر شاخه ۱۲ متری حدود ۱۰٫۶۶ کیلوگرم است. برای بندیل فرضی با وزن خالص ۱۰۶۶ کیلوگرم، حدود ۱۰۰ شاخه انتظار می‌رود. اگر تعداد دقیق لازم دارید، طول و شمار شاخه‌ها را در فهرست بسته‌بندی بخواهید و گرید را با نقشه تطبیق دهید.",
  }],
  ["میلگرد-آجدار-16-a3", {
    heading: "کنترل گرید و شماره ذوب",
    title: "میلگرد ۱۶ A3 | کنترل گواهی و شماره ذوب بندیل",
    meta: "برای خرید میلگرد ۱۶، شماره ذوب هر بندیل و ردیف قطر ۱۶ را با گواهی تولید و گرید نقشه تطبیق دهید.",
    question: "آیا یک گواهی برای دو بندیل میلگرد ۱۶ کافی است؟",
    example: "فرض کنید شماره ذوب دو بندیل ۴۲۱ و ۴۲۲ است. اگر در گواهی فقط ذوب ۴۲۱ برای قطر ۱۶ آمده، برای دومی ردیف متناظر را بخواهید. در سفارش ۵۰ شاخه ۱۲ متری با جرم نظری ۱٫۵۸ کیلوگرم در متر، وزن برآوردی ۹۴۸ کیلوگرم است. نزدیکی وزن به این عدد، گرید را اثبات نمی‌کند.",
  }],
]);

const channelGuides = new Map([
  ["نبشی-50x50-ضخامت-5", {
    heading: "وزن تقریبی شاخه ۶ متری",
    title: "نبشی ۵۰×۵۰×۵ | محاسبه وزن و کنترل ابعاد بال",
    meta: "وزن تقریبی نبشی ۵۰ در ۵۰ ضخامت ۵ را حساب کنید و پیش از خرید، طول شاخه و شعاع گوشه را بسنجید.",
    question: "چرا جمع مساحت دو بال، وزن نبشی را زیاد نشان می‌دهد؟",
    example: "با فرض گوشه تیز، دو مستطیل ۵۰ در ۵ در گوشه یک مربع ۵ در ۵ مشترک دارند. مساحت تقریبی ۴۷۵ میلی‌متر مربع است و با چگالی ۷۸۵۰ کیلوگرم بر متر مکعب، شاخه ۶ متری حدود ۲۲٫۴ کیلوگرم می‌شود. برای محاسبه دقیق‌تر اثر گردی گوشه، جدول سازنده را بخواهید.",
  }],
  ["ناودانی-10", {
    heading: "عرض بال و وزن هر متر",
    title: "ناودانی ۱۰ | تفاوت ابعاد UPN و UPE و وزن شاخه",
    meta: "در خرید ناودانی ۱۰، سری، عرض بال و ضخامت جان را بررسی کنید. وزن نمونه‌های UPN و UPE را مقایسه کنید.",
    question: "برای ناودانی ۱۰ کدام وزن شاخه را مبنا بگیریم؟",
    example: "در جدول مرجع، ناودانی UPE 100 با بال ۵۵ میلی‌متری در طول ۶ متر حدود ۵۸٫۸ کیلوگرم و UPN 100 با بال ۵۰ میلی‌متری حدود ۶۳٫۶ کیلوگرم است. این اعداد برای مقایسه‌اند. سری و جرم واحد طول کالای پیشنهادی را از روی جدول همان کارخانه تأیید کنید.",
  }],
]);

const flatnessGuides = new Map([
  ["ورق-سیاه-ضخامت-2-عرض-1250", {
    heading: "انتخاب عرض مفید",
    title: "ورق سیاه نازک | کنترل عرض مفید و موج لبه",
    meta: "برای خرید ورق سیاه نازک، عرض مفید پس از لبه‌گیری و وضعیت موج ورق بازشده از کلاف را بررسی کنید.",
    question: "آیا از عرض ۱۲۵۰ می‌توان دو نوار ۶۲۵ میلی‌متری گرفت؟",
    example: "اگر از هر طرف ۵ میلی‌متر لبه‌گیری شود، از عرض واقعی ۱۲۵۰ فقط ۱۲۴۰ میلی‌متر می‌ماند. حتی بدون افت برش وسط، سهم هر نوار ۶۲۰ میلی‌متر است. برای سفارش نوار، عرض خالص، روش برش و وضعیت موج لبه را پیش از انتخاب عرض کلاف مشخص کنید.",
  }],
  ["ورق-سیاه-ضخامت-6", {
    heading: "وزن برگ ۱٫۵ در ۶ متر",
    title: "ورق سیاه ۶ و ۸ میل | مقایسه وزن و کنترل تختی",
    meta: "وزن برگ ۱۵۰۰ در ۶۰۰۰ ورق سیاه ۶ و ۸ میل را مقایسه کنید و برای قطعات بلند، تختی پس از برش را بسنجید.",
    question: "اختلاف وزن یک برگ ۶ و ۸ میل چقدر است؟",
    example: "برای مساحت ۹ متر مربع و چگالی فرضی ۷۸۵۰ کیلوگرم بر متر مکعب، وزن نظری برگ ۶ میل ۴۲۳٫۹ و برگ ۸ میل ۵۶۵٫۲ کیلوگرم است. اختلاف ۱۴۱٫۳ کیلوگرمی را در برآورد حمل لحاظ کنید. اگر برگ به نوارهای بلند تقسیم می‌شود، نتیجه برش نمونه را هم با نقشه کنترل کنید.",
  }],
  ["ورق-سیاه-ضخامت-10", {
    heading: "کنترل ابعاد خام ماشین‌کاری",
    title: "ورق سیاه ضخیم ۱۰ تا ۵۰ میل | سفارش قطعه خام",
    meta: "برای خرید ورق سیاه ضخیم، حداقل ضخامت ورودی، بار ماشین‌کاری هر طرف و شرط تختی قطعه را با کارگاه بررسی کنید.",
    question: "برای قطعه نهایی ۲۰ میلی‌متری چه ضخامت خامی لازم است؟",
    example: "اگر کارگاه برای هر رو ۱ میلی‌متر برداشت در نظر گرفته باشد، حداقل ضخامت واقعی اولیه در این مثال ۲۲ میلی‌متر است. پیش از انتخاب ضخامت اسمی، رواداری منفی، تاب اولیه و امکان تمیز شدن تمام سطح را با ماشین‌کار بررسی کنید. عدد ۲۲ به تنهایی تضمین رسیدن به اندازه نهایی نیست.",
  }],
]);

const pmiGuides = new Map([
  ["پروفیل-استیل-201-اقتصادی", {
    heading: "هزینه هر متر قابل استفاده",
    title: "خرید پروفیل استیل ۲۰۱ | مقایسه هزینه و کنترل گرید",
    meta: "برای خرید قوطی استیل ۲۰۱، هزینه هر متر قابل استفاده را با احتساب برش حساب کنید و پیش از سفارش، گرید، ضخامت و نمونه پرداخت را بررسی کنید.",
    question: "چطور هزینه واقعی پروفیل ۲۰۱ را برای ساخت قاب بسنجیم؟",
    example: "اگر از شاخه شش متری چهار قطعه ۱٫۴ متری بگیرید، ۵٫۶ متر وارد قاب می‌شود. اگر باقیمانده مصرف دیگری ندارد، هزینه شاخه و برش را بر ۵٫۶ تقسیم کنید. برای مقایسه با پیشنهاد دیگر، ضخامت دیواره، پرداخت سطح و تناسب گرید با محیط را هم بررسی کنید.",
  }],
  ["پروفیل-استیل-304-نگیر", {
    heading: "کنترل گوشه‌ها و سطح تخت",
    title: "خرید پروفیل استیل ۳۰۴ | بررسی گرید و جذب آهن‌ربا",
    meta: "جذب موضعی آهن‌ربا در گوشه قوطی استیل ۳۰۴ را چگونه بررسی کنیم؟ راهنمای تطبیق گواهی و محل آزمون روی سطح تخت، درز و گوشه پروفیل.",
    question: "اگر فقط گوشه قوطی ۳۰۴ آهن‌ربا را جذب کرد چه کنیم؟",
    example: "برای نمونه در قوطی ۴۰×۴۰، واکنش وسط وجه و گوشه خم‌شده را جدا ثبت کنید. شکل‌دهی سرد می‌تواند رفتار مغناطیسی گوشه را تغییر دهد. پیش از رد یا قبول بار، شناسه بسته را با گواهی تطبیق دهید و در صورت ابهام، آنالیز فلز پایه بخواهید.",
  }],
  ["پروفیل-استیل-316-ضداسید", {
    heading: "بررسی گواهی و شرایط مصرف",
    title: "پروفیل استیل ۳۱۶ | کنترل مولیبدن و تفاوت با ۳۱۶L",
    meta: "برای خرید قوطی استیل ۳۱۶، مولیبدن گواهی و شرایط تماس با محیط را بررسی کنید. برای سفارش ۳۱۶L نتیجه کربن متناظر با بار را بخواهید.",
    question: "آیا درج ۳۱۶ در گزارش دستگاه برای سفارش ۳۱۶L کافی است؟",
    example: "اگر گزارش فقط کروم، نیکل و مولیبدن دارد، مقدار کربن هنوز معلوم نیست. برای نمونه، در سفارش قوطی ۴۰×۴۰ با الزام ۳۱۶L، مدرک کربن همان ذوب را بخواهید. برای تماس با محلول اسیدی، نوع ماده، غلظت و دما را به مسئول انتخاب متریال اعلام کنید.",
  }],
]);

const fitInfo = new Map([
  ["پروفیل-سبک-20x20-ضخامت-09", { title: "قوطی سبک ۱۰×۱۰ تا ۳۰×۳۰ و ابعاد داخلی", heading: "اندازه داخل قوطی سبک", meta: "دهانه قوطی سبک ۲۰×۲۰ ضخامت ۰٫۹ را برای انتخاب سرپوش، با درز جوش و شعاع گوشه کنترل کنید." }],
  ["پروفیل-ساختمانی-20x20-ضخامت-15", { title: "قوطی ۲۰×۲۰ ضخامت ۱٫۵ و ابعاد داخلی", heading: "دهانه داخلی و ضخامت", meta: "دهانه قوطی ۲۰×۲۰ ضخامت ۱٫۵ را با نمونه سبک مقایسه کنید و پیش از خرید، ابعاد داخلی را بسنجید." }],
  ["پروفیل-صنعتی-40x40-ضخامت-25", { title: "پروفیل صنعتی ۴۰×۴۰ ضخامت ۲٫۵ و لقی کشویی", heading: "محاسبه لقی کشویی", meta: "برای قوطی ۴۰×۴۰ ضخامت ۲٫۵، لقی عضو داخلی را با توجه به درز جوش و پوشش نهایی بررسی کنید." }],
]);

const coilGuides = new Map([
  ["ورق-روغنی-ضخامت-1", {
    heading: "تعداد برگ از هر تن",
    title: "ورق روغنی نازک | محاسبه تعداد برگ از رول",
    meta: "برای ورق روغنی یک میل، وزن برگ ۱۲۵۰ در ۲۵۰۰ و تعداد برگ کامل از یک تن رول را با احتساب افت برش بررسی کنید.",
    question: "از یک تن ورق روغنی یک میل چند برگ ۱۲۵۰ در ۲۵۰۰ می‌گیریم؟",
    example: "با چگالی فرضی ۷۸۵۰ کیلوگرم بر متر مکعب، هر برگ حدود ۲۴٫۵۳ کیلوگرم است. از رول یک تنی با عرض ۱۲۵۰ میلی‌متر، پیش از افت و با ضخامت دقیق یک میل، ۴۰ برگ کامل به دست می‌آید. اگر عرض خالص ۱۲۵۰ لازم دارید، امکان لبه‌گیری را پیش از خرید بررسی کنید.",
  }],
  ["ورق-روغنی-ضخامت-2", {
    heading: "وزن سفارش برش طولی",
    title: "ورق روغنی ۱٫۵ تا ۳ میل | وزن نوار و متراژ رول",
    meta: "وزن نوار ورق روغنی دو میل را از روی عرض و متراژ حساب کنید و در سفارش برش طولی، عرض مادر و سهم کناره‌ها را مشخص کنید.",
    question: "برای دو نوار ۴۸۰ میلی‌متری چقدر ورق دو میل لازم است؟",
    example: "از ۱۰۰ متر رول با عرض ۱۰۰۰ میلی‌متر، در صورت امکان برش دو نوار کنار هم، دو نوار صد متری می‌گیرید. وزن نظری ورق مادر ۱۵۷۰ و مجموع نوارها ۱۵۰۷٫۲ کیلوگرم است. درباره ۶۲٫۸ کیلوگرم اختلاف نظری و نحوه تحویل کناره‌ها پیش از سفارش توافق کنید.",
  }],
  ["ورق-رنگی-ضخامت-05-سفید", {
    heading: "متراژ و وزن پوشش",
    title: "ورق رنگی ۰٫۴ تا ۰٫۶ میل | برآورد متراژ و پوشش",
    meta: "برای سفارش ورق رنگی نیم میل، ضخامت پایه و جرم پوشش را جدا بپرسید و متراژ رول را با وزن واقعی هر متر مربع کنترل کنید.",
    question: "چرا متراژ ورق رنگی با محاسبه وزن فولاد خام فرق دارد؟",
    example: "اگر جرم کل اعلامی ورق پوشش‌دار ۴٫۲ کیلوگرم بر متر مربع و عرض خام یک متر باشد، رول خالص ۸۴۰ کیلوگرمی حدود ۲۰۰ متر طول دارد. این جرم فرضی است. برای خرید، جرم واقعی واحد سطح، کد رنگ، سمت نمایان و یکسان بودن سری رنگ را تأیید کنید.",
  }],
]);

const pipeGuides = new Map([
  ["لوله-درزدار-2-اینچ", {
    heading: "قطر بیرونی و انتخاب بست",
    title: "لوله درزدار ۲ اینچ | کنترل قطر بیرونی و اندازه بست",
    meta: "برای سفارش لوله درزدار ۲ اینچ، قطر بیرونی را با محدوده بست تطبیق دهید و ضخامت دیواره، نوع درز و طول شاخه را جداگانه بخواهید.",
    question: "آیا بست با حداکثر دهانه ۵۵ میلی‌متر مناسب است؟",
    example: "اگر لوله مطابق ابعاد NPS 2 در ASME B36.10 باشد، قطر خارجی اسمی حدود ۶۰٫۳ میلی‌متر است و در بست با حد بالای ۵۵ میلی‌متر جا نمی‌گیرد. برای انتخاب بست، دامنه مجاز سازنده و قطر نهایی با احتساب پوشش را بررسی کنید. نوع درز و ضخامت را از گواهی همان بار بگیرید.",
  }],
  ["لوله-بدون-درز-4-اینچ", {
    heading: "مقایسه رده ۴۰ و ۸۰",
    title: "لوله بدون درز ۴ اینچ | رده، ضخامت و قطر داخلی",
    meta: "قطر داخلی لوله مانیسمان ۴ اینچ را در رده‌های ۴۰ و ۸۰ مقایسه کنید و برای استعلام، استاندارد، رده و طول مورد نیاز را بنویسید.",
    question: "تغییر رده چه اثری بر دهانه لوله چهار اینچ دارد؟",
    example: "در جدول ASME B36.10 با قطر خارجی ۱۱۴٫۳ میلی‌متر، ضخامت اسمی ۶٫۰۲ در رده ۴۰ و ۸٫۵۶ میلی‌متر در رده ۸۰ است. قطر داخلی محاسباتی از ۱۰۲٫۲۶ به ۹۷٫۱۸ میلی‌متر می‌رسد. برای تعویض یک قطعه، پیش از سفارش تطابق انتهای لوله با اتصال موجود و تأیید طراح را بررسی کنید.",
  }],
]);

const beamGuides = new Map([
  ["تیرآهن-ipe-140", {
    heading: "وزن شاخه ۱۲ متری",
    title: "تیرآهن IPE ۱۴۰ | وزن و ابعاد بال تیرآهن ۱۴",
    meta: "وزن نظری تیرآهن IPE ۱۴۰ در طول ۱۲ متر ۱۵۴٫۸ کیلوگرم است. روش تبدیل قیمت شاخه به نرخ هر کیلو را ببینید.",
    question: "چطور قیمت شاخه تیرآهن ۱۴ را به نرخ کیلویی تبدیل کنیم؟",
    example: "برای IPE ۱۴۰ با جرم مرجع ۱۲٫۹ کیلوگرم بر متر، وزن نظری ۵ شاخه ۱۲ متری ۷۷۴ کیلوگرم است. بهای خالص پنج شاخه را برای مقایسه اولیه بر ۷۷۴ تقسیم کنید. اگر فروشنده با وزن واقعی تسویه می‌کند، وزن خالص همان بار را جایگزین کنید.",
  }],
  ["تیرآهن-ipe-200", {
    heading: "عرض بال و وزن هر متر",
    title: "تیرآهن IPE ۲۰۰ | ابعاد جان و بال و وزن هر متر",
    meta: "تیرآهن IPE ۲۰۰ با عرض بال مرجع ۱۰۰ میلی‌متر و وزن نظری ۲۲٫۴ کیلوگرم در متر را با سفارش خود تطبیق دهید.",
    question: "برای سفارش تیرآهن ۲۰ کدام ابعاد را کنترل کنیم؟",
    example: "در ردیف IPE ۲۰۰ ارتفاع ۲۰۰ و عرض بال ۱۰۰ میلی‌متر است. با جرم مرجع ۲۲٫۴ کیلوگرم بر متر، دو قطعه ۵٫۸ متری مجموعاً ۲۵۹٫۸۴ کیلوگرم‌اند. اگر شاخه کامل ۱۲ متری می‌خرید، مبنای نظری خرید ۲۶۸٫۸ کیلوگرم است. تکلیف باقیمانده و اجرت برش را مشخص کنید.",
  }],
  ["تیرآهن-ipb-200", {
    heading: "تشخیص سری بال‌پهن",
    title: "تیرآهن IPB ۲۰۰ | کنترل سری هاش و مبنای وزن",
    meta: "برای خرید تیرآهن بال‌پهن ۲۰۰، سری دقیق HE، ابعاد بال و وزن هر متر را از روی جدول سازنده تأیید کنید.",
    question: "چه زمانی می‌توان وزن HEB ۲۰۰ را برای سفارش IPB به کار برد؟",
    example: "ابتدا انطباق سری پیشنهادی با نقشه و جدول تولیدکننده را تأیید کنید. فقط اگر مقطع HE 200 B تأیید شده باشد، با جرم مرجع ۶۱٫۳ کیلوگرم در متر، برآورد یک شاخه ۱۲ متری ۷۳۵٫۶ کیلوگرم می‌شود. این عدد را به تمام مقاطع بال‌پهن سایز ۲۰۰ تعمیم ندهید.",
  }],
]);

const cutGuides = new Map([
  ["قوطی-پروفیل-40x40-ضخامت-2", {
    heading: "تعداد قطعه در شاخه",
    title: "قوطی مربع ۲۰×۲۰ تا ۴۰×۴۰ | محاسبه تعداد برش",
    meta: "برای خرید قوطی مربع، طول مفید و عرض برش را کنترل کنید. مثال تعداد قطعات یک‌متری از شاخه شش‌متری را ببینید.",
    question: "از شاخه شش‌متری چند قطعه یک‌متری می‌گیریم؟",
    example: "از شاخه دقیقاً ۶۰۰۰ میلی‌متری با مسیر برش ۳ میلی‌متر، شش قطعه کامل یک‌متری به دست نمی‌آید. حتی پنج برش بین قطعات ۱۵ میلی‌متر طول می‌خواهد. با فرض سالم بودن ابتدای شاخه، پنج قطعه و پنج برش، ۹۸۵ میلی‌متر باقی می‌گذارد. طول واقعی را پیش از سفارش بپرسید.",
  }],
  ["قوطی-پروفیل-50x50-ضخامت-2", {
    heading: "مقایسه خرید شاخه و قطعه",
    title: "قوطی مربع ۵۰×۵۰ تا ۱۰۰×۱۰۰ | هزینه برش هر قطعه",
    meta: "خرید قوطی مربع را با سفارش برش‌خورده مقایسه کنید. تأثیر اجرت برش و ارزش تکه برگشتی بر هزینه هر قطعه را بسنجید.",
    question: "چطور پیشنهاد فروش شاخه کامل را با قطعه آماده مقایسه کنیم؟",
    example: "اگر خرید یک شاخه و برش آن در مجموع ۲ میلیون تومان باشد و فروش تکه برگشتی ۲۰۰ هزار تومان عایدتان کند، هزینه خالص سه قطعه سالم از این شاخه، هر کدام ۶۰۰ هزار تومان است. در این مثال فرضی اگر تکه نزد فروشنده بماند، سهم هر قطعه حدود ۶۶۷ هزار تومان خواهد بود.",
  }],
  ["قوطی-پروفیل-80x40-ضخامت-3", {
    heading: "جهت مقطع و برش فارسی",
    title: "قوطی مستطیل ۴۰×۲۰ تا ۱۲۰×۶۰ | استعلام برش زاویه‌دار",
    meta: "برای برش قوطی مستطیلی، وجه مرجع، زاویه و طول نوک بلند را مشخص کنید. تفاوت دو جهت مقطع ۸۰ در ۴۰ را با مثال ببینید.",
    question: "در برش ۴۵ درجه قوطی ۸۰ در ۴۰ کدام وجه را مشخص کنیم؟",
    example: "در برش ساده ۴۵ درجه از راستای عمود بر محور، اگر شیب در عرض ۸۰ میلی‌متری باشد، اختلاف طول دو لبه در یک سر ۸۰ میلی‌متر است. با تغییر جهت به عرض ۴۰ این اختلاف ۴۰ میلی‌متر می‌شود. در طرح سفارش، نمای روبه‌رو و محل نوک بلند هر دو سر را علامت بزنید.",
  }],
]);

const finishGuides = new Map([
  ["ورق-استیل-304-نگیر", {
    heading: "انتخاب سطح 2B یا BA",
    title: "ورق استیل ۳۰۴ نگیر | مقایسه پرداخت 2B و BA",
    meta: "برای خرید ورق استیل ۳۰۴ نگیر، سطح 2B و BA را زیر نور محل نصب مقایسه کنید. هزینه پرداخت و فیلم محافظ را جدا بخواهید.",
    question: "برای قطعه خم‌کاری‌شده 2B بگیریم یا BA؟",
    example: "اگر بازتاب نور در نمای کار مهم است، نمونه هر دو سطح را پس از خم کنار هم ببینید. BA معمولاً براق‌تر است. برای ۸ برگ ۱ در ۲ متر، اگر فقط یک رو نمایان باشد، ۱۶ مترمربع سطح برای مقایسه اجرت فیلم دارید. پیش از سفارش، پرداخت موجود و سمت محافظت‌شده را استعلام کنید.",
  }],
  ["ورق-استیل-430-بگیر", {
    heading: "کنترل ظاهر پنل",
    title: "ورق استیل ۴۳۰ بگیر | استعلام ضخامت و پرداخت سطح",
    meta: "برای سفارش ورق استیل ۴۳۰ بگیر، ضخامت، گرید و پرداخت سطح را جداگانه کنترل کنید. نمونه محاسبه تعداد پنل و روش مقایسه ظاهر پس از پرس.",
    question: "آیا جذب آهنربا برای تأیید ورق ۴۳۰ کافی است؟",
    example: "جذب آهنربا به‌تنهایی گرید یا پرداخت را ثابت نمی‌کند. شناسه بسته را با مدرک ماده تطبیق دهید. اگر برای ۳۰ پنل دو نمونه در آزمون پرس مصرف می‌شود، ۳۲ قطعه تخت در برنامه برش بگذارید. نمونه فرم‌گرفته را زیر نور محل نصب از نظر تفاوت براقیت گوشه و وسط بررسی کنید.",
  }],
  ["ورق-استیل-دکوراتیو", {
    heading: "تأیید نمونه نما",
    title: "ورق استیل دکوراتیو خش‌دار و میرور | قیمت و جهت خش",
    meta: "برای خرید ورق استیل دکوراتیو، جهت خش، وضوح تصویر میرور و سمت فیلم را مشخص کنید. نمونه چیدمان پنل‌های هم‌جهت پیش از برش را ببینید.",
    question: "جهت خش چطور تعداد برش را تغییر می‌دهد؟",
    example: "روی برگ ۱۰۰۰ در ۲۰۰۰ میلی‌متر، قطعه ۴۵۰ در ۶۰۰ با ضلع بلند موازی طول برگ در دو ستون و سه ردیف جا می‌شود. اگر ضلع بلند حتماً موازی عرض برگ باشد، یک ستون چهار‌تایی دارید. این مقایسه برای چیدمان منظم است. فاصله ابزار و حاشیه را با برشکار کنترل کنید و جهت نصب را روی نقشه علامت بزنید.",
  }],
]);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const finish = coilGuides.get(slug) ?? pmiGuides.get(slug) ?? flatnessGuides.get(slug) ?? channelGuides.get(slug) ?? rebarGuides.get(slug) ?? pipeGuides.get(slug) ?? zincGuides.get(slug) ?? beamGuides.get(slug) ?? cutGuides.get(slug) ?? finishGuides.get(slug);
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول یافت نشد", robots: { index: false, follow: false } };
  const defaultTitle =
    product.name.length > 34
      ? product.name
      : `${product.name} | قیمت و مشخصات`;
  const clusterCtx = resolveProductClusterContext({
    productName: product.name,
    categorySlug: product.category.slug,
    tags: product.tags,
    standard: product.standard,
  });
  const productMedia = getProductMedia(product);
  // محصول دارای نرخ زنده: «قیمت … امروز ۷ دی ۱۴۰۵ | از X تومان»؛ تاریخ از آخرین به‌روزرسانی واقعی نرخ.
  const settings = await getSettings();
  const live = productLivePrice([product, ...product.variants], settings);
  const flashing = slug === "ورق-فلاشینگ-نما-و-دیوار";
  const fit = fitInfo.get(slug);
  const isFrame = slug === "پروفیل-درب-و-پنجره-لنگه-و-چهارچوب";
  const isGold = slug === "پروفیل-استیل-دکوراتیو-طلایی";
  const baseDescription = isFrame && product.seoDescription === "تأمین پروفیل در و پنجره آهنی شامل لنگه، سپری، کلافی ۳۰×۵۰ و ۴۰×۶۰، چهارچوب فرانسوی و مکزیکی در ضخامت ۱٫۲۵ تا ۲ میل با ارسال از تهران."
    ? "برای خرید پروفیل در و پنجره، طول برش لنگه و چهارچوب را با کد مقطع و مرجع فارسی‌بر جدا ثبت کنید."
    : isGold && product.seoDescription === "پروفیل استیل دکوراتیو طلایی، دودی و رزگلد با پوشش واقعی PVD روی پایه ۳۰۴ و ۲۰۱؛ سایز ۲۰×۲۰ تا ۴۰×۴۰ و استعلام قیمت شاخه‌ای."
    ? "برای خرید پروفیل استیل طلایی PVD، گرید پایه، جهت خش و سری رنگ را با نمونه گوشه فارسی‌بر کنترل کنید و وجه نمای قاب را در استعلام مشخص کنید."
    : fit && (!product.seoDescription ||
    product.seoDescription.endsWith("— مشاهدهٔ مشخصات فنی و درخواست استعلام قیمت از آهن آگرین.") ||
    product.seoDescription === "پروفیل و قوطی سبک ۲×۲ ضخامت ۰٫۹ میلی‌متر (وزن شاخه ۳٫۲۴ کیلوگرم) در نوع روغنی مبلی و سبک مشکی؛ استعلام قیمت شاخه‌ای از شادآباد.")
    ? fit.meta
    : finish && (!product.seoDescription ||
    (slug === "پروفیل-استیل-316-ضداسید" && product.seoDescription === "پروفیل و قوطی استیل ۳۱۶ نگیر مقاوم به کلر، رطوبت دریایی و اسید؛ چگالی ۷٫۹۸، وزن شاخه ۶ متری ۴۰×۴۰ و استعلام قیمت روز از تهران.") || product.seoDescription.endsWith("— مشاهدهٔ مشخصات فنی و درخواست استعلام قیمت از آهن آگرین."))
    ? finish.meta
    : flashing && (!product.seoDescription || product.seoDescription === "ورق فلاشینگ نما و دیوار — مشاهدهٔ مشخصات فنی و درخواست استعلام قیمت از آهن آگرین.")
    ? "برای استعلام فلاشینگ نما و دیوار، عرض گسترده، تعداد خم، طول قطعه و سمت رنگ را مشخص کنید. نمونه محاسبه متراژ ورق برای سفارش فلاشینگ."
    : reviewProductSnippet(slug, product.name, product.seoDescription, truncate(product.description, 160));
  return buildMetadata({
    title: productDatedTitle(isFrame ? "پروفیل در و پنجره، لنگه و چهارچوب" : fit?.title ?? product.name, live, isGold && product.seoTitle === "پروفیل استیل دکوراتیو طلایی PVD و خش‌دار" ? "پروفیل استیل طلایی PVD | کنترل رنگ و جهت خش قاب" : finish && (!product.seoTitle || product.seoTitle.endsWith("| مشخصات و استعلام قیمت")) ? finish.title : flashing && (!product.seoTitle || product.seoTitle === "ورق فلاشینگ نما و دیوار | مشخصات و استعلام قیمت") ? "فلاشینگ نما و دیوار | قیمت بر اساس عرض گسترده و خم" : (product.seoTitle ?? defaultTitle)),
    description: productDatedDescription(live, baseDescription),
    path: `/products/${product.slug}`,
    image: productMedia.src,
    imageAlt: productMedia.alt,
    keywords: clusterCtx.keywords,
  });
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const slug = paramToSlug((await params).slug);
  const finish = coilGuides.get(slug) ?? pmiGuides.get(slug) ?? flatnessGuides.get(slug) ?? channelGuides.get(slug) ?? rebarGuides.get(slug) ?? pipeGuides.get(slug) ?? zincGuides.get(slug) ?? beamGuides.get(slug) ?? cutGuides.get(slug) ?? finishGuides.get(slug);
  const query = await searchParams;
  const [product, categories, settings, allLandings] = await Promise.all([
    getProductBySlug(slug),
    getCategories(),
    getSettings(),
    getLandingPages(),
  ]);
  if (!product) {
    // نامک قدیمی با پسوند ترتیبی (`-1`/`-2`/`-3`) → تغییر مسیر دائم به نامک پایه
    const baseSlug = legacySlugBase(slug);
    if (baseSlug) {
      const canonicalProduct = await getProductBySlug(baseSlug);
      // مسیر فارسی باید درصد-کدگذاری شود؛ هدر Location کاراکتر غیر ASCII را نمی‌پذیرد.
      if (canonicalProduct) permanentRedirect(encodePath(`/products/${canonicalProduct.slug}`));
    }
    notFound();
  }

  const clusterCtx = resolveProductClusterContext({
    productName: product.name,
    categorySlug: product.category.slug,
    tags: product.tags,
    standard: product.standard,
  });
  const landingBySlug = new Map(allLandings.map((lp) => [lp.slug, lp]));
  const clusterGuides = clusterCtx.recommendedLandingSlugs
    .map((s) => landingBySlug.get(s))
    .filter((lp): lp is NonNullable<typeof lp> => Boolean(lp))
    .slice(0, 4);

  const price = displayPrice(product, settings);
  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "محصولات", href: "/products" },
    { name: product.category.name, href: `/products/category/${product.category.slug}` },
    { name: product.name, href: `/products/${product.slug}` },
  ];

  const specRows = product.specificationFields
    .map((field) => ({ ...field, value: product.specs[field.key] }))
    .filter((field) => field.value !== undefined && field.value !== null && field.value !== "");

  const coreDimensions = [
    { label: "ضخامت", value: formatDimension(product.thicknessMm) },
    { label: "طول", value: formatDimension(product.lengthMm) },
    { label: "عرض", value: formatDimension(product.widthMm) },
    { label: "ابعاد", value: product.dimensions },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));

  const serializableVariants: SerializableVariant[] = product.variants.map((variant) => {
    const vPrice = displayPrice(variant, settings);
    const vDims = [
      { label: "ضخامت", value: formatDimension(variant.thicknessMm) },
      { label: "طول", value: formatDimension(variant.lengthMm) },
      { label: "عرض", value: formatDimension(variant.widthMm) },
      { label: "ابعاد", value: variant.dimensions },
    ].filter((item): item is { label: string; value: string } => Boolean(item.value));
    return {
      ...variant,
      computedPrice: {
        kind: vPrice.kind,
        text: vPrice.text,
        detail: vPrice.detail,
        updatedAtText: vPrice.updatedAt ? formatJalali(vPrice.updatedAt, true) : null,
      },
      formattedDimensions: vDims,
    };
  });

  const initialVariant =
    (query.variant
      ? serializableVariants.find((v) => v.sku === query.variant || v.id === query.variant)
      : null) ??
    serializableVariants.find((v) => v.isDefault) ??
    serializableVariants[0] ??
    null;

  const priceHistories = settings.pricesEnabled
    ? await getProductPriceHistories(product.id, [
        ...(initialVariant ? [initialVariant.id] : []),
        ...serializableVariants.filter((variant) => variant.id !== initialVariant?.id).map((variant) => variant.id),
      ])
    : [];

  const fallbackMedia = getProductMedia(product);
  const filteredImages = product.images.filter((img) => img.url && !isLegacySharedImage(img.url));
  const resolvedProductImages = filteredImages.length
    ? filteredImages
    : fallbackMedia.src
      ? [{ url: fallbackMedia.src, alt: fallbackMedia.alt }]
      : [];
  const configuratorProduct: ProductConfiguratorBase = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    standard: product.standard,
    dimensions: product.dimensions,
    unitWeightKg: product.unitWeightKg,
    unitOfSale: product.unitOfSale,
    availability: product.availability,
    categoryName: product.category.name,
    categoryIconKey: product.category.iconKey,
    image: resolvedProductImages[0] ?? null,
    images: resolvedProductImages,
    priceAmount: product.priceAmount,
    priceUnit: product.priceUnit,
    priceSource: product.priceSource ?? null,
    computedPrice: {
      kind: price.kind,
      text: price.text,
      detail: price.detail,
      updatedAtText: price.updatedAt ? formatJalali(price.updatedAt, true) : null,
    },
    formattedDimensions: coreDimensions,
    specRows: specRows.map((row) => ({
      key: row.key,
      label: row.label,
      value: String(row.value),
      unit: row.unit,
    })),
  };

  const validVariantOffers = product.variants
    .filter((v) => displayPrice(v, settings).kind === "price" && v.priceAmount && Number(v.priceAmount) > 0)
    .map((v) => ({
      sku: v.sku,
      priceAmount: Number(v.priceAmount),
      priceExpiresAt: v.priceExpiresAt,
      availability: v.availability,
      url: `/products/${product.slug}?variant=${encodeURIComponent(v.sku)}`,
    }));

  const primaryProductImage = resolvedProductImages[0] ?? null;
  const schemaPriceSource = initialVariant ?? product;
  const schemaProduct = productJsonLd({
    name: product.name,
    slug: product.slug,
    description: product.description,
    brand: initialVariant?.manufacturer ?? product.brand,
    standard: initialVariant?.standard ?? product.standard,
    sku: initialVariant?.sku ?? product.id,
    images: resolvedProductImages,
    priceMode: schemaPriceSource.priceMode,
    priceAmount: schemaPriceSource.priceAmount ? Number(schemaPriceSource.priceAmount) : null,
    pricePublished: schemaPriceSource.pricePublished,
    priceUpdatedAt: schemaPriceSource.priceUpdatedAt,
    priceExpiresAt: schemaPriceSource.priceExpiresAt,
    currency: settings.currency,
    availability: initialVariant?.availability ?? product.availability,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    variantOffers: validVariantOffers,
    updatedAt: product.updatedAt,
    specs: [
      { name: "گروه کالایی", value: product.category.name },
      ...(initialVariant?.manufacturer ?? product.manufacturer ?? product.brand
        ? [{ name: "کارخانه / برند", value: String(initialVariant?.manufacturer ?? product.manufacturer ?? product.brand) }]
        : []),
      ...(product.dimensions ? [{ name: "ابعاد", value: product.dimensions }] : []),
      ...(product.thicknessMm ? [{ name: "ضخامت", value: formatDimension(product.thicknessMm) ?? "" }] : []),
      ...(product.widthMm ? [{ name: "عرض", value: formatDimension(product.widthMm) ?? "" }] : []),
      ...(product.lengthMm ? [{ name: "طول", value: formatDimension(product.lengthMm) ?? "" }] : []),
      ...(product.unitWeightKg ? [{ name: "وزن نظری واحد", value: `${product.unitWeightKg} kg` }] : []),
      { name: "واحد فروش", value: product.unitOfSale },
      ...(product.variants.length > 0 ? [{ name: "تعداد تنوع فعال", value: String(product.variants.length) }] : []),
      ...specRows.map((row) => ({
        name: row.label,
        value: row.unit ? `${String(row.value)} ${row.unit}` : String(row.value),
      })),
    ],
  });

  const activePrice = initialVariant ? displayPrice(initialVariant, settings) : price;
  const productFaqs = buildProductFaqs({
    product,
    activeVariant: initialVariant,
    price: activePrice,
    settings,
  });

  const initialSpecsText = initialVariant
    ? [
        initialVariant.displayTitle,
        initialVariant.dimensions,
        initialVariant.standard ? `استاندارد ${initialVariant.standard}` : null,
      ]
        .filter(Boolean)
        .join(" — ")
    : [product.dimensions, product.standard ? `استاندارد ${product.standard}` : null].filter(Boolean).join(" — ");

  const initialSpecsSnapshotJson = initialVariant
    ? JSON.stringify({
        sku: initialVariant.sku,
        displayTitle: initialVariant.displayTitle,
        dimensions: initialVariant.dimensions,
        standard: initialVariant.standard,
        manufacturer: initialVariant.manufacturer,
        specs: initialVariant.specs,
      })
    : undefined;

  return (
    <>
      <PageHero
        eyebrow={product.category.name}
        title={fitInfo.has(slug) ? product.name + "؛ " + fitInfo.get(slug)?.heading : finish ? product.name + "؛ " + finish.heading : slug === "ورق-فلاشینگ-نما-و-دیوار" ? product.name + "؛ عرض گسترده و تعداد خم" : product.name}
        description={truncate(product.description, 180)}
        breadcrumbs={breadcrumbs}
      />

      <div className="container-page grid grid-cols-1 gap-10 py-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <section aria-label="خلاصهٔ مشخصات فنی کلیدی" className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            <div className="rounded-xl border border-steel-200 bg-white px-3.5 py-2.5">
              <p className="text-2xs text-steel-500">استاندارد / گرید</p>
              <p className="mt-0.5 text-xs font-semibold text-ink-950">{initialVariant?.standard ?? product.standard ?? "مطابق جدول فنی"}</p>
            </div>
            <div className="rounded-xl border border-steel-200 bg-white px-3.5 py-2.5">
              <p className="text-2xs text-steel-500">ابعاد / ضخامت</p>
              <p className="mt-0.5 text-xs font-semibold text-ink-950 tabular-nums">
                {initialVariant?.dimensions ?? product.dimensions ?? formatDimension(product.thicknessMm) ?? "تنوع سایزی"}
              </p>
            </div>
            <div className="rounded-xl border border-steel-200 bg-white px-3.5 py-2.5">
              <p className="text-2xs text-steel-500">واحد فروش</p>
              <p className="mt-0.5 text-xs font-semibold text-ink-950">{initialVariant?.unitOfSale ?? product.unitOfSale}</p>
            </div>
            <div className="rounded-xl border border-steel-200 bg-white px-3.5 py-2.5">
              <p className="text-2xs text-steel-500">وزن نظری واحد</p>
              <p className="mt-0.5 text-xs font-semibold text-ink-950 tabular-nums">
                {initialVariant?.unitWeightKg ?? product.unitWeightKg
                  ? `${initialVariant?.unitWeightKg ?? product.unitWeightKg} کیلوگرم`
                  : "در جدول محاسبه‌گر"}
              </p>
            </div>
          </section>

          <ProductVariantSelector
            product={configuratorProduct}
            variants={serializableVariants}
            priceHistories={priceHistories}
            initialVariantId={initialVariant?.id}
            currency={settings.currency}
            whatsappSettings={{
              brandName: settings.brandName,
              whatsapp: settings.whatsapp,
              mobile: settings.mobile,
              phone: settings.phone,
              whatsappMessageTemplate: settings.whatsappMessageTemplate,
            }}
          />

          {priceHistories.length === 0 ? (
            <div className="mt-6 rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs leading-6 text-steel-600">
              {settings.pricesEnabled
                ? "نمودار روند تغییرات قیمت این محصول فعال است و به‌محض ثبت حداقل ۲ روز متوالی نرخ منتشرشده، به‌صورت خودکار در همین بخش نمایش داده می‌شود."
                : "نمودار تاریخچهٔ قیمت پس از فعال‌سازی نمایش قیمت‌های روز و ثبت حداقل ۲ روز متوالی نرخ منتشرشده در همین بخش نمایش داده می‌شود."}
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-steel-200 bg-steel-50/70 px-4 py-3 text-xs">
            <p className="text-steel-600 tabular-nums">
              تاریخ آخرین به‌روزرسانی اطلاعات این محصول:{" "}
              <strong className="text-ink-950">
                {product.updatedAt ? formatJalali(product.updatedAt, true) : "—"}
              </strong>
            </p>
            <Link
              href={`/products/${encodeURIComponent(product.slug)}/specifications`}
              className="font-semibold text-[#C2410C] underline underline-offset-4 hover:text-ember-700"
            >
              صفحهٔ مشخصات فنی کامل {product.name} ←
            </Link>
          </div>

          {slug === "ورق-فلاشینگ-نما-و-دیوار" && (
            <section className="mt-8 space-y-3 leading-8">
              <h2 className="text-lg font-bold">برای ۲۴ متر فلاشینگ چه مقدار ورق لازم است؟</h2>
              <p>در یک سفارش فرضی با عرض گسترده تأییدشده ۴۰ سانتی‌متر و ۱۲ قطعه دو متری، سطح خالص ورق ۹٫۶ مترمربع است. اگر هر قطعه دو خم سرتاسری داشته باشد، برای مقایسه اجرت، ۲۴ خط خم دو متری اعلام کنید. برای پوشاندن ۲۴ متر واقعی، طول هم‌پوشانی و قطعات گوشه را هم از نقشه بگیرید.</p>
              <Link className="underline" href="/blog/محاسبه-طول-گسترده-ورق">روش محاسبه عرض نوار از روی ابعاد بیرونی فلاشینگ</Link>
            </section>
          )}
          {finish && (
            <section className="mt-8 space-y-3 leading-8">
              <h2 className="text-lg font-bold">{finish.question}</h2>
              <p>{finish.example}</p>
              {coilGuides.has(slug) ? (
                <Link className="underline" href="/blog/محاسبه-طول-رول-ورق">محاسبه طول رول ورق از روی وزن و قطر کلاف</Link>
              ) : pmiGuides.has(slug) ? (
                <Link className="underline" href="/blog/تشخیص-گرید-پروفیل-استیل">روش تشخیص گرید پروفیل استیل هنگام تحویل</Link>
              ) : flatnessGuides.has(slug) ? (
                <Link className="underline" href="/blog/کنترل-تختی-و-موج-ورق">روش کنترل تختی و موج ورق پیش و پس از برش</Link>
              ) : channelGuides.has(slug) ? (
                <Link className="underline" href="/blog/تفاوت-ناودانی-upn-و-upe">مقایسه ابعاد و وزن ناودانی UPN و UPE</Link>
              ) : rebarGuides.has(slug) ? (
                <Link className="underline" href="/blog/پلاک-بندیل-و-گواهی-میلگرد">روش تطبیق پلاک بندیل میلگرد با گواهی کارخانه</Link>
              ) : pipeGuides.has(slug) ? (
                <Link className="underline" href="/blog/راهنمای-رده-و-قطر-لوله">جدول قطر و محاسبه وزن لوله بر اساس رده</Link>
              ) : zincGuides.has(slug) ? (
                <Link className="underline" href="/blog/پوشش-روی-ورق-گالوانیزه">راهنمای خواندن کد Z275 و کنترل پوشش روی</Link>
              ) : beamGuides.has(slug) ? (
                <Link className="underline" href="/blog/خواندن-جدول-اشتال-تیرآهن">روش خواندن جدول اشتال و مقایسه وزن تیرآهن IPE و هاش</Link>
              ) : cutGuides.has(slug) ? (
                <Link className="underline" href="/blog/لیست-برش-پروفیل">لیست برش پروفیل و محاسبه تعداد شاخه مورد نیاز</Link>
              ) : (
                <Link className="underline" href="/blog/راهنمای-پرداخت-سطح-استیل">مقایسه سطح 2B، BA، خش‌دار و میرور با نمونه واقعی</Link>
              )}
            </section>
          )}
          <section className="mt-8" aria-labelledby="description">
            <h2 id="description" className="text-lg">
              توضیحات محصول
            </h2>
            <div className="mt-3">
              <Prose content={product.description} />
            </div>
            {product.application ? (
              <>
                <h3 className="mt-6 text-base">کاربردها</h3>
                <div className="mt-2">
                  <Prose content={product.application} />
                </div>
              </>
            ) : null}
          </section>

          <EditorialGuide guide={getProductEditorial(slug, product.category.slug)} headingId="page-editorial-guide" />

          {product.related.length ? (
            <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="related">
              <h2 id="related" className="text-lg">
                محصولات مرتبط
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {product.related.slice(0, 4).map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </section>
          ) : null}

          <FaqSection
            items={productFaqs}
            headingId="product-faq-heading"
            title={`پرسش‌های متداول دربارهٔ ${product.name}`}
          />
        </div>

        <aside className="min-w-0 lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-md border border-white/10 border-t-2 border-t-[#F26B1D] bg-[#15181C] p-5 text-white">
              <p className="text-sm font-semibold">نیاز به مشاورهٔ فنی دارید؟</p>
              <p className="mt-2 text-xs leading-6 text-steel-300">
                انتخاب ضخامت، استاندارد و طول شاخه را با واحد فروش بررسی کنید تا سفارش متناسب با پروژه ثبت شود.
              </p>
              <div className="mt-4 grid gap-2">
                <ButtonLink href={`/products/${encodeURIComponent(product.slug)}/specifications`} variant="dark" size="sm">
                  جدول مشخصات فنی کامل
                </ButtonLink>
                <ButtonLink href={PUBLIC_ROUTES.prices} variant="dark" size="sm">
                  تابلوی قیمت روز
                </ButtonLink>
                <ButtonLink href={clusterCtx.calculatorHref} variant="dark" size="sm">
                  محاسبه‌گر وزن
                </ButtonLink>
                <ButtonLink href={PUBLIC_ROUTES.contact} variant="dark" size="sm">
                  اطلاعات تماس
                </ButtonLink>
              </div>
            </div>

            {clusterGuides.length ? (
              <div className="surface p-4">
                <p className="text-2xs font-semibold text-steel-500">
                  {clusterCtx.clusterDef ? `راهنماهای ${clusterCtx.clusterDef.name}` : "راهنماهای مرتبط"}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {clusterGuides.map((lp) => (
                    <li key={lp.slug}>
                      <Link href={`/${lp.slug}`} className="text-xs text-steel-600 hover:text-ember-700">
                        {lp.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="surface p-4">
              <p className="text-2xs font-semibold text-steel-500">همین گروه</p>
              <ul className="mt-2 space-y-1.5">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/products/category/${category.slug}`}
                      className={`text-xs hover:text-ember-700 ${
                        category.slug === product.category.slug ? "font-medium text-ember-700" : "text-steel-600"
                      }`}
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {product.tags.length ? (
              <div className="surface p-4">
                <p className="text-2xs font-semibold text-steel-500">برچسب‌ها</p>
                <p className="mt-2 text-xs leading-6 text-steel-600">{product.tags.join(" · ")}</p>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      <section className="border-t border-steel-200 bg-steel-50/50 py-12 pb-24 lg:pb-12">
        <div className="container-page max-w-3xl">
          <InquiryForm
            type="QUOTE"
            categories={categories.map((item) => ({ id: item.id, name: item.name }))}
            defaultCategoryId={product.category.id}
            defaultProductId={product.id}
            defaultProductName={product.name}
            defaultVariantId={initialVariant?.id}
            defaultVariantTitle={initialVariant?.displayTitle}
            defaultSpecsText={initialSpecsText}
            defaultSpecsSnapshotJson={initialSpecsSnapshotJson}
            defaultUnit={initialVariant?.unitOfSale ?? product.unitOfSale}
            sourcePath={`/products/${product.slug}`}
            title={`استعلام ${product.name}`}
            description="مقدار، طول و مقصد تحویل را مشخص کنید. قیمت نهایی پس از بررسی توسط واحد فروش اعلام می‌شود."
          />
        </div>
      </section>

      {schemaProduct ? (
        <JsonLd data={schemaProduct} id="product-schema" />
      ) : (
        <JsonLd
          data={webPageJsonLd({
            type: "ItemPage",
            name: product.name,
            description: reviewProductSnippet(slug, product.name, product.seoDescription, truncate(product.description, 160)),
            path: `/products/${product.slug}`,
            image: primaryProductImage?.url ?? null,
            imageAlt: primaryProductImage?.alt ?? fallbackMedia.alt,
          })}
          id="product-item-page-schema"
        />
      )}
      {productFaqs.length ? <JsonLd data={faqJsonLd(productFaqs)} id="product-faq-schema" /> : null}
    </>
  );
}
