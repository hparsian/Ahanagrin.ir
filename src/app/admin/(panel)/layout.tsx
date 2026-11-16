import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/Shell";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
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

  return (
    <AdminShell
      user={user}
      brandName={settings.brandName}
      logoUrl={settings.logoUrl}
      newInquiries={newInquiries}
    >
      {children}
    </AdminShell>
  );
}
