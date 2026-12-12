import { copy } from "@/content";
import { SectionIndex } from "@/components/ui/SectionIndex";

/**
 * "Antes vs. con SYDANEX" as a spec table (03 §5.9). The page has just turned dark again (T3), and
 * the table carries the same contrast: the "Antes" column is set on paper, the SYDANEX column on navy.
 * Qualitative rows only, with a source line saying so. Explicit ARIA roles keep table semantics
 * even though the rows are laid out as grids.
 */
export function Comparison() {
  const c = copy.comparison;
  const row =
    "grid grid-cols-1 border-b border-line-2 md:grid-cols-[minmax(0,3fr)_minmax(0,4.5fr)_minmax(0,4.5fr)]";
  return (
    <section id="comparacion" aria-labelledby="comparacion-title" className="section">
      <div className="page">
        <SectionIndex id="comparacion" />
        <div className="grid-page mt-12 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-7">
            <h2 id="comparacion-title" className="t-h2">
              {c.title}
            </h2>
            <p className="t-body-l mt-8 max-w-[48ch] text-muted">{c.intro}</p>
          </div>
        </div>

        <div role="table" aria-labelledby="comparacion-title" className="mt-14 border-t border-line-2">
          <div role="rowgroup">
            <div role="row" className={`${row} hidden md:grid`}>
              <span role="columnheader" className="py-4 pr-6 t-micro text-subtle">
                {c.columns.aspect}
              </span>
              <span role="columnheader" data-theme="light" className="bg-bg px-6 py-4">
                <span className="block t-micro text-fg">{c.columns.before}</span>
                <span className="mt-1 block t-small text-muted">{c.beforeNote}</span>
              </span>
              <span role="columnheader" className="border-l border-line-2 px-6 py-4">
                <span className="flex items-center gap-2 t-micro text-fg">
                  <span aria-hidden className="dot-live" />
                  {c.columns.after}
                </span>
                <span className="mt-1 block t-small text-muted">{c.afterNote}</span>
              </span>
            </div>
          </div>
          <div role="rowgroup">
            {c.rows.map((r, i) => (
              <div key={r.aspect} role="row" className={row}>
                <span role="rowheader" className="flex items-baseline gap-4 py-5 pr-6 md:py-7">
                  <span aria-hidden className="t-mono text-[12px] text-subtle">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-[19px] font-semibold leading-snug text-fg">{r.aspect}</span>
                </span>
                <span role="cell" data-theme="light" className="bg-bg px-5 py-4 md:px-6 md:py-7">
                  <span className="mb-1 block t-micro text-subtle md:hidden">{c.columns.before}</span>
                  <span className="text-muted">{r.before}</span>
                </span>
                <span role="cell" className="px-5 py-4 md:border-l md:border-line-2 md:px-6 md:py-7">
                  <span className="mb-1 block t-micro text-subtle md:hidden">{c.columns.after}</span>
                  <span className="text-fg">{r.after}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-6 flex items-center gap-3 t-micro text-subtle">
          <span aria-hidden className="cross" />
          {c.source}
        </p>
      </div>
    </section>
  );
}
