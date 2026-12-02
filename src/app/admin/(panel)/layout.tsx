import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/Shell";
import type { CommandPaletteItem } from "@/components/admin/CommandPalette";
import { ADMIN_NAV } from "@/lib/admin-nav";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "پنل مدیریت",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [settings, newInquiries] = await Promise.all([
    getSettings(),
    prisma.inquiry.count({ where: { status: "NEW" } }).catch(() => 0),
  ]);

  const groups = ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => can(user.role, item.permission)),
  })).filter((group) => group.items.length > 0);

  const quickActions: CommandPaletteItem[] = [
    ...(can(user.role, "products.manage")
      ? [{ label: "افزودن محصول جدید", href: "/admin/products/new", group: "اقدام سریع", icon: "box" }]
      : []),
    ...(can(user.role, "prices.manage")
      ? [{ label: "ثبت یا ویرایش قیمت روز", href: "/admin/prices", group: "اقدام سریع", icon: "tag" }]
      : []),
    ...(can(user.role, "content.manage")
      ? [{ label: "نوشتن مقالهٔ جدید", href: "/admin/articles/new", group: "اقدام سریع", icon: "file" }]
      : []),
    ...(can(user.role, "landing.manage")
      ? [{ label: "ایجاد صفحهٔ فرود سئو", href: "/admin/landing/new", group: "اقدام سریع", icon: "target" }]
      : []),
    ...(can(user.role, "inquiries.view")
      ? [{ label: "صف استعلام‌های جدید", href: "/admin/inquiries?status=NEW", group: "اقدام سریع", icon: "inbox" }]
      : []),
  ];

  return (
    <AdminShell
      user={user}
      brandName={settings.brandName}
      logoUrl={settings.logoUrl}
      newInquiries={newInquiries}
      groups={groups}
      quickActions={quickActions}
    >
      {children}
    </AdminShell>
  );
}
