import Link from "next/link";
import { ArrowLeft, Building2, Calculator, Scale } from "lucide-react";
import { PUBLIC_ROUTES } from "@/lib/constants";

export type MatrixDomain =
  | "black-sheet"
  | "oiled-pickled-checker"
  | "galvanized-color-roofing"
  | "stainless-sheet"
  | "profile-box"
  | "profile-light-furniture"
  | "profile-window-galv-z"
  | "profile-stainless"
  | "structural-sections"
  | "weight-tables";

type SpecMatrixRow = {
  spec: string;
  dimensions: string;
  weightLabel: string;
  mills: string;
  usage: string;
};

type MatrixConfig = {
  id: string;
  heading: string;
  subtitle: string;
  colHeaders: [string, string, string, string, string];
  rows: SpecMatrixRow[];
  quoteHref: string;
  quoteLabel: string;
  calcHref: string;
  calcLabel: string;
  millsSummary: {
    title: string;
    factoryBasis: string;
    warehouseBasis: string;
    vatNote: string;
  };
};

const MATRIX_BY_DOMAIN: Record<MatrixDomain, MatrixConfig> = {
  "black-sheet": {
    id: "sheet-spec-matrix",
    heading: "جدول مرجع ضخامت، ابعاد و وزن نظری ورق سیاه (رول و شیت فابریک)",
    subtitle:
      "مقایسه اوزان استاندارد ورق گرم‌نورد بر اساس چگالی ۷٫۸۵ گرم بر سانتی‌متر مکعب؛ مبنای تسویه نهایی وزن باسکول است.",
    colHeaders: ["ضخامت اسمی", "ابعاد رایج (mm)", "وزن نظری هر برگ", "کارخانه‌های متداول بازار", "کاربرد اصلی"],
    rows: [
      {
        spec: "ورق سیاه ۱٫۵ و ۲ میل",
        dimensions: "۱۲۵۰ × ۲۵۰۰ (و رول ۱۰۰۰/۱۲۵۰)",
        weightLabel: "۳۶٫۸ تا ۴۹٫۰۶ کیلوگرم",
        mills: "فولاد مبارکه، سبا، گیلان",
        usage: "تولید پروفیل، کانال، پوشش و خم‌کاری",
      },
      {
        spec: "ورق سیاه ۲٫۵ و ۳ میل",
        dimensions: "۱۲۵۰ × ۲۵۰۰ و رول فابریک",
        weightLabel: "۶۱٫۳ تا ۷۳٫۵۹ کیلوگرم",
        mills: "فولاد مبارکه، سبا، گیلان",
        usage: "شاسی سبک، کف کارگاه، قطعات پرسی",
      },
      {
        spec: "ورق سیاه ۴ و ۵ میل",
        dimensions: "۱۵۰۰ × ۶۰۰۰ (و ۱۲۵۰×۲۵۰۰)",
        weightLabel: "۲۸۲٫۶ تا ۳۵۳٫۲۵ کیلوگرم",
        mills: "فولاد مبارکه، کاویان، اکسین",
        usage: "مخازن، پلیت پایه فرعی، بدنه ماشین‌آلات",
      },
      {
        spec: "ورق سیاه ۶ و ۸ میل",
        dimensions: "۱۵۰۰ × ۶۰۰۰ میلی‌متر",
        weightLabel: "۴۲۳٫۹ تا ۵۶۵٫۲ کیلوگرم",
        mills: "مبارکه، اکسین خوزستان، کاویان",
        usage: "سازه فلزی، بیس‌پلیت، سکوهای صنعتی",
      },
      {
        spec: "ورق سیاه ۱۰ تا ۱۵ میل",
        dimensions: "۱۵۰۰ × ۶۰۰۰ و ۲۰۰۰ × ۶۰۰۰",
        weightLabel: "۷۰۶٫۵ تا ۱۰۵۹٫۷ کیلوگرم",
        mills: "اکسین خوزستان، کاویان اهواز",
        usage: "تیرورق، پل، صفحه ستون سنگین ST37/ST52",
      },
      {
        spec: "ورق سیاه ۲۰ میل و ضخیم‌تر",
        dimensions: "۱۵۰۰ × ۶۰۰۰ و ۲۰۰۰ × ۶۰۰۰",
        weightLabel: "۱۴۱۳ کیلوگرم به بالا",
        mills: "اکسین، کاویان (برش CNC / پلاسما)",
        usage: "سازه سنگین، سدسازی و مخازن تحت فشار",
      },
    ],
    quoteHref: "/quote?category=ورق-سیاه",
    quoteLabel: "استعلام قیمت و موجودی ورق سیاه",
    calcHref: `${PUBLIC_ROUTES.sheetCalculator}?tab=weight`,
    calcLabel: "محاسبه وزن ورق با ابعاد دلخواه",
    millsSummary: {
      title: "مقایسه مبدا بارگیری ورق سیاه (کارخانه اصفهان / اهواز در برابر انبار تهران)",
      factoryBasis:
        "در تناژ کامل تریلی (۲۲ تا ۲۴ تن)، امکان بررسی بارگیری مستقیم از مسیر کارخانه‌های اصفهان یا اهواز متناسب با مقصد پروژه وجود دارد.",
      warehouseBasis:
        "برای سفارش‌های برگی، شیت برشی با ابعاد سفارشی یا بارهای چندقلمی همراه با پروفیل و تیرآهن، بارگیری از انبار بازار آهن شادآباد تهران سریع‌تر است.",
      vatNote:
        "تمامی پیش‌فاکتورها می‌توانند با تفکیک دقیق نرخ پایه هر کیلوگرم و محاسبه شفاف ۱۰٪ مالیات بر ارزش افزوده رسمی صادر شوند.",
    },
  },
  "oiled-pickled-checker": {
    id: "cold-pickled-matrix",
    heading: "جدول مقایسه فنی ورق روغنی، اسیدشویی و آجدار",
    subtitle:
      "تفکیک ضخامت‌های پرمصرف، گریدهای شکل‌پذیری و وزن تقریبی هر شیت برای انتخاب دقیق‌تر پیش از استعلام.",
    colHeaders: ["نوع و ضخامت", "ابعاد متداول (mm)", "وزن نظری مرجع", "کارخانه و گرید رایج", "مزیت و کاربرد"],
    rows: [
      {
        spec: "ورق روغنی ۰٫۵ تا ۰٫۸ میل",
        dimensions: "۱۰۰۰×۲۰۰۰ و ۱۲۵۰×۲۵۰۰",
        weightLabel: "۷٫۸۵ تا ۱۹٫۶ کیلوگرم",
        mills: "مبارکه، هفت الماس، غرب (ST12–ST14)",
        usage: "لوازم خانگی، قفسه سبک و پرس‌کاری",
      },
      {
        spec: "ورق روغنی ۱ و ۱٫۲۵ میل",
        dimensions: "۱۰۰۰×۲۰۰۰ و ۱۲۵۰×۲۵۰۰",
        weightLabel: "۱۵٫۷ تا ۳۰٫۷ کیلوگرم",
        mills: "فولاد مبارکه، هفت الماس (ST12/ST14)",
        usage: "تابلو برق، پروفیل مبلی و قطعات خودرو",
      },
      {
        spec: "ورق روغنی ۱٫۵ تا ۲ میل",
        dimensions: "۱۲۵۰ × ۲۵۰۰ (و ۱۰۰۰×۲۰۰۰)",
        weightLabel: "۳۱٫۴ تا ۴۹٫۰۶ کیلوگرم",
        mills: "فولاد مبارکه، هفت الماس",
        usage: "بدنه تجهیزات، فلاشینگ رنگ‌شده، کابین",
      },
      {
        spec: "ورق اسیدشویی ۱٫۵ تا ۴ میل",
        dimensions: "رول و شیت ۱۰۰۰ / ۱۲۵۰",
        weightLabel: "حدود ۳۶٫۸ تا ۷۳٫۶ کیلوگرم (در ۲ میل تا ۳ میل)",
        mills: "فولاد مبارکه (STW22 / DD11)",
        usage: "برش لیزر تمیز، رینگ، مخزن و لوله دقیق",
      },
      {
        spec: "ورق آجدار ۲ تا ۴ میل",
        dimensions: "۱۰۰۰×۲۰۰۰ و ۱۲۵۰×۲۵۰۰",
        weightLabel: "ورق پایه + ~۱٫۵ تا ۲ kg/m²",
        mills: "فولاد مبارکه، گیلان (طرح بادامی)",
        usage: "کف وانت، پله اضطراری، رمپ و کف سوله",
      },
      {
        spec: "ورق آجدار ۵ و ۶ میل فابریک",
        dimensions: "۱۵۰۰ × ۶۰۰۰ میلی‌متر",
        weightLabel: "ورق پایه + وزن برجستگی آج",
        mills: "مبارکه / کاویان و پرسی کارگاهی",
        usage: "عرشه صنعتی، پل عابر و کف کامیون",
      },
    ],
    quoteHref: "/quote?category=ورق-روغنی",
    quoteLabel: "استعلام قیمت ورق روغنی، اسیدشویی یا آجدار",
    calcHref: `${PUBLIC_ROUTES.sheetCalculator}?tab=weight`,
    calcLabel: "محاسبه وزن و قیمت برگ",
    millsSummary: {
      title: "نکات شفافیت کیفیت و ارزش افزوده در ورق سردنورد و آجدار",
      factoryBasis:
        "انتخاب گرید ST12 (معمولی) در برابر ST13 و ST14 (کشش عمیق) مستقیماً بر قیمت کیلویی و جلوگیری از ترک‌خوردگی حین پرس اثر می‌گذارد.",
      warehouseBasis:
        "در ورق‌های اسیدشویی و روغنی، رول‌بری و برش دقیق از انبار شادآباد تهران با بسته‌بندی خشک جهت جلوگیری از زنگ‌زدگی سطح انجام می‌شود.",
      vatNote:
        "پیش‌فاکتور رسمی با ۱۰٪ ارزش افزوده یا شرایط فروش متناسب با درخواست خریدار پیش از تسویه شفاف اعلام می‌گردد.",
    },
  },
  "galvanized-color-roofing": {
    id: "galvanized-roofing-matrix",
    heading: "جدول مرجع ورق گالوانیزه، رنگی، شیروانی ۶ متری و فلاشینگ",
    subtitle:
      "وزن نظری با در نظر گرفتن پایه فولادی ۷٫۸۵ و پوشش روی/رنگ کوره‌ای؛ برای متراژ و ابعاد خاص از ابزار آنلاین استفاده کنید.",
    colHeaders: ["نوع و ضخامت", "عرض خام / مفید", "وزن مرجع (۶ متری یا m²)", "کارخانه مرجع", "کاربرد ساختمانی"],
    rows: [
      {
        spec: "گالوانیزه ۰٫۵ و ۰٫۶ میل",
        dimensions: "عرض ۱۰۰۰ و ۱۲۵۰ (طول ۶ متر)",
        weightLabel: "۲۴٫۳ تا ۳۶٫۰ کیلوگرم (۶ متری)",
        mills: "مبارکه، کاشان، شهرکرد، هفت الماس",
        usage: "ورق سقفی شیروانی، کانال هوا و دامپا",
      },
      {
        spec: "گالوانیزه ۰٫۸ و ۱ میل",
        dimensions: "عرض ۱۰۰۰ و ۱۲۵۰ (شیت/۶ متری)",
        weightLabel: "۷٫۹۵ تا ۸٫۱ kg/m² (یا ~۵۹٫۸ kg ۶ متری)",
        mills: "کاشان، هفت الماس، تاراز شهرکرد",
        usage: "کانال صنعتی، فلاشینگ جان‌پناه، سینی کابل",
      },
      {
        spec: "ورق رنگی ۰٫۴۵ و ۰٫۵ میل",
        dimensions: "عرض ۱۰۰۰ و ۱۲۵۰ (کد RAL)",
        weightLabel: "حدود ۳٫۷ تا ۴٫۱ kg/m²",
        mills: "هفت الماس قزوین، فولاد مبارکه",
        usage: "ساندویچ‌پنل، فلاشینگ رنگی و بدنه کانکس",
      },
      {
        spec: "شیروانی ۶ متری (کرکره/ذوزنقه/شادولاین)",
        dimensions: "خام ۱۲۵۰ ← مفید ~۱۰۰۰ mm",
        weightLabel: "حدود ۲۴٫۵ تا ۳۱ کیلوگرم (۶ متری ۰٫۵ میل)",
        mills: "هفت الماس، مبارکه (رول‌فرمینگ تهران)",
        usage: "سقف سوله، ویلا، انبار و حصار کارگاهی",
      },
      {
        spec: "ورق فلاشینگ دیوار و نما (۰٫۶ تا ۱٫۲۵)",
        dimensions: "عرض بازشده سفارشی (طول ۲–۳ متر)",
        weightLabel: "بر اساس گسترده خم + اجرت CNC",
        mills: "گالوانیزه، رنگی یا روغنی رنگ‌شده",
        usage: "آبرو، تاج جان‌پناه، لبه پنجره و درز انقطاع",
      },
    ],
    quoteHref: "/quote?category=ورق-گالوانیزه",
    quoteLabel: "استعلام ورق گالوانیزه، رنگی، شیروانی یا فلاشینگ",
    calcHref: `${PUBLIC_ROUTES.sheetCalculator}?tab=roofing`,
    calcLabel: "محاسبه‌گر سقف ۶ متری و فلاشینگ",
    millsSummary: {
      title: "تفاوت قیمت متری و کیلویی و مقایسه برندهای گالوانیزه و رنگی",
      factoryBasis:
        "فروش رول کارخانه (هفت الماس، مبارکه، تاراز شهرکرد، کاشان) به‌صورت کیلویی انجام می‌شود و گرماژ روی (Z100 تا Z275) نرخ را تغییر می‌دهد.",
      warehouseBasis:
        "در ورق شیروانی ۶ متری و فلاشینگ خم‌شده، تبدیل عرض خام ۱۲۵۰ به عرض مفید پوششی ۱۰۰۰ میلی‌متر و اجرت فرمینگ/خم در استعلام لحاظ می‌شود.",
      vatNote:
        "فاکتور رسمی با احتساب ۱۰٪ مالیات بر ارزش افزوده و ارسال ترکیبی سقف شیروانی + فلاشینگ + پرلین Z از تهران به سراسر کشور.",
    },
  },
  "stainless-sheet": {
    id: "stainless-sheet-matrix",
    heading: "ماتریس مقایسه علمی و وزنی ورق استیل ۳۰۴، ۳۱۶ نگیر و ۴۳۰ بگیر",
    subtitle:
      "چگالی آلیاژ در گرید ۳۰۴ (۷٫۹۳)، ۳۱۶ (۷٫۹۸) و ۴۳۰ (۷٫۷۵) متفاوت است؛ امکان استعلام تک‌برگ (خرده‌فروشی) و پروژه‌ای.",
    colHeaders: ["گرید آلیاژ استیل", "ابعاد استاندارد (mm)", "وزن هر برگ ۱ میل", "پرداخت سطح و رفتار مغناطیسی", "انتخاب محیطی"],
    rows: [
      {
        spec: "ورق استیل ۳۰۴ نگیر",
        dimensions: "۱۰۰۰×۲۰۰۰ و ۱۲۵۰×۲۵۰۰",
        weightLabel: "۱۵٫۸۶ تا ۲۴٫۷۸ کیلوگرم",
        mills: "مات 2B، خش‌دار، میرور 8K (غیرمغناطیسی)",
        usage: "صنایع غذایی، آشپزخانه، مخازن و رطوبت",
      },
      {
        spec: "ورق استیل ۳۱۶ نگیر",
        dimensions: "۱۰۰۰×۲۰۰۰ و ۱۲۵۰×۲۵۰۰",
        weightLabel: "۱۵٫۹۶ تا ۲۴٫۹۴ کیلوگرم",
        mills: "مات 2B صنعتی / مولیبدن‌دار (ضداسید)",
        usage: "محیط ساحلی، کلر استخر، دارویی و شیمیایی",
      },
      {
        spec: "ورق استیل ۴۳۰ بگیر",
        dimensions: "۱۰۰۰×۲۰۰۰ و ۱۲۲۰×۲۴۴۰",
        weightLabel: "۱۵٫۵۰ تا ۲۳٫۰۷ کیلوگرم",
        mills: "براق BA، خش‌دار (جذب آهنربا / اقتصادی)",
        usage: "لوازم خانگی، دکور داخلی خشک و هود",
      },
      {
        spec: "ورق استیل دکوراتیو PVD",
        dimensions: "۱۲۲۰ × ۲۴۴۰ میلی‌متر",
        weightLabel: "پایه ۳۰۴ یا ۴۳۰ با روکش لیزری",
        mills: "طلایی، دودی، رزگلد، گندمی و شانه‌ای",
        usage: "کابین آسانسور، لابی، ستون و دکوراسیون",
      },
    ],
    quoteHref: "/quote?category=ورق-استیل",
    quoteLabel: "استعلام خرید خرد و عمده ورق استیل",
    calcHref: `${PUBLIC_ROUTES.sheetCalculator}?tab=stainless`,
    calcLabel: "محاسبه‌گر وزن گریدهای استیل",
    millsSummary: {
      title: "ضمانت تطبیق گرید آلیاژ در خرید خرد و عمده ورق استیل",
      factoryBasis:
        "ارزش ورق استیل مستقیماً به درصد نیکل (در ۳۰۴ و ۳۱۶) و مولیبدن وابسته است؛ بنابراین صرفاً ظاهر براق معیار تشخیص گرید نیست.",
      warehouseBasis:
        "تأمین تک‌برگ و برش‌خورده با نرخ بازار آهن به‌جای خرده‌فروشی بسته‌بندی عمومی، همراه با روکش PVC محافظ روی شیت‌های دکوراتیو و خش‌دار.",
      vatNote:
        "امکان ارائه برگه مشخصات آلیاژ و صدور پیش‌فاکتور رسمی با احتساب ۱۰٪ ارزش افزوده برای قراردادهای تجهیز کارگاه و کارخانه‌ها.",
    },
  },
  "profile-box": {
    id: "profile-box-matrix",
    heading: "جدول مرجع سایز، ضخامت، وزن شاخه ۶ متری و کارخانه‌های قوطی پروفیل",
    subtitle:
      "اوزان زیر بر اساس چگالی ۷٫۸۵ و شاخه استاندارد ۶۰۰۰ میلی‌متر محاسبه شده‌اند؛ تلرانس واقعی ورق بر وزن باسکول و قیمت شاخه اثر دارد.",
    colHeaders: ["سایز مقطع (mm)", "ضخامت متداول", "وزن نظری شاخه ۶ متری", "تولیدکنندگان شاخص", "کاربری متداول"],
    rows: [
      {
        spec: "قوطی ۲۰×۲۰ و ۲۵×۲۵",
        dimensions: "مربع سبک و ساختمانی",
        weightLabel: "۳٫۲۴ تا ۸٫۳۱ کیلوگرم",
        mills: "ساوه، تهران شرق، تبریز، کیان",
        usage: "نرده سبک، حفاظ، قفسه و قاب تابلو",
      },
      {
        spec: "قوطی ۳۰×۳۰ و ۳۰×۵۰",
        dimensions: "مربع و مستطیل درودگری",
        weightLabel: "۶٫۷۷ تا ۱۴٫۳۰ کیلوگرم",
        mills: "جهان پروفیل، ساوه، اصفهان، یاران",
        usage: "درب و پنجره، حفاظ، اسکلت سبک",
      },
      {
        spec: "قوطی ۴۰×۴۰ (۱٫۵ تا ۳ میل)",
        dimensions: "مربع پرفروش بازار",
        weightLabel: "۱۰٫۸ تا ۲۱٫۰ کیلوگرم",
        mills: "جهان پروفیل پارس، ساوه، اصفهان، کچو",
        usage: "نرده، چهارچوب، قفسه‌بندی و رک صنعتی",
      },
      {
        spec: "قوطی ۵۰×۵۰ و ۶۰×۶۰",
        dimensions: "مربع ساختمانی و شاسی",
        weightLabel: "۱۸٫۱ تا ۴۲٫۱ کیلوگرم",
        mills: "ساوه، جهان پروفیل، علویجه اصفهان",
        usage: "ستون فرعی، سایبان، پل و سازه سبک",
      },
      {
        spec: "قوطی ۸۰×۴۰ و ۹۰×۹۰",
        dimensions: "مستطیل و مربع نیمه‌سنگین",
        weightLabel: "۲۱٫۹ تا ۶۹٫۶ کیلوگرم",
        mills: "جهان پروفیل، ساوه، سپاهان، کیان پرشیا",
        usage: "شاسی‌کشی، سوله، تیرچه سقف سبک",
      },
      {
        spec: "قوطی ۱۰۰×۱۰۰ و ۱۴۰×۱۴۰",
        dimensions: "مقطع صنعتی سنگین (۳ تا ۶ میل)",
        weightLabel: "۵۴٫۲ تا ۱۲۸+ کیلوگرم",
        mills: "تولیدکنندگان صنعتی تهران و اصفهان",
        usage: "سوله سنگین، ماشین‌آلات، ستون اصلی",
      },
    ],
    quoteHref: "/quote?category=قوطی-پروفیل",
    quoteLabel: "استعلام قیمت روز قوطی و پروفیل",
    calcHref: `${PUBLIC_ROUTES.profileCalculator}?tab=price`,
    calcLabel: "تبدیل نرخ کیلویی به قیمت هر شاخه",
    millsSummary: {
      title: "شفافیت قیمت کارخانه اصفهان در برابر انبار شادآباد تهران و ارزش افزوده",
      factoryBasis:
        "در سفارش‌های تریلی، مقایسه قیمت مستقیم کارخانه‌های اصفهان (اصفهان/کچو/علویجه) و ساوه با لحاظ هزینه کرایه حمل انجام می‌شود.",
      warehouseBasis:
        "برای سفارش‌های خرده‌شاخه‌ای، چندسایزی یا تحویل فوری تهران و شهرهای اطراف، بارگیری یکپارچه از انبار شادآباد تهران مقرون‌به‌صرفه‌تر است.",
      vatNote:
        "امکان مقایسه وزن باسکول با وزن تئوری هر بندیل و صدور فاکتور رسمی با ۱۰٪ مالیات بر ارزش افزوده یا استعلام غیررسمی مطابق درخواست.",
    },
  },
  "profile-light-furniture": {
    id: "profile-light-matrix",
    heading: "جدول اوزان و مقایسه پروفیل سبک (روغنی ST12) و پروفیل سبک مشکی",
    subtitle:
      "مقایسه دقیق ضخامت‌های ۰٫۶ تا ۱٫۵ میلی‌متر در شاخه ۶ متری برای کارگاه‌های مبلمان، دکور، استند و آبکاری.",
    colHeaders: ["سایز پروفیل سبک", "ضخامت رایج (mm)", "وزن شاخه ۶ متری", "نوع ورق و پرداخت", "تفاوت کاربردی"],
    rows: [
      {
        spec: "پروفیل ۱۰×۱۰ و ۱۵×۱۵ سبک",
        dimensions: "ضخامت ۰٫۷ و ۰٫۹ میل",
        weightLabel: "۱٫۲۲ تا ۲٫۳۸ کیلوگرم",
        mills: "ورق روغنی سردنورد (ST12)",
        usage: "قاب آینه، رگال ظریف، دکور فروشگاهی",
      },
      {
        spec: "قوطی سبک ۲۰×۲۰ (۲×۲)",
        dimensions: "ضخامت ۰٫۷، ۰٫۹، ۱ و ۱٫۲۵ میل",
        weightLabel: "۲٫۵۳ تا ۴٫۴۱ کیلوگرم",
        mills: "روغنی سفید یا سبک مشکی (شادآباد/تبریز)",
        usage: "پرفروش‌ترین سایز میز، صندلی و استند",
      },
      {
        spec: "پروفیل سبک ۲۰×۳۰ و ۲۵×۲۵",
        dimensions: "ضخامت ۰٫۹ تا ۱٫۵ میل",
        weightLabel: "۴٫۰۹ تا ۶٫۶۴ کیلوگرم",
        mills: "ورق روغنی مبارکه / فرم‌دهی تبریز و تهران",
        usage: "اسکلت مبل اداری، تخت و میز کار",
      },
      {
        spec: "پروفیل سبک ۳۰×۳۰ و ۲۰×۴۰",
        dimensions: "ضخامت ۱٫۰ تا ۱٫۵ میل",
        weightLabel: "۵٫۴۶ تا ۹٫۴۶ کیلوگرم",
        mills: "ساوه، یاران، تهران و کارخانه‌های اصفهان",
        usage: "قفسه فروشگاهی، پایه میز کنفرانس، رک",
      },
    ],
    quoteHref: "/quote?category=قوطی-پروفیل",
    quoteLabel: "استعلام قیمت شاخه‌ای و کیلویی پروفیل سبک",
    calcHref: `${PUBLIC_ROUTES.profileCalculator}?tab=weight`,
    calcLabel: "محاسبه وزن و قیمت شاخه قوطی سبک",
    millsSummary: {
      title: "مقایسه پروفیل سبک روغنی (مبلی) با پروفیل سبک مشکی و قطب‌های تولید",
      factoryBasis:
        "پروفیل مبلی واقعی از ورق روغنی آنیل‌شده (ST12/ST13) تولید می‌شود تا حین خم‌کاری ترک نخورد و مستقیم آماده آبکاری کروم یا رنگ الکترواستاتیک باشد.",
      warehouseBasis:
        "تفاوت نرخ شادآباد، تبریز و اصفهان عمدتاً از وزن دقیق ورق (مثلاً ۰٫۸۵ یا ۰٫۹ میل واقعی)، کیفیت درز جوش داخلی و کرایه حمل تا کارگاه ناشی می‌شود.",
      vatNote:
        "امکان تحویل شاخه‌ای از انبار شادآباد تهران یا بندیل کارخانه با پیش‌فاکتور شفاف و احتساب ۱۰٪ مالیات بر ارزش افزوده در فاکتور رسمی.",
    },
  },
  "profile-window-galv-z": {
    id: "profile-window-galv-matrix",
    heading: "جدول مشخصات پروفیل درب و پنجره، گالوانیزه تقویتی و پروفیل Z سوله",
    subtitle:
      "مقایسه مقاطع خاص درودگری، پروفیل تقویتی UPVC و پرلین سقف سوله برای سفارش بدون خطای کارگاهی.",
    colHeaders: ["نام مقطع", "ضخامت استاندارد (mm)", "وزن مرجع شاخه ۶ متری", "تولیدکننده / فرم", "محل مصرف"],
    rows: [
      {
        spec: "پروفیل لنگه و سپری (۵۰۷ / ۵۰۸)",
        dimensions: "پله‌دار تک‌لبه / دولبه",
        weightLabel: "حدود ۹٫۵ تا ۱۱٫۸ کیلوگرم",
        mills: "تهران شرق، ساوه، پروفیل اصفهان",
        usage: "بازشو پنجره فلزی و درب آهنی",
      },
      {
        spec: "قوطی کلافی ۳۰×۵۰ و ۴۰×۶۰",
        dimensions: "مستطیل درودگری ۱٫۲۵ تا ۲ میل",
        weightLabel: "۱۰٫۸ تا ۱۸٫۱ کیلوگرم",
        mills: "ساوه، جهان پروفیل، یاران، تبریز",
        usage: "کلاف اصلی درب حیاط، پارکینگ و انباری",
      },
      {
        spec: "چهارچوب فرانسوی و مکزیکی",
        dimensions: "پروفیل باز دیوار ۱۰ تا ۲۰ سانت",
        weightLabel: "۲۳ تا ۲۹ کیلوگرم",
        mills: "نورد سرد ورق سیاه / روغنی ۱٫۵ تا ۲ میل",
        usage: "چارچوب درب اتاق، سرویس و ضدسرقت",
      },
      {
        spec: "پروفیل گالوانیزه (U تقویتی و بسته)",
        dimensions: "سفارشی UPVC یا قوطی گلخانه",
        weightLabel: "بر اساس گسترده خم + کوتینگ روی",
        mills: "ورق گالوانیزه گرم کاشان و هفت الماس",
        usage: "پنجره دوجداره UPVC، گلخانه و فضای مرطوب",
      },
      {
        spec: "پروفیل Z (Z16، Z18، Z20، Z22)",
        dimensions: "طول ۶ متری یا سفارشی تا ۱۲ متر",
        weightLabel: "حدود ۲۸ تا ۶۸ کیلوگرم (در ۶ متر)",
        mills: "رول‌فرمینگ ورق سیاه یا گالوانیزه ۲–۳ میل",
        usage: "لاپه (پرلین) سقف سوله و سالن صنعتی",
      },
    ],
    quoteHref: "/quote?category=پروفیل-صنعتی-و-ساختمانی",
    quoteLabel: "استعلام پروفیل درب و پنجره، گالوانیزه یا زد",
    calcHref: `${PUBLIC_ROUTES.profileCalculator}?tab=table`,
    calcLabel: "مشاهده جدول وزن و محاسبه قیمت شاخه",
    millsSummary: {
      title: "نکات خرید ترکیبی پروفیل درودگری و پرلین سوله از انبار و خط رول‌فرمینگ",
      factoryBasis:
        "برای لاپه Z سوله، تولید در طول سفارشی (مثلاً دهانه ۷ یا ۸ متری) مانع هم‌پوشانی اضافی و پرت ورق می‌شود؛ یکنواختی زاویه خم در لنگه و مکزیکی سرعت جوش را بالا می‌برد.",
      warehouseBasis:
        "امکان تجمیع اقلام درودگری (لنگه، سپری، کلافی، قوطی ۳۰×۵۰ و لولا/قفل‌پذیر) در یک ارسال از انبار شادآباد تهران و تحویل کارگاهی.",
      vatNote:
        "نرخ اعلامی همراه با توضیح دقیق ضخامت واقعی، وزن بندیل و تفکیک شفاف ۱۰٪ ارزش افزوده رسمی ارائه می‌گردد.",
    },
  },
  "profile-stainless": {
    id: "profile-stainless-matrix",
    heading: "جدول وزن شاخه ۶ متری و مقایسه فنی پروفیل استیل ۲۰۱، ۳۰۴ و ۳۱۶",
    subtitle:
      "اوزان نظری بر مبنای چگالی دقیق هر گرید (۷٫۸۵ برای ۲۰۱، ۷٫۹۳ برای ۳۰۴ و ۷٫۹۸ برای ۳۱۶)؛ مناسب استعلام نرده و دکوراتیو PVD.",
    colHeaders: ["سایز و ضخامت قوطی", "گرید ۲۰۱ (کیلوگرم/شاخه)", "گرید ۳۰۴ نگیر (کیلوگرم/شاخه)", "پرداخت و رنگ PVD", "توصیه کاربردی"],
    rows: [
      {
        spec: "۲۰×۲۰ ضخامت ۰٫۸ میل",
        dimensions: "شاخه ۶ متری",
        weightLabel: "۲٫۹۱ تا ۲٫۹۴ کیلوگرم",
        mills: "میرور 8K، خش‌دار، طلایی/دودی PVD",
        usage: "قاب آینه، رگال و پارتیشن لوکس",
      },
      {
        spec: "۲۰×۲۰ ضخامت ۱٫۰ میل",
        dimensions: "شاخه ۶ متری",
        weightLabel: "۳٫۵۸ (۲۰۱) / ۳٫۶۲ (۳۰۴)",
        mills: "براق آینه‌ای، خش‌دار و طلایی PVD",
        usage: "مبلمان استیل، ویترین، نرده فرعی",
      },
      {
        spec: "۳۰×۳۰ ضخامت ۱٫۲ و ۱٫۵ میل",
        dimensions: "شاخه ۶ متری",
        weightLabel: "۶٫۵۳ تا ۸٫۱۵ کیلوگرم",
        mills: "براق 8K، خش‌دار Hairline، مات 2B",
        usage: "نرده راه‌پله، استند صنعتی و دکور",
      },
      {
        spec: "۴۰×۴۰ ضخامت ۱٫۵ میل",
        dimensions: "شاخه ۶ متری",
        weightLabel: "۱۰٫۸۷ (۲۰۱) / ۱۰٫۹۸ (۳۰۴)",
        mills: "میرور، خش‌دار، طلایی PVD و مات",
        usage: "ستونک نرده، میز کار آشپزخانه صنعتی",
      },
      {
        spec: "۴۰×۴۰ ضخامت ۲٫۰ میل",
        dimensions: "شاخه ۶ متری",
        weightLabel: "۱۴٫۴۶ (۳۰۴) / ۱۴٫۵۵ (۳۱۶)",
        mills: "صنعتی مات 2B / پولیش ۳۰۴ و ۳۱۶",
        usage: "سازه سنگین غذایی، ساحلی و استخر",
      },
    ],
    quoteHref: "/quote?category=پروفیل-استیل",
    quoteLabel: "استعلام قیمت روز قوطی استیل ۲۰۱، ۳۰۴، ۳۱۶ یا طلایی",
    calcHref: `${PUBLIC_ROUTES.profileCalculator}?tab=stainless`,
    calcLabel: "محاسبه وزن و قیمت شاخه قوطی استیل",
    millsSummary: {
      title: "راهنمای تشخیص اصالت گرید و پوشش PVD در فروش قوطی استیل تهران",
      factoryBasis:
        "اختلاف قیمت پروفیل استیل ۳۰۴ با ۲۰۱ به‌دلیل وجود ۸ تا ۱۰٫۵ درصد نیکل است؛ در استیل دکوراتیو طلایی حتماً به واقعی بودن پوشش خلأ PVD و وجود نایلون لیزری توجه کنید.",
      warehouseBasis:
        "فروش خرده‌فروشی از یک شاخه تا بسته‌بندی کامل کارگاهی از انبار تهران همراه با هماهنگی ارسال مطمئن بدون خط‌وخش به سایر شهرها.",
      vatNote:
        "اعلام قیمت دقیق بر مبنای شاخه ۶ متری، وزن دقیق و شفافیت ۱۰٪ مالیات بر ارزش افزوده در پیش‌فاکتور رسمی.",
    },
  },
  "weight-tables": {
    id: "weight-reference-matrix",
    heading: "جدول یکپارچه وزن نظری ورق، قوطی پروفیل، استیل، تیرآهن و میلگرد",
    subtitle:
      "مرجع سریع برآورد تناژ حمل برای پیمانکاران؛ توجه داشته باشید در تسویه کارخانه و انبار، وزن باسکول معیار قطعی است.",
    colHeaders: ["گروه مقطع", "ابعاد / مشخصه مرجع", "وزن نظری استاندارد", "چگالی مبنا", "ابزار اختصاصی"],
    rows: [
      {
        spec: "ورق سیاه ۲ میل",
        dimensions: "۱۲۵۰ × ۲۵۰۰ میلی‌متر",
        weightLabel: "۴۹٫۰۶ کیلوگرم / برگ",
        mills: "۷٫۸۵ g/cm³ (فولاد کربنی)",
        usage: "تولید پروفیل، کانال و برش‌کاری",
      },
      {
        spec: "ورق روغنی ۱ میل",
        dimensions: "۱۲۵۰ × ۲۵۰۰ میلی‌متر",
        weightLabel: "۲۴٫۵۳ کیلوگرم / برگ",
        mills: "۷٫۸۵ g/cm³ (سردنورد)",
        usage: "قطعات پرس‌کاری و بدنه تجهیزات",
      },
      {
        spec: "ورق گالوانیزه ۰٫۵ میل (۶ متری)",
        dimensions: "۱۲۵۰ × ۶۰۰۰ میلی‌متر",
        weightLabel: "۲۹٫۴۴ تا ۳۰٫۳ کیلوگرم / شیت",
        mills: "۷٫۸۵ + پوشش روی Z120",
        usage: "ورق شیروانی، کانال و سقف سوله",
      },
      {
        spec: "ورق استیل ۳۰۴ ضخامت ۱ میل",
        dimensions: "۱۰۰۰ × ۲۰۰۰ میلی‌متر",
        weightLabel: "۱۵٫۸۶ کیلوگرم / برگ",
        mills: "۷٫۹۳ g/cm³ (نگیر آستنیتی)",
        usage: "تجهیزات غذایی و مخازن بهداشتی",
      },
      {
        spec: "قوطی سبک ۲۰×۲۰ (۰٫۹ میل)",
        dimensions: "شاخه ۶۰۰۰ میلی‌متر",
        weightLabel: "۳٫۲۴ کیلوگرم / شاخه",
        mills: "۷٫۸۵ g/cm³ (مبلی روغنی)",
        usage: "مبلمان، استند و صندلی",
      },
      {
        spec: "قوطی پروفیل ۴۰×۴۰ (۲ میل)",
        dimensions: "شاخه ۶۰۰۰ میلی‌متر",
        weightLabel: "۱۴٫۳۲ کیلوگرم / شاخه",
        mills: "۷٫۸۵ g/cm³ (ساختمانی)",
        usage: "نرده، چارچوب و حفاظ",
      },
      {
        spec: "قوطی استیل ۴۰×۴۰ (۱٫۵ میل)",
        dimensions: "شاخه ۶۰۰۰ میلی‌متر",
        weightLabel: "۱۰٫۹۸ کیلوگرم / شاخه",
        mills: "۷٫۹۳ g/cm³ (گرید ۳۰۴)",
        usage: "نرده استیل و سازه مرطوب",
      },
      {
        spec: "میلگرد ۱۶ (A3) / تیرآهن IPE 140",
        dimensions: "۱۲ متر (میلگرد: ۱٫۵۷۸ kg/m)",
        weightLabel: "۱۸٫۹ kg (میلگرد) / ۱۵۵ kg (تیرآهن)",
        mills: "استاندارد اشتال / DIN 1025",
        usage: "آرماتوربندی و اسکلت فلزی",
      },
    ],
    quoteHref: PUBLIC_ROUTES.quote,
    quoteLabel: "ثبت استعلام بر اساس وزن برآوردی",
    calcHref: PUBLIC_ROUTES.calculator,
    calcLabel: "ورود به محاسبه‌گر جامع آهن آلات",
    millsSummary: {
      title: "چرا وزن جدول اشتال یا فرمول تئوری با باسکول اختلاف جزئی دارد؟",
      factoryBasis:
        "در ورق و پروفیل، تلرانس منفی یا مثبت ضخامت (مثلاً ۱٫۹ یا ۲٫۰ میلی‌متر واقعی) و شعاع گردی گوشه قوطی باعث اختلاف ۲ تا ۶ درصدی نسبت به فرمول ریاضی می‌شود.",
      warehouseBasis:
        "برای انتخاب ظرفیت خودروی حمل (نیسان ۲ تن، خاور ۴٫۵ تن، تک ۱۰ تن، تریلی ۲۲ تن) برآورد نظری دقیقاً کارآمد است.",
      vatNote:
        "در پیش‌فاکتور نهایی، نرخ هر کیلوگرم یا شاخه، وزن باسکول مبدأ و ۱۰٪ مالیات بر ارزش افزوده رسمی به‌صورت شفاف درج می‌شود.",
    },
  },
  "structural-sections": {
    id: "structural-sections-matrix",
    heading: "جدول مرجع مقاطع سازه‌ای: تیرآهن IPE و هاش، میلگرد، نبشی، ناودانی و لوله فولادی",
    subtitle:
      "مقایسه وزن استاندارد جدول اشتال، طول شاخه، کارخانه‌های شاخص و کاربری مهندسی برای برآورد دقیق پیش از ثبت سفارش.",
    colHeaders: ["نوع مقطع و سایز مرجع", "طول / استاندارد", "وزن نظری استاندارد", "کارخانه‌های شاخص بازار", "کاربرد اصلی"],
    rows: [
      {
        spec: "تیرآهن IPE سایز ۱۴ تا ۲۰",
        dimensions: "شاخه ۱۲ متری (DIN 1025)",
        weightLabel: "۱۵۵ تا ۲۶۹ کیلوگرم / شاخه",
        mills: "ذوب‌آهن اصفهان، فایکو، اهواز",
        usage: "تیرریزی و اسکلت فلزی ساختمان",
      },
      {
        spec: "تیرآهن هاش IPB (۱۴۰ تا ۲۴۰)",
        dimensions: "شاخه ۱۲ متری (ST37 / ST52)",
        weightLabel: "۴۰۴ تا ۹۹۸ کیلوگرم / شاخه",
        mills: "ذوب‌آهن اصفهان، وارداتی، فایکو",
        usage: "ستون باربر، دهانه سوله و پل",
      },
      {
        spec: "میلگرد آجدار A2 و A3 (سایز ۱۲ تا ۲۵)",
        dimensions: "شاخه ۱۲ متری (ISIRI 3132)",
        weightLabel: "۱۰٫۶۵ تا ۴۶٫۲ کیلوگرم / شاخه",
        mills: "ذوب‌آهن، کویر کاشان، نیشابور",
        usage: "خاموت (A2) و آرماتور اصلی (A3)",
      },
      {
        spec: "نبشی بال مساوی ۴۰×۴۰ تا ۸۰×۸۰",
        dimensions: "شاخه ۶ متری (فابریک و پرسی)",
        weightLabel: "۱۴٫۵ تا ۵۸٫۰ کیلوگرم / شاخه",
        mills: "ناب تبریز، شکفته، منظومه اصفهان",
        usage: "اتصالات، وال‌پست و بادبند",
      },
      {
        spec: "ناودانی سبک و سنگین ۸ تا ۱۶ (UPN)",
        dimensions: "شاخه ۶ متری (DIN 1026)",
        weightLabel: "۳۹٫۰ تا ۱۱۳٫۴ کیلوگرم / شاخه",
        mills: "ناب تبریز، البرز، اروپایی",
        usage: "شاسی‌کشی، ریل آسانسور و خرپا",
      },
      {
        spec: "لوله درزدار و مانیسمان ۲ تا ۶ اینچ",
        dimensions: "شاخه ۶ متری (رده ۲۰ / ۴۰ / ۸۰)",
        weightLabel: "۳۲٫۶ تا ۱۷۰ کیلوگرم / شاخه",
        mills: "سپاهان، اهواز، کاوه، وارداتی",
        usage: "داربست، پایپینگ صنعتی، خطوط بخار",
      },
    ],
    quoteHref: "/quote?category=تیرآهن",
    quoteLabel: "استعلام قیمت روز مقاطع سازه‌ای",
    calcHref: PUBLIC_ROUTES.calculator,
    calcLabel: "محاسبه‌گر وزن تیرآهن، میلگرد و لوله",
    millsSummary: {
      title: "مقایسه تحویل مستقیم کارخانه در برابر انبار تهران و کنترل وزن باسکول",
      factoryBasis:
        "در تناژ کامل تریلی (۲۲ تا ۲۴ تن) امکان ارسال مستقیم از کارخانه‌های اصفهان، کاشان، تبریز یا اهواز با برگ آنالیز کارخانه وجود دارد.",
      warehouseBasis:
        "برای بارهای چندقلمی پروژه (ترکیب تیرآهن، نبشی، ناودانی، لوله و ورق پلیت) بارگیری فوری از انبار شادآباد یا شمس‌آباد تهران انجام می‌شود.",
      vatNote:
        "تمامی اقلام سازه‌ای بر مبنای قبض باسکول مبدأ و با شفافیت نرخ پایه و ۱۰٪ مالیات بر ارزش افزوده رسمی قابل استعلام هستند.",
    },
  },
};

