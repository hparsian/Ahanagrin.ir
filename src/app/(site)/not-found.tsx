import Link from "next/link";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden bg-[#15181C] text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(242,107,29,0.16),transparent_60%)]"
        aria-hidden="true"
      />
      <div className="blueprint pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="container-page relative flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p
          className="select-none text-[5.5rem] font-extrabold leading-none text-transparent tabular-nums [-webkit-text-stroke:1.5px_#F26B1D] sm:text-[8rem]"
          aria-hidden="true"
        >
          ۴۰۴
        </p>
        <p className="eyebrow eyebrow-dark mt-4">خطای ۴۰۴</p>
        <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">این صفحه پیدا نشد</h1>
        <p className="mt-4 max-w-lg text-sm leading-7 text-[#C5CAD0]">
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
            className="field px-4 py-2.5 text-sm"
          />
          <button type="submit" className="btn btn-primary shrink-0 px-5 py-2.5">
            جست‌وجو
          </button>
        </form>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <ButtonLink href={PUBLIC_ROUTES.home}>صفحهٔ اصلی</ButtonLink>
          <ButtonLink href={PUBLIC_ROUTES.products} variant="dark">
            کاتالوگ محصولات
          </ButtonLink>
          <ButtonLink href={PUBLIC_ROUTES.prices} variant="dark">
            قیمت روز
          </ButtonLink>
          <ButtonLink href={PUBLIC_ROUTES.calculator} variant="dark">
            محاسبه‌گر وزن
          </ButtonLink>
          <ButtonLink href={PUBLIC_ROUTES.contact} variant="dark">
            تماس با ما
          </ButtonLink>
        </div>
        <p className="mt-8 text-2xs text-[#9AA1AA]">
          اگر مطمئن هستید این صفحه باید وجود داشته باشد،{" "}
          <Link href={PUBLIC_ROUTES.contact} className="font-semibold text-[#FF9F66] underline underline-offset-4 hover:text-white">
            به ما اطلاع دهید
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
