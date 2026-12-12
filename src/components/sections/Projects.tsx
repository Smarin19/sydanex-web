"use client";

import { useState } from "react";
import { copy } from "@/content";
import { visibleProjects } from "@/content/projects";
import { withBase } from "@/lib/base-path";
import { cn } from "@/lib/cn";
import { SectionIndex } from "@/components/ui/SectionIndex";

const ref = (i: number) => `PRJ-${String(i + 1).padStart(2, "0")}`;

/**
 * Team experience (03 §5.9 Projects, §4 #17): an index list with mono refs, not cards. Hovering or
 * focusing a row swaps the preview (T10); the preview's logo slot clip-reveals. Everything in the
 * preview is also in the row, so the preview is decorative. Unknown fields stay empty (projects.ts).
 */
export function Projects() {
  const p = copy.projects;
  const items = visibleProjects();
  const [active, setActive] = useState(0);
  if (items.length === 0) return null;
  const cur = items[Math.min(active, items.length - 1)];
  const meta = (x: { sector?: string; country?: string }) => [x.sector, x.country].filter(Boolean).join(" · ");

  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="section bg-bg">
      <div className="page">
        <SectionIndex id="proyectos" />
        <div className="grid-page mt-12 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-8">
            <h2 id="proyectos-title" className="t-h2 max-w-[20ch]">
              {p.title}
            </h2>
            <p className="t-body-l mt-8 max-w-[52ch] text-muted">{p.intro}</p>
          </div>
        </div>

        <div className="grid-page mt-14">
          <div className="col-span-4 sm:col-span-8 lg:col-span-8">
            <div aria-hidden className="hidden grid-cols-[88px_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.2fr)] gap-x-[var(--gutter)] border-b border-line-2 pb-3 t-micro text-subtle md:grid">
              <span>{p.columns.code}</span>
              <span>{p.columns.name}</span>
              <span>
                {p.columns.sector} · {p.columns.country}
              </span>
              <span>{p.columns.scope}</span>
            </div>
            <ul>
              {items.map((item, i) => (
                <li
                  key={item.key}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                  onFocusCapture={() => setActive(i)}
                  className={cn(
                    "grid grid-cols-[72px_minmax(0,1fr)] gap-x-[var(--gutter)] gap-y-2 border-b py-6 transition-colors duration-[180ms] md:grid-cols-[88px_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.2fr)] md:items-baseline",
                    active === i ? "border-line-2" : "border-line",
                  )}
                >
                  <span className="t-mono pt-1 text-[12px] text-subtle md:pt-0">{ref(i)}</span>
                  <div>
                    <h3 className="t-h3">
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="underline decoration-[var(--line-2)] underline-offset-4">
                          {item.name}
                          <span className="sr-only"> {copy.a11y.newTab}</span>
                        </a>
                      ) : (
                        <button type="button" className="text-left" onClick={() => setActive(i)}>
                          {item.name}
                        </button>
                      )}
                    </h3>
                    <p className="mt-2 t-small text-muted">{item.summary}</p>
                    {item.role && <p className="mt-1 t-small text-subtle">{item.role}</p>}
                  </div>
                  <p className="col-start-2 t-micro text-muted md:col-start-auto">{meta(item) || p.pending}</p>
                  <p className="col-start-2 flex flex-wrap gap-x-3 gap-y-1 t-micro text-subtle md:col-start-auto">
                    {item.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-center gap-3 t-micro text-subtle">
              <span aria-hidden className="cross" />
              {p.source}
            </p>
          </div>

          <div aria-hidden className="relative hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div className="sticky top-[calc(var(--header-h)+48px)] border border-line-2">
              <div key={cur.key} className="clip-reveal relative grid aspect-[4/3] place-items-center border-b border-line bg-surface">
                {cur.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- static export, monochrome SVG logos
                  <img src={withBase(cur.logo)} alt="" className="max-h-[40%] max-w-[60%] object-contain" />
                ) : (
                  <span className="t-numeral text-[56px] text-[rgb(245_247_255/0.14)]">{ref(items.indexOf(cur))}</span>
                )}
                <span className="absolute bottom-3 left-3 t-micro text-subtle">{cur.logo ? cur.name : p.previewNote}</span>
              </div>
              <div key={`${cur.key}-meta`} className="swap-in p-5">
                <p className="t-micro text-subtle">{meta(cur) || p.pending}</p>
                <p className="mt-2 font-display text-[22px] font-semibold text-fg">{cur.name}</p>
                <p className="mt-2 t-small text-muted">{cur.summary}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
