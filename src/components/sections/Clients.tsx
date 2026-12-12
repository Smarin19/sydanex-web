import { copy } from "@/content";
import { visibleClients } from "@/content/clients";
import { withBase } from "@/lib/base-path";

/**
 * Real client logos only, as a static hairline row (03 §4 #17: no marquee, no "your logo here"
 * slots). Renders nothing until src/content/clients.ts has an entry with written permission.
 */
export function Clients() {
  const items = visibleClients();
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="clientes-title" className="bg-bg py-12 md:py-16">
      <div className="page">
        <h2 id="clientes-title" className="t-micro font-normal text-subtle">
          {copy.clients.title}
        </h2>
        <ul className="mt-6 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-6">
          {items.map((c) => {
            const img = (
              // eslint-disable-next-line @next/next/no-img-element -- static export, monochrome SVG logos
              <img src={withBase(c.logo)} alt={c.name} className="h-7 w-auto max-w-[70%] object-contain opacity-80" />
            );
            return (
              <li key={c.name} className="grid h-24 place-items-center border-b border-r border-line">
                {c.url ? (
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="grid h-full w-full place-items-center">
                    {img}
                    <span className="sr-only"> {copy.a11y.newTab}</span>
                  </a>
                ) : (
                  img
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
