import { copy, fmt, site } from "@/content";

/** Promises as a ledger: the statement carries the weight, the line below makes it checkable. */
export function Commitments() {
  const c = copy.commitments;
  return (
    <section aria-labelledby="compromisos-title" className="section border-t border-line bg-surface/40">
      <div className="container-page">
        <h2 id="compromisos-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
          {c.title}
        </h2>
        <ul className="mt-12 md:mt-16">
          {c.items.map((item) => (
            <li
              key={item.title}
              className="grid gap-3 border-t border-line-strong py-8 md:grid-cols-12 md:items-baseline md:gap-8 md:py-10"
            >
              <h3 className="text-step-3 font-[640] leading-[1.12] tracking-[-0.015em] md:col-span-7">
                {fmt(item.title, { responseTime: site.responseTime })}
              </h3>
              <p className="max-w-[28rem] text-step-0 text-muted md:col-span-5">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
