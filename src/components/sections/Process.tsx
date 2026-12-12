import type { CSSProperties } from "react";
import { copy, site } from "@/content";
import { GridLines } from "@/components/ui/GridLines";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { SectionIndex } from "@/components/ui/SectionIndex";

/**
 * A genuine sequence, so the step numbers carry information. Sticky stack (T4): each step pins under
 * the header, offset 12px per step; the covered card scales to .94 and dims (CSS scroll-driven where
 * supported, plain stacking elsewhere and on mobile).
 */
export function Process() {
  const p = copy.process;
  return (
    <section id="proceso" aria-labelledby="proceso-title" className="section relative bg-bg">
      {/* Desktop only: on narrow screens the hairlines would cross the body copy. */}
      <GridLines className="hidden lg:block" />
      <div className="page relative">
        <SectionIndex id="proceso" />
        <div className="grid-page mt-12 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+48px)]">
              <RevealHeading id="proceso-title" className="t-h2 max-w-[16ch]">
                {p.title}
              </RevealHeading>
            </div>
          </div>
          <ol className="col-span-4 mt-12 sm:col-span-8 lg:col-span-6 lg:col-start-7 lg:mt-0">
            {p.steps.map((step, i) => (
              <li key={step.key} className="stack-card pb-6" style={{ "--i": i } as CSSProperties}>
                <div className="border border-line-2 bg-surface p-6 md:p-8">
                  <div className="flex items-baseline justify-between gap-4 border-b border-line pb-5">
                    <p className="t-numeral text-[44px] text-fg md:text-[56px]">
                      <span className="sr-only">Paso </span>
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <p className="t-micro text-subtle">{site.timings[step.key]}</p>
                  </div>
                  <h3 className="t-h3 mt-6">{step.title}</h3>
                  <p className="mt-3 max-w-[48ch] text-muted">{step.body}</p>
                  <dl className="mt-6 grid gap-1 border-t border-line pt-4 sm:grid-cols-[120px_1fr]">
                    <dt className="t-micro text-subtle">{p.deliverableLabel}</dt>
                    <dd className="t-small text-text">{step.deliverable}</dd>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
