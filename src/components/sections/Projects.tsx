import { copy } from "@/content";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { visibleProjects } from "@/content/projects";
import { withBase } from "@/lib/base-path";

/**
 * Team experience, labelled as such. A plain list: name, sector · country when confirmed, one
 * neutral sentence and tags. Unknown fields stay empty in projects.ts and are not rendered.
 */
export function Projects() {
  const p = copy.projects;
  const items = visibleProjects();
  if (items.length === 0) return null;

  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="section border-t border-line">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <RevealHeading id="proyectos-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {p.title}
          </RevealHeading>
          <p className="mt-5 max-w-[38rem] text-step-1 text-muted">{p.intro}</p>
        </div>

        <ul className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-2 md:mt-16">
          {items.map((item) => {
            const meta = [item.sector, item.country].filter(Boolean).join(" · ");
            const name = item.url ? (
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="underline decoration-n-8 underline-offset-4 hover:decoration-accent">
                {item.name}
                <span className="sr-only"> {copy.a11y.newTab}</span>
              </a>
            ) : (
              item.name
            );
            return (
              <li key={item.key} className="flex flex-col bg-bg p-6 md:p-8">
                <div className="flex items-center gap-3">
                  {item.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- static export, monochrome SVG logos
                    <img src={withBase(item.logo)} alt="" className="h-7 w-auto" />
                  ) : (
                    <span aria-hidden className="grid size-9 place-items-center rounded-[var(--radius-control)] border border-line-strong bg-raised font-display text-step--1 font-semibold text-subtle">
                      {item.name[0]}
                    </span>
                  )}
                  <p className="text-step--2 font-medium uppercase tracking-[0.08em] text-subtle">{meta || p.pending}</p>
                </div>
                <h3 className="mt-5 text-step-2 font-semibold tracking-[-0.01em] text-fg">{name}</h3>
                <p className="mt-2 text-step--1 text-muted">{item.summary}</p>
                {item.role && <p className="mt-1 text-step--1 text-subtle">{item.role}</p>}
                <ul className="mt-5 flex flex-wrap gap-2">
                  {item.tags.map((t) => (
                    <li key={t} className="rounded-full border border-line-strong px-3 py-1 text-step--2 text-muted">
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-step--2 text-subtle">{p.source}</p>
      </div>
    </section>
  );
}
