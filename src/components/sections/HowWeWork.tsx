import { CaretDown } from "@phosphor-icons/react/dist/ssr";
import { copy, fmt, site } from "@/content";
import { formatCop } from "@/lib/format";
import { RevealHeading } from "@/components/ui/RevealHeading";

/**
 * "Cómo trabajamos": the process (a real sequence, so the step number carries information), how we
 * charge (an illustrative receipt; "desde" amounts only once they exist in site.ts) and the promises,
 * in one compact section. Phones swipe through the steps horizontally (scroll snap, native).
 */
export function HowWeWork() {
  const p = copy.process;
  const pr = copy.pricing;
  const c = copy.commitments;
  const prices = site.pricing.startingPrices;
  return (
    <section id="proceso" aria-labelledby="proceso-title" className="section border-t border-line">
      <div className="container-page">
        <RevealHeading id="proceso-title" className="display-wide max-w-[46rem] text-step-4 font-[680] tracking-[-0.02em]">
          {p.title}
        </RevealHeading>

        <ol aria-label={p.stepsLabel} className="steps mt-8 md:mt-14">
          {p.steps.map((step, i) => (
            <li key={step.key} className="step">
              <span aria-hidden className="step-dot" />
              <p className="font-mono text-step--2 text-accent-text">
                <span className="sr-only">Paso </span>
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-step-1 font-semibold tracking-[-0.01em] md:text-step-2">{step.title}</h3>
              <p className="mt-2 text-step--1 text-muted md:text-step-0">{step.body}</p>
              <dl className="mt-4 space-y-2.5 text-step--1">
                <div>
                  <dt className="text-subtle">{p.timeLabel}</dt>
                  <dd className="mt-0.5 font-medium text-fg">{site.timings[step.key]}</dd>
                </div>
                <div>
                  <dt className="text-subtle">{p.deliverableLabel}</dt>
                  <dd className="mt-0.5 text-text">{step.deliverable}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
        <p aria-hidden className="mt-2 text-step--2 text-subtle md:hidden">
          {p.swipeHint} →
        </p>

        <div className="mt-10 grid gap-10 md:mt-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            {/* "Precios" in the menu lands here; the margin clears the header and the phone chapter strip. */}
            <h3 id="precios" className="scroll-mt-12 font-display text-step-2 font-semibold text-fg">
              {pr.title}
            </h3>
            <p className="mt-2 max-w-[30rem] text-step--1 text-muted">{pr.intro}</p>
            <figure className="mt-5">
              <div
                data-theme="paper"
                className="relative max-w-[26rem] bg-paper px-5 pb-8 pt-5 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/14px_100%] md:px-7 md:pt-6"
              >
                <figcaption className="flex items-baseline justify-between gap-4 border-b border-dashed border-ink/30 pb-3">
                  <span className="font-display text-step--1 font-semibold">{pr.receiptTitle}</span>
                  <span className="shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.06em] text-ink-muted">
                    {pr.receiptNote}
                  </span>
                </figcaption>
                <ul className="mt-3 space-y-3 font-mono text-[0.78rem]">
                  {pr.receipt.map((line) => (
                    <li key={line.item} className="flex items-baseline gap-2">
                      <span>{line.item}</span>
                      <span aria-hidden className="min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-ink/40" />
                      <span className="text-right font-semibold text-ink-blue">{line.value}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 border-t border-dashed border-ink/30 pt-3 text-[0.8rem] leading-relaxed text-ink-muted">
                  {prices.length > 0 ? (
                    <ul className="space-y-2 font-mono">
                      {prices.map((price) => (
                        <li key={price.label} className="flex justify-between gap-3">
                          <span>{price.label}</span>
                          <span className="text-ink">
                            {pr.fromLabel} {formatCop(price.fromCop)} COP
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>{pr.receiptFooter}</p>
                  )}
                </div>
              </div>
            </figure>
            <details className="faq-item group mt-4 max-w-[26rem] border-b border-line">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-step--1 font-semibold text-fg">
                {pr.factorsTitle}
                <CaretDown aria-hidden size={16} className="faq-icon-caret shrink-0 text-muted" />
              </summary>
              <ul className="space-y-2 pb-4 pt-1">
                {pr.factors.map((f) => (
                  <li key={f} className="flex gap-3 text-step--1 text-muted">
                    <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" />
                    {f}
                  </li>
                ))}
              </ul>
            </details>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <h3 id="compromisos" className="font-display text-step-2 font-semibold text-fg">
              {c.title}
            </h3>
            <ul className="mt-4">
              {c.items.map((item) => (
                <li key={item.title} className="border-t border-line-strong py-4 last:border-b md:py-5">
                  <p className="text-step-0 font-semibold leading-snug text-fg md:text-step-1">
                    {fmt(item.title, { whatsappReply: site.whatsappReply })}
                  </p>
                  <p className="mt-1 text-step--1 text-muted">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
