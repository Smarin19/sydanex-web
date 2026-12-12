import { copy } from "@/content";
import { SectionIndex } from "@/components/ui/SectionIndex";

/** Stack and data care as a spec sheet: tools as a mono row, safeguards as S-01… rows. No icons. */
export function StackSecurity() {
  const s = copy.stack;
  return (
    <section aria-labelledby="stack-title" className="section pt-0">
      <div className="page">
        <SectionIndex id="stack" />
        <div className="grid-page mt-12 lg:mt-16">
          <h2 id="stack-title" className="t-h2 col-span-4 max-w-[18ch] sm:col-span-8 lg:col-span-8">
            {s.title}
          </h2>
        </div>
        <div className="grid-page mt-14 gap-y-12">
          <div className="col-span-4 sm:col-span-8 lg:col-span-4">
            <h3 className="t-micro text-subtle">{s.toolsTitle}</h3>
            <ul className="mt-4 border-t border-line-2">
              {s.tools.map((t) => (
                <li key={t} className="border-b border-line py-3 t-mono text-[14px] text-text">
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-3 t-small text-subtle">{s.toolsNote}</p>
          </div>
          <div className="col-span-4 sm:col-span-8 lg:col-span-7 lg:col-start-6">
            <h3 className="t-micro text-subtle">{s.securityTitle}</h3>
            <dl className="mt-4 border-t border-line-2">
              {s.security.map((item, i) => (
                <div key={item.key} className="grid grid-cols-[56px_1fr] gap-x-[var(--gutter)] border-b border-line py-4 md:grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)]">
                  <span aria-hidden className="t-mono pt-[2px] text-[12px] text-subtle">
                    S-{String(i + 1).padStart(2, "0")}
                  </span>
                  <dt className="font-medium text-fg">{item.title}</dt>
                  <dd className="col-start-2 t-small text-muted md:col-start-auto">{item.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
