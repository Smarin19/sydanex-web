import { copy, fmt, site } from "@/content";
import { SectionIndex } from "@/components/ui/SectionIndex";

/** Risk reversal as written commitments (03 §3 C7): a spec table, C-01…, static text, no tickers.
 * Rows are grids, so explicit ARIA roles keep the table semantics. */
export function Commitments() {
  const c = copy.commitments;
  return (
    <section aria-labelledby="compromisos-title" className="section">
      <div className="page">
        <SectionIndex id="compromisos" />
        <h2 id="compromisos-title" className="t-h2 mt-12 lg:mt-16">
          {c.title}
        </h2>
        <table role="table" className="mt-14 w-full border-collapse text-left">
          <caption className="sr-only">{c.title}</caption>
          <tbody role="rowgroup">
            {c.items.map((item, i) => (
              <tr key={item.title} role="row" className="grid grid-cols-[64px_1fr] gap-x-[var(--gutter)] gap-y-2 border-t border-line-2 py-7 last:border-b md:grid-cols-[96px_minmax(0,7fr)_minmax(0,5fr)] md:items-baseline">
                <th scope="row" role="rowheader" className="t-mono pt-1 text-[12px] font-normal text-subtle">
                  C-{String(i + 1).padStart(2, "0")}
                </th>
                <td role="cell" className="t-h3">{fmt(item.title, { responseTime: site.responseTime })}</td>
                <td role="cell" className="col-start-2 max-w-[44ch] text-muted md:col-start-auto">{item.body}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
