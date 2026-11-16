import Link from "next/link";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <>
      <nav aria-label="مسیر صفحه" className="text-xs text-steel-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={`${item.href}-${index}`} className="flex items-center gap-1.5">
                {isLast ? (
                  <span aria-current="page" className="text-steel-600">
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link href={item.href} className="transition-colors hover:text-ember-600">
                      {item.name}
                    </Link>
                    <span aria-hidden="true" className="text-steel-300">
                      /
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      {items.length > 1 ? <JsonLd data={breadcrumbJsonLd(items)} /> : null}
    </>
  );
}
