import { Plus } from "@phosphor-icons/react/dist/ssr";
import { copy, fmt, site } from "@/content";

/** Native <details>: keyboard and screen-reader accessible without JS; height animates where supported. */
export function Faq() {
  const f = copy.faq;
  const vars = { demoTime: site.timings.demo, phaseTime: site.timings.implementacion };
  return (
    <section id="preguntas" aria-labelledby="faq-title" className="section border-t border-line bg-surface/40">
      <div className="container-page grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="faq-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em] lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
            {f.title}
          </h2>
        </div>
        <div className="lg:col-span-8">
          {f.items.map((item) => (
            <details key={item.q} className="faq-item group border-b border-line-strong first:border-t">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-step-1 font-semibold text-fg transition-colors hover:text-accent-text">
                {item.q}
                <Plus aria-hidden size={20} className="faq-icon shrink-0 text-muted" />
              </summary>
              <p className="max-w-[44rem] pb-7 text-step-0 text-muted">{fmt(item.a, vars)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
