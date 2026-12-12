import { copy, fmt, site } from "@/content";
import { SectionIndex } from "@/components/ui/SectionIndex";

/**
 * Native exclusive accordion (<details name>): keyboard and screen-reader accessible without JS,
 * one answer open at a time, height animated where ::details-content is supported (280ms ease-out).
 */
export function Faq() {
  const f = copy.faq;
  const vars = { demoTime: site.timings.demo, phaseTime: site.timings.implementacion };
  return (
    <section id="preguntas" aria-labelledby="faq-title" className="section bg-bg">
      <div className="page">
        <SectionIndex id="preguntas" />
        <div className="grid-page mt-12 gap-y-10 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-4">
            <h2 id="faq-title" className="t-h2 lg:sticky lg:top-[calc(var(--header-h)+48px)]">
              {f.title}
            </h2>
          </div>
          <div className="col-span-4 sm:col-span-8 lg:col-span-7 lg:col-start-6">
            {f.items.map((item, i) => (
              <details key={item.q} name="faq" className="faq-item border-b border-line-2 first:border-t">
                <summary className="grid cursor-pointer grid-cols-[40px_1fr_20px] items-baseline gap-x-4 py-6 transition-colors duration-[180ms] [@media(hover:hover)]:hover:text-fg">
                  <span aria-hidden className="t-mono text-[12px] text-subtle">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-[19px] font-semibold leading-snug text-fg md:text-[21px]">{item.q}</span>
                  <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className="faq-plus self-center text-muted" stroke="currentColor" strokeWidth="1">
                    <path d="M7 1v12M1 7h12" />
                  </svg>
                </summary>
                <p className="max-w-[60ch] pb-7 pl-14 text-muted">{fmt(item.a, vars)}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
