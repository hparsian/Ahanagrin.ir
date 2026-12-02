import type {
  AvailabilityStatus,
  ContactMethod,
  InquiryStatus,
  InquiryType,
  Role,
} from "@prisma/client";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ahanagrin.ir").replace(/\/$/, "");
export const SITE_NAME = "آهن آگرین";
export const SITE_LOCALE = "fa_IR";
export const TIMEZONE = "Asia/Tehran";
export const CONTACT_EMAIL = "agrin.sazan@gmail.com";
export const SECONDARY_MOBILE = "09126541978";
export const INSTAGRAM_URL = "https://www.instagram.com/agrin.sazan/";
export const INSTAGRAM_HANDLE = "@agrin.sazan";
export const WAREHOUSE_1_LABEL = "انبار شماره ۱";
export const WAREHOUSE_1_ADDRESS = "بازار آهن شادآباد، اخوان یارلو";
export const WAREHOUSE_2_LABEL = "انبار شماره ۲";
export const WAREHOUSE_2_ADDRESS = "شمس‌آباد، بلوار نخلستان، گلشید سه";

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: "مدیر ارشد سیستم",
  ADMIN: "مدیر",
  SALES_MANAGER: "مدیر فروش",
  SALES_OPERATOR: "کارشناس فروش",
  CONTENT_EDITOR: "ویرایشگر محتوا",
};

export const ROLE_DESCRIPTION: Record<Role, string> = {
  SUPER_ADMIN: "دسترسی کامل شامل مدیریت کاربران، تنظیمات و پشتیبان‌گیری",
  ADMIN: "مدیریت کامل محتوا، محصولات، قیمت‌ها و استعلام‌ها",
  SALES_MANAGER: "مدیریت استعلام‌ها، قیمت‌ها، مشتریان و گزارش فروش",
  SALES_OPERATOR: "پیگیری استعلام‌ها و ثبت یادداشت؛ بدون دسترسی به تنظیمات",
  CONTENT_EDITOR: "مدیریت مقاله‌ها، صفحه‌های فرود و محتوای صفحهٔ اصلی",
};

export const INQUIRY_TYPE_LABEL: Record<InquiryType, string> = {
  QUOTE: "درخواست استعلام قیمت",
  PRE_INVOICE: "درخواست پیش‌فاکتور",
  ORDER_INQUIRY: "پیگیری سفارش",
  CONTACT: "پیام تماس",
};

export const INQUIRY_STATUS_LABEL: Record<InquiryStatus, string> = {
  NEW: "جدید",
  IN_PROGRESS: "در حال بررسی",
  WAITING_CUSTOMER: "در انتظار پاسخ مشتری",
  QUOTED: "قیمت اعلام شده",
  CLOSED: "بسته شده",
  CANCELLED: "لغو شده",
  SPAM: "اسپم",
};

export const INQUIRY_STATUS_STYLE: Record<InquiryStatus, string> = {
  NEW: "bg-ember-50 text-ember-800 ring-ember-300",
  IN_PROGRESS: "bg-[#24382F]/10 text-[#24382F] ring-[#24382F]/25",
  WAITING_CUSTOMER: "bg-amber-50 text-amber-800 ring-amber-200",
  QUOTED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  CLOSED: "bg-steel-100 text-steel-600 ring-steel-200",
  CANCELLED: "bg-steel-100 text-steel-500 ring-steel-200",
  SPAM: "bg-red-50 text-red-700 ring-red-200",
};

export const AVAILABILITY_LABEL: Record<AvailabilityStatus, string> = {
  IN_STOCK: "موجود در انبار",
  ORDER_ONLY: "سفارشی / تأمین از بازار",
  OUT_OF_STOCK: "ناموجود",
  UNKNOWN: "وضعیت موجودی: استعلامی",
};

export const AVAILABILITY_STYLE: Record<AvailabilityStatus, string> = {
  IN_STOCK: "bg-ember-50 text-ember-800 ring-ember-200",
  ORDER_ONLY: "bg-steel-50 text-ink-800 ring-steel-200",
  OUT_OF_STOCK: "bg-steel-100 text-steel-500 ring-steel-200",
  UNKNOWN: "bg-steel-50 text-steel-600 ring-steel-200",
};

export const CONTACT_METHOD_LABEL: Record<ContactMethod, string> = {
  PHONE: "تماس تلفنی",
  WHATSAPP: "واتس‌اپ",
  SMS: "پیامک",
  EMAIL: "ایمیل",
};

export const CONTENT_STATUS_LABEL = {
  DRAFT: "پیش‌نویس",
  PUBLISHED: "منتشر شده",
  ARCHIVED: "بایگانی",
} as const;

export const PRICE_MODE_LABEL = {
  QUOTE: "استعلامی",
  FIXED: "قیمت روز منتشرشده",
} as const;

export const UNITS = ["شاخه", "کیلوگرم", "تن", "برگ", "متر", "متر مربع", "بسته", "عدد"] as const;

export const QUOTE_CTA = "جهت استعلام قیمت تماس بگیرید";

export const PUBLIC_ROUTES = {
  home: "/",
  about: "/about",
  contact: "/contact",
  warehouse: "/warehouse",
  products: "/products",
  prices: "/prices",
  calculator: "/tools/weight-calculator",
  sheetCalculator: "/tools/sheet-calculator",
  profileCalculator: "/tools/profile-calculator",
  quote: "/quote",
  preInvoice: "/pre-invoice",
  orderInquiry: "/order-inquiry",
  blog: "/blog",
  search: "/search",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_UPLOAD_BYTES = MAX_UPLOAD_BYTES;
export const ALLOWED_UPLOAD_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
