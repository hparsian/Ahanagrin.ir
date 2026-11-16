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
          className="w-full rounded-xl border border-steel-300 px-4 py-2.5 text-sm focus:border-ember-500 focus:outline-none"
        />
        <button type="submit" className="rounded-xl bg-ink-900 px-4 py-2.5 text-sm text-white">
          جست‌وجو
        </button>
      </form>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href={PUBLIC_ROUTES.home}>صفحهٔ اصلی</ButtonLink>
        <ButtonLink href={PUBLIC_ROUTES.products} variant="outline">
          محصولات
        </ButtonLink>
        <ButtonLink href={PUBLIC_ROUTES.contact} variant="outline">
          تماس با ما
        </ButtonLink>
      </div>
      <p className="mt-8 text-2xs text-steel-400">
        اگر مطمئن هستید این صفحه باید وجود داشته باشد،{" "}
        <Link href={PUBLIC_ROUTES.contact} className="link-underline">
          به ما اطلاع دهید
        </Link>
        .
      </p>
    </div>
  );
}
