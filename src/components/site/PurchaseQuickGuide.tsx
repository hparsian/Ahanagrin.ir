import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { PUBLIC_ROUTES } from "@/lib/constants";

type GuideLink = { href: string; label: string };
type Props = {
  heading: string;
  lead: string;
  checklist: readonly string[];
  quoteHref: string;
  categoryLink?: GuideLink;
  links: readonly GuideLink[];
  products: readonly { slug: string; name: string }[];
};

export function PurchaseQuickGuide({ heading, lead, checklist, quoteHref, categoryLink, links, products }: Props) {
  return (
    <section aria-labelledby="purchase-quick-guide" className="mb-6 min-w-0 rounded-xl border border-steel-200 bg-white p-4 sm:p-6">
      <h2 id="purchase-quick-guide" className="text-lg font-bold text-ink-950">{heading}</h2>
      <p className="mt-2 text-sm leading-7 text-steel-700">{lead}</p>
      <p className="mt-3 text-xs font-semibold text-ink-950">در استعلام بنویسید:</p>
      <ul className="mt-1 list-disc space-y-0.5 ps-4 text-sm leading-7 text-steel-700">
        {checklist.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <ButtonLink href={quoteHref} variant="dark" size="sm">درخواست استعلام قیمت</ButtonLink>
        {categoryLink ? <Link className="text-sm font-semibold text-[#2D4831] underline underline-offset-4" href={categoryLink.href}>{categoryLink.label}</Link> : null}
      </div>
      {(products.length > 0 || links.length > 0) ? (
        <ul className="mt-4 grid gap-2 border-t border-steel-200 pt-3 sm:grid-cols-2" aria-label="مشخصات کالا و راهنماهای مرتبط">
          {products.map((p) => (
            <li key={p.slug}>
              <Link className="block rounded-md bg-steel-50 px-3 py-2 text-xs font-semibold leading-6 text-ink-950 hover:underline" href={`${PUBLIC_ROUTES.products}/${p.slug}`}>{p.name}</Link>
            </li>
          ))}
          {links.map((link) => (
            <li key={link.href}>
              <Link className="block rounded-md bg-steel-50 px-3 py-2 text-xs font-semibold leading-6 text-ink-950 hover:underline" href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
