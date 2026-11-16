import type { Metadata } from "next";
import { redirect } from "next/navigation";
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
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-12">
      <div className="blueprint pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative w-full max-w-sm">
        <div className="rounded-2xl border border-white/10 bg-white p-6 shadow-lift">
          <Logo brandName={settings.brandName} logoUrl={settings.logoUrl} compact />
          <h1 className="mt-5 text-lg">ورود به پنل مدیریت</h1>
          <p className="mt-1 text-xs text-steel-500">
            برای مدیریت محصولات، استعلام‌ها و محتوا وارد شوید.
          </p>
          <LoginForm />
        </div>
        <p className="mt-4 text-center text-2xs text-steel-500">
          آهن آگرین — پنل مدیریت داخلی · دسترسی بدون مجوز ممنوع است
        </p>
      </div>
    </div>
  );
}
