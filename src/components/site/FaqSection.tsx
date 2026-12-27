import type { FaqItem } from "@/lib/faq";
import { ChevronIcon } from "@/components/ui/Icons";

export function FaqSection({
  items,
  headingId = "faq-heading",
  title = "پرسش‌های متداول",
  subtitle,
}: {
  items: FaqItem[];
  headingId?: string;
  title?: string;
  subtitle?: string;
}) {
  if (!items.length) return null;

  return (
    <section className="mt-10 border-t border-[#CDD1D6] pt-8" aria-labelledby={headingId}>
      <div className="mb-4">
        <p className="eyebrow text-[#C2410C]">سوالات پرتکرار</p>
        <h2 id={headingId} className="mt-2 text-lg text-[#15181C] sm:text-xl">
          {title}
        </h2>
        {subtitle ? <p className="mt-1.5 text-xs leading-6 text-[#5B6470]">{subtitle}</p> : null}
      </div>

      <div className="divide-y divide-[#CDD1D6] rounded-md border border-[#CDD1D6] bg-[#FFFFFF] px-5 shadow-card">
        {items.map((faq) => (
          <details key={faq.question} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[#15181C] transition-colors hover:text-[#C2410C] group-open:text-[#C2410C] marker:hidden [&::-webkit-details-marker]:hidden">
              <span>{faq.question}</span>
              <ChevronIcon className="h-4 w-4 shrink-0 text-[#5B6470] transition-transform duration-200 group-open:-rotate-90 group-open:text-[#F26B1D]" />
            </summary>
            <p className="mt-2.5 text-xs leading-7 text-[#474E58] sm:text-sm sm:leading-7">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