export function resolveMatrixDomainForSlug(slug: string): MatrixDomain | null {
  switch (slug) {
    case "قیمت-ورق-فولادی":
    case "قیمت-ورق-سیاه":
    case "خرید-ورق-سیاه":
      return "black-sheet";
    case "ورق-روغنی":
    case "ورق-اسیدشویی":
    case "ورق-آجدار":
      return "oiled-pickled-checker";
    case "ورق-گالوانیزه":
    case "ورق-رنگی":
    case "ورق-شیروانی":
    case "ورق-فلاشینگ":
      return "galvanized-color-roofing";
    case "ورق-استیل":
      return "stainless-sheet";
    case "خرید-پروفیل":
    case "قیمت-پروفیل":
    case "قیمت-قوطی-پروفیل":
    case "پروفیل-صنعتی":
    case "پروفیل-ساختمانی":
    case "تفاوت-انواع-پروفیل":
    case "قوطی-پروفیل":
    case "پروفیل-صنعتی-و-ساختمانی":
      return "profile-box";
    case "پروفیل-سبک":
    case "پروفیل-مبلی":
      return "profile-light-furniture";
    case "پروفیل-درب-و-پنجره":
    case "پروفیل-گالوانیزه":
    case "پروفیل-زد":
      return "profile-window-galv-z";
    case "پروفیل-استیل":
    case "پروفیل-استیل-دکوراتیو":
      return "profile-stainless";
    case "وزن-پروفیل":
    case "محاسبه-وزن-ورق":
    case "جدول-وزن-آهن-آلات":
      return "weight-tables";
    case "راهنمای-خرید-آهن-آلات":
    case "قیمت-تیرآهن":
    case "تیرآهن":
    case "قیمت-میلگرد":
    case "میلگرد":
    case "نبشی-و-ناودانی":
    case "لوله-فولادی":
      return "structural-sections";
    default:
      return null;
  }
}

