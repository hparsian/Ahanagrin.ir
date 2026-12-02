import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpLeft, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { getCurrentUser } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { Logo } from "@/components/site/Logo";

export const metadata: Metadata = {
  title: "ورود به پنل مدیریت",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/admin");
  const settings = await getSettings();

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#111412] px-4 py-12">
      <div className="blueprint pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-white shadow-lift md:grid-cols-5">
        <div className="hidden flex-col justify-between bg-[#181E1B] p-8 text-[#F0F0E9] md:col-span-2 md:flex">
          <div>
            <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} tone="dark" compact />
            <p className="mt-6 text-lg font-bold leading-snug text-white">میز کار یکپارچهٔ فروش، کاتالوگ و قیمت روز</p>
            <p className="mt-3 text-xs leading-6 text-[#B8BDB3]">
              مدیریت استعلام‌های مشتریان، به‌روزرسانی گروهی نرخ محصولات و پایش سئو از یک پنل متمرکز.
            </p>
          </div>
          <div className="space-y-3 border-t border-white/10 pt-5 text-2xs text-[#B8BDB3]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#9BBE72]" aria-hidden="true" />
              <span>نشست امن و کنترل دسترسی بر پایهٔ نقش (RBAC)</span>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-2xs font-medium text-[#9BBE72] hover:underline"
            >
              <span>بازگشت به وب‌سایت عمومی</span>
              <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="p-6 sm:p-8 md:col-span-3">
          <div className="md:hidden">
            <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} compact />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#111412] md:mt-0">ورود به پنل مدیریت</h1>
          <p className="mt-1 text-xs leading-6 text-[#545A56]">
            برای مدیریت محصولات، استعلام‌ها و محتوا وارد شوید.
          </p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
