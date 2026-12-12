import { copy, site } from "@/content";
import { formatCop } from "@/lib/format";

/**
 * How SYDANEX charges, without invented prices. The receipt is an illustrative object that explains
 * phased payment; "desde" amounts appear only once they exist in site.ts.
 */
export function Pricing() {
  const p = copy.pricing;
  const prices = site.pricing.startingPrices;
  return (
    <section id="precios" aria-labelledby="precios-title" className="section">
      <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <h2 id="precios-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {p.title}
          </h2>
          <p className="mt-5 max-w-[34rem] text-step-1 text-muted">{p.intro}</p>
          <dl className="mt-10 space-y-7">
            {p.rules.map((r) => (
              <div key={r.title}>
                <dt className="text-step-1 font-semibold text-fg">{r.title}</dt>
                <dd className="mt-1.5 max-w-[32rem] text-step-0 text-muted">{r.body}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-12 font-sans text-step-0 font-semibold text-fg">{p.factorsTitle}</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
            {p.factors.map((f) => (
              <li key={f} className="flex gap-3 text-step--1 text-muted">
                <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <figure className="lg:col-span-5 lg:col-start-8">
          <div
            data-theme="paper"
            className="relative mx-auto max-w-[26rem] bg-paper px-6 pb-10 pt-7 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/14px_100%] md:px-8"
          >
            <figcaption className="flex items-baseline justify-between gap-4 border-b border-dashed border-ink/30 pb-4">
              <span className="font-display text-step-0 font-semibold">{p.receiptTitle}</span>
              <span className="shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-ink-muted">
                {p.receiptNote}
              </span>
            </figcaption>
            <ul className="mt-4 space-y-3.5 font-mono text-[0.8rem]">
              {p.receipt.map((line) => (
                <li key={line.item} className="flex items-baseline gap-2">
                  <span>{line.item}</span>
                  <span aria-hidden className="min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-ink/40" />
                  <span className="text-right font-semibold text-ink-blue">{line.value}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-dashed border-ink/30 pt-4 text-[0.82rem] leading-relaxed text-ink-muted">
              {prices.length > 0 ? (
                <ul className="space-y-2 font-mono">
                  {prices.map((pr) => (
                    <li key={pr.label} className="flex justify-between gap-3">
                      <span>{pr.label}</span>
                      <span className="text-ink">
                        {p.fromLabel} {formatCop(pr.fromCop)} COP
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{p.receiptFooter}</p>
              )}
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
