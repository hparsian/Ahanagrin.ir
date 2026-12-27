import Link from "next/link";

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ items, tone = "light" }: { items: Crumb[]; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <>
      <nav aria-label="مسیر صفحه" className={`text-xs ${dark ? "text-[#C5CAD0]" : "text-steel-500"}`}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={`${item.href}-${index}`} className="flex items-center gap-1.5">
                {isLast ? (
                  <span aria-current="page" className={dark ? "text-[#9AA1AA]" : "text-steel-600"}>
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link href={item.href} className={`transition-colors ${dark ? "hover:text-[#FF9F66]" : "hover:text-ember-600"}`}>
                      {item.name}
                    </Link>
                    <span aria-hidden="true" className={dark ? "text-[#5B6470]" : "text-steel-300"}>
                      /
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
