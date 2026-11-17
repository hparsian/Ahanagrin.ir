import Link from "next/link";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">خطای ۴۰۴</p>
      <h1 className="mt-4 text-3xl sm:text-4xl">این صفحه پیدا نشد</h1>
      <p className="mt-4 max-w-lg text-sm leading-7 text-steel-600">
        آدرس وارد‌شده وجود ندارد یا محصول/مقالهٔ مورد نظر حذف یا جابه‌جا شده است. از مسیرهای زیر ادامه دهید یا
        عبارت مورد نظر را جست‌وجو کنید.
      </p>
      <form action="/search" className="mt-6 flex w-full max-w-md gap-2">
        <label htmlFor="notfound-q" className="sr-only">
          جست‌وجو
        </label>
        <input
          id="notfound-q"
          name="q"
          placeholder="جست‌وجو در محصولات و مقالات"
          className="w-full rounded-xl border border-steel-300 bg-white px-4 py-2.5 text-sm text-ink-900 focus:border-ember-500 focus:outline-none"
        />
        <button type="submit" className="shrink-0 rounded-xl bg-ink-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-ink-800">
          جست‌وجو
        </button>
      </form>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href={PUBLIC_ROUTES.home}>صفحهٔ اصلی</ButtonLink>
        <ButtonLink href={PUBLIC_ROUTES.products} variant="outline">
          کاتالوگ محصولات
        </ButtonLink>
        <ButtonLink href={PUBLIC_ROUTES.prices} variant="outline">
          قیمت روز
        </ButtonLink>
        <ButtonLink href={PUBLIC_ROUTES.calculator} variant="outline">
          محاسبه‌گر وزن
        </ButtonLink>
        <ButtonLink href={PUBLIC_ROUTES.contact} variant="outline">
          تماس با ما
        </ButtonLink>
      </div>
      <p className="mt-8 text-2xs text-steel-500">
        اگر مطمئن هستید این صفحه باید وجود داشته باشد،{" "}
        <Link href={PUBLIC_ROUTES.contact} className="link-underline text-ink-800">
          به ما اطلاع دهید
        </Link>
        .
      </p>
    </div>
  );
}
