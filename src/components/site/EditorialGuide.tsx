import Link from "next/link";
import type { EditorialGuide as Guide } from "@/lib/editorial-static";
import { encodePath } from "@/lib/slug";

export function EditorialGuide({ guide, headingId }: { guide?: Guide; headingId: string }) {
  if (!guide) return null;
  return (
    <section aria-labelledby={headingId} className="my-8 min-w-0 rounded-2xl border border-[#D5DDD3] bg-[#F5F7F1] p-5 text-ink-900 sm:p-7">
      <h2 id={headingId} className="text-lg font-bold leading-relaxed sm:text-xl">{guide.heading}</h2>
      <p className="mt-2 text-sm leading-8 text-steel-700">{guide.intro}</p>
      {guide.checks?.length ? (
        <ul className="mt-3 list-disc space-y-1 ps-5 text-sm leading-7 text-steel-700">
          {guide.checks.map((check) => <li key={check}>{check}</li>)}
        </ul>
      ) : null}
      <ul className="mt-4 flex min-w-0 flex-wrap gap-2">
        {guide.links.map((link) => (
          <li key={link.href} className="min-w-0 max-w-full">
            <Link href={encodePath(link.href)} prefetch={false}
              className="inline-flex min-h-11 max-w-full items-center rounded-lg border border-[#BCCBBB] bg-white px-3 py-2 text-sm font-medium leading-6 text-[#264B31] [overflow-wrap:anywhere] hover:border-[#264B31] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#264B31]">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
