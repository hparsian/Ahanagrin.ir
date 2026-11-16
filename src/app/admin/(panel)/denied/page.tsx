import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { ROLE_LABEL } from "@/lib/constants";

export default async function DeniedPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-steel-200 bg-white p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">⛔</div>
      <h1 className="mt-4 text-lg">دسترسی به این بخش مجاز نیست</h1>
      <p className="mt-2 text-xs leading-6 text-steel-600">
        نقش شما «{ROLE_LABEL[user.role]}» است و اجازهٔ مشاهدهٔ این بخش را ندارد. برای تغییر سطح دسترسی با مدیر ارشد
        سیستم تماس بگیرید.
      </p>
      <Link href="/admin" className="mt-4 inline-block rounded-lg bg-ink-900 px-4 py-2 text-xs text-white">
        بازگشت به داشبورد
      </Link>
    </div>
  );
}