export function CompetitiveSpecMatrix({ slug }: { slug: string }) {
  const domain = resolveMatrixDomainForSlug(slug);
  if (!domain) return null;

  const cfg = MATRIX_BY_DOMAIN[domain];

  return (
    <section
      id={cfg.id}
      aria-labelledby={`${cfg.id}-heading`}
      className="mt-8 rounded-md border border-[#CFD2C8] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7E8E1] pb-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-1.5 text-2xs font-bold text-[#2D4831]">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            <span>دادهٔ فنی مرجع بازار آهن ایران</span>
          </div>
          <h2 id={`${cfg.id}-heading`} className="mt-1 text-lg font-bold text-[#111412]">
            {cfg.heading}
          </h2>
          <p className="mt-1 text-xs leading-6 text-[#424744]">{cfg.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={cfg.calcHref}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#CFD2C8] bg-[#F0F0E9] px-3 py-2 text-2xs font-semibold text-[#111412] transition-colors hover:border-[#24382F]"
          >
            <Calculator className="h-3.5 w-3.5 text-[#2D4831]" aria-hidden="true" />
            <span>{cfg.calcLabel}</span>
          </Link>
          <Link
            href={cfg.quoteHref}
            rel={cfg.quoteHref.includes("?") ? "nofollow" : undefined}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#24382F] px-3 py-2 text-2xs font-semibold text-[#F0F0E9] transition-colors hover:bg-[#111412]"
          >
            <span>{cfg.quoteLabel}</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* نمای جدولی دسکتاپ */}
      <div className="mt-4 hidden md:block">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#CFD2C8] bg-[#F7F7F3] text-[#424744]">
              {cfg.colHeaders.map((header) => (
                <th key={header} className="px-3 py-2.5 text-start font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E8E1]">
            {cfg.rows.map((row) => (
              <tr key={row.spec} className="transition-colors hover:bg-[#F7F7F3]/70">
                <td className="px-3 py-2.5 font-semibold text-[#111412]">{row.spec}</td>
                <td className="px-3 py-2.5 text-[#343B36] tabular-nums">{row.dimensions}</td>
                <td className="px-3 py-2.5 font-semibold text-[#2D4831] tabular-nums">{row.weightLabel}</td>
                <td className="px-3 py-2.5 text-[#424744]">{row.mills}</td>
                <td className="px-3 py-2.5 text-[#424744]">{row.usage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* نمای شبکه‌ای بدون اسکرول افقی در موبایل */}
      <div className="mt-4 grid gap-2.5 md:hidden">
        {cfg.rows.map((row) => (
          <div key={row.spec} className="rounded-md border border-[#E7E8E1] bg-[#F7F7F3] p-3.5 text-xs">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E7E8E1] pb-2">
              <p className="font-bold text-[#111412]">{row.spec}</p>
              <span className="font-semibold text-[#2D4831] tabular-nums">{row.weightLabel}</span>
            </div>
            <dl className="mt-2 space-y-1 text-2xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#545A56]">{cfg.colHeaders[1]}:</dt>
                <dd className="text-end text-[#111412] tabular-nums">{row.dimensions}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#545A56]">{cfg.colHeaders[3]}:</dt>
                <dd className="text-end text-[#424744]">{row.mills}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#545A56]">{cfg.colHeaders[4]}:</dt>
                <dd className="text-end text-[#424744]">{row.usage}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      {/* باکس مقایسه کارخانه، انبار شادآباد و مالیات بر ارزش افزوده */}
      <div className="mt-5 rounded-md border border-[#CFD2C8] bg-[#F0F0E9] p-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#111412]">
          <Building2 className="h-4 w-4 text-[#24382F]" aria-hidden="true" />
          <h3>{cfg.millsSummary.title}</h3>
        </div>
        <div className="mt-3 grid gap-3 text-xs leading-6 text-[#343B36] sm:grid-cols-3">
          <div className="rounded border border-[#CFD2C8] bg-white p-3">
            <p className="text-2xs font-bold text-[#2D4831]">تحویل درب کارخانه (تناژ کامل)</p>
            <p className="mt-1 text-2xs leading-5 text-[#424744]">{cfg.millsSummary.factoryBasis}</p>
          </div>
          <div className="rounded border border-[#CFD2C8] bg-white p-3">
            <p className="text-2xs font-bold text-[#2D4831]">بارگیری انبار شادآباد تهران</p>
            <p className="mt-1 text-2xs leading-5 text-[#424744]">{cfg.millsSummary.warehouseBasis}</p>
          </div>
          <div className="rounded border border-[#CFD2C8] bg-white p-3">
            <p className="text-2xs font-bold text-[#2D4831]">شفافیت فاکتور و ارزش افزوده (۱۰٪)</p>
            <p className="mt-1 text-2xs leading-5 text-[#424744]">{cfg.millsSummary.vatNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
