import { Check, Minus } from "@phosphor-icons/react/dist/ssr";
import { copy } from "@/content";

/**
 * "Antes, y con SYDANEX": qualitative rows only, with a line saying so. Explicit ARIA roles keep
 * table semantics while the rows stack into cards on phones.
 */
export function Comparison() {
  const c = copy.comparison;
  const row = "grid grid-cols-1 gap-y-3 md:grid-cols-[minmax(0,3fr)_minmax(0,4.5fr)_minmax(0,4.5fr)] md:gap-x-8";
  return (
    <section id="comparacion" aria-labelledby="comparacion-title" className="section border-t border-line">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <h2 id="comparacion-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {c.title}
          </h2>
          <p className="mt-5 max-w-[38rem] text-step-1 text-muted">{c.intro}</p>
        </div>

        <div role="table" aria-labelledby="comparacion-title" className="mt-12 md:mt-16">
          <div role="rowgroup" className="hidden md:block">
            <div role="row" className={`${row} border-b border-line-strong pb-4`}>
              <span role="columnheader" className="text-step--1 font-semibold text-subtle">
                {c.columns.aspect}
              </span>
              <span role="columnheader" className="text-step--1 font-semibold text-subtle">
                {c.columns.before}
              </span>
              <span role="columnheader" className="text-step--1 font-semibold text-accent-text">
                {c.columns.after}
              </span>
            </div>
          </div>
          <div role="rowgroup">
            {c.rows.map((r) => (
              <div key={r.aspect} role="row" className={`${row} border-b border-line py-6 md:py-7`}>
                <span role="rowheader" className="font-display text-step-1 font-semibold text-fg">
                  {r.aspect}
                </span>
                <span role="cell" className="flex gap-3 text-step-0 text-muted">
                  <Minus aria-hidden size={18} className="mt-[0.2em] shrink-0 text-n-9" />
                  <span>
                    <span className="sr-only md:hidden">{c.columns.before}: </span>
                    {r.before}
                  </span>
                </span>
                <span role="cell" className="flex gap-3 text-step-0 text-fg">
                  <Check aria-hidden size={18} weight="bold" className="mt-[0.2em] shrink-0 text-accent" />
                  <span>
                    <span className="sr-only md:hidden">{c.columns.after}: </span>
                    {r.after}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-5 text-step--2 text-subtle">{c.source}</p>
      </div>
    </section>
  );
}
