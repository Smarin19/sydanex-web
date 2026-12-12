import { copy, site } from "@/content";
import { formatCop } from "@/lib/format";
import { GridLines } from "@/components/ui/GridLines";
import { SectionIndex } from "@/components/ui/SectionIndex";

/**
 * How SYDANEX charges, without invented prices (03 §5.9 Pricing): no entrance animation (prices are
 * facts), a phase table labelled as an illustration, what drives the cost, and the CTA repeated.
 * "Desde" amounts appear only once they exist in site.ts, in Martian Mono numerals.
 */
export function Pricing() {
  const p = copy.pricing;
  const prices = site.pricing.startingPrices;
  return (
    <section id="precios" aria-labelledby="precios-title" className="section relative">
      {/* Desktop only: on narrow screens the hairlines would cross the body copy. */}
      <GridLines className="hidden lg:block" />
      <div className="page relative">
        <SectionIndex id="precios" />
        <div className="grid-page mt-12 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-5">
            <h2 id="precios-title" className="t-h2">
              {p.title}
            </h2>
            <p className="t-body-l mt-8 max-w-[40ch] text-muted">{p.intro}</p>
            <dl className="mt-12 border-t border-line-2">
              {p.rules.map((r) => (
                <div key={r.title} className="border-b border-line py-5">
                  <dt className="font-semibold text-fg">{r.title}</dt>
                  <dd className="mt-1 t-small text-muted">{r.body}</dd>
                </div>
              ))}
            </dl>
            <a href="#contacto" className="btn btn-primary mt-12">
              {copy.cta}
            </a>
          </div>

          <div className="col-span-4 mt-16 sm:col-span-8 lg:col-span-6 lg:col-start-7 lg:mt-0">
            <div className="flex items-baseline justify-between gap-6 border-b border-line-2 bg-bg pb-3">
              <h3 id="precios-ejemplo" className="font-display text-[19px] font-semibold text-fg">
                {p.receiptTitle}
              </h3>
              <span className="t-micro shrink-0 text-subtle">{p.receiptNote}</span>
            </div>
            <table aria-labelledby="precios-ejemplo" className="w-full border-collapse bg-bg text-left">
              <tbody>
                {p.receipt.map((line, i) => (
                  <tr key={line.item} className="border-b border-line">
                    <th scope="row" className="w-[56px] py-4 pl-0 align-baseline t-mono text-[12px] font-normal text-subtle">
                      F-{String(i).padStart(2, "0")}
                    </th>
                    <td className="py-4 align-baseline text-text">{line.item}</td>
                    <td className="py-4 text-right align-baseline t-mono text-[13px] text-fg">{line.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="bg-bg py-4 t-small text-muted">
              {prices.length > 0 ? (
                <ul className="border-b border-line-2">
                  {prices.map((pr) => (
                    <li key={pr.label} className="flex justify-between gap-4 border-t border-line py-3">
                      <span>{pr.label}</span>
                      <span className="t-mono text-fg">
                        {p.fromLabel} {formatCop(pr.fromCop)} COP
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{p.receiptFooter}</p>
              )}
            </div>

            <h3 className="mt-12 t-micro text-subtle">{p.factorsTitle}</h3>
            <ol className="mt-4 border-t border-line-2 bg-bg">
              {p.factors.map((f, i) => (
                <li key={f} className="grid grid-cols-[56px_1fr] border-b border-line py-3 t-small text-text">
                  <span aria-hidden className="t-mono text-[12px] text-subtle">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {f}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
