import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { ROLE_LABEL } from "@/lib/constants";

export default async function DeniedPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-[#CFD2C8] bg-white p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-lg font-bold text-[#111412]">دسترسی به این بخش مجاز نیست</h1>
      <p className="mt-2 text-xs leading-6 text-[#545A56]">
        نقش شما «{ROLE_LABEL[user.role]}» است و اجازهٔ مشاهدهٔ این بخش را ندارد. برای تغییر سطح دسترسی با مدیر ارشد
        سیستم تماس بگیرید.
      </p>
      <Link
        href="/admin"
        className="mt-5 inline-block rounded-lg bg-[#24382F] px-4 py-2 text-xs font-medium text-[#F0F0E9] hover:bg-[#111412]"
      >
        بازگشت به داشبورد
      </Link>
    </div>
  );
}
