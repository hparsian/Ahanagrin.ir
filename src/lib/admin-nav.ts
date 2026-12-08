import type { Permission } from "@/lib/permissions";

export type AdminNavItem = {
  label: string;
  href: string;
  permission: Permission;
  icon: string;
};

export type AdminNavGroup = { title: string; items: AdminNavItem[] };

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    title: "عملیات",
    items: [
      { label: "داشبورد", href: "/admin", permission: "dashboard.view", icon: "grid" },
      { label: "استعلام‌ها و سفارش‌ها", href: "/admin/inquiries", permission: "inquiries.view", icon: "inbox" },
      { label: "مشتریان", href: "/admin/customers", permission: "customers.view", icon: "users" },
    ],
  },
  {
    title: "کاتالوگ",
    items: [
      { label: "محصولات", href: "/admin/products", permission: "products.manage", icon: "box" },
      { label: "گروه‌ها و مشخصات", href: "/admin/categories", permission: "categories.manage", icon: "layers" },
      { label: "قیمت‌ها", href: "/admin/prices", permission: "prices.manage", icon: "tag" },
      { label: "ربات قیمت روز", href: "/admin/price-bot", permission: "prices.manage", icon: "bot" },
      { label: "رسانه", href: "/admin/media", permission: "media.manage", icon: "image" },
    ],
  },
  {
    title: "محتوا",
    items: [
      { label: "مقاله‌ها", href: "/admin/articles", permission: "content.manage", icon: "file" },
      { label: "صفحه‌های فرود", href: "/admin/landing", permission: "landing.manage", icon: "target" },
      { label: "صفحهٔ اصلی", href: "/admin/homepage", permission: "homepage.manage", icon: "home" },
      { label: "منوها", href: "/admin/navigation", permission: "navigation.manage", icon: "menu" },
    ],
  },
  {
    title: "سیستم",
    items: [
      { label: "سئو و آنالیتیکس", href: "/admin/seo", permission: "seo.manage", icon: "search" },
      { label: "ریدایرکت‌ها", href: "/admin/redirects", permission: "redirects.manage", icon: "route" },
      { label: "تنظیمات کسب‌وکار", href: "/admin/settings", permission: "settings.manage", icon: "settings" },
      { label: "کاربران و نقش‌ها", href: "/admin/users", permission: "users.manage", icon: "shield" },
      { label: "گزارش رویدادها", href: "/admin/audit", permission: "audit.view", icon: "activity" },
      { label: "خطاها و لاگ‌ها", href: "/admin/logs", permission: "system.view", icon: "alert" },
      { label: "سلامت سیستم", href: "/admin/system", permission: "system.view", icon: "server" },
    ],
  },
];
