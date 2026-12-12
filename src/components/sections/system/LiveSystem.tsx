"use client";

import { useEffect, useRef, useState } from "react";
import { Check, HandTap } from "@phosphor-icons/react";
import { copy } from "@/content";
import { painMap, painOrder } from "@/content/system";
import type { PainId } from "@/content/types";
import { usePain } from "@/lib/stores";
import { cn } from "@/lib/cn";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { BookingButton } from "@/components/booking/BookingButton";
import { SystemDiagram } from "./SystemDiagram";

/**
 * "Sistema vivo": the modules SYDANEX builds, connected by data paths. The pain picker (a native
 * radio group) lights up the modules and paths for that pain and explains what the demo would include.
 * The choice is shared with the booking flow. Each module opens a panel (see SystemDiagram).
 */
export function LiveSystem() {
  const s = copy.system;
  const [pain, setPain] = usePain();
  const [visible, setVisible] = useState(false);
  const figure = useRef<HTMLDivElement>(null);
  const active = painMap[pain];
  const detail = s.pains[pain];

  useEffect(() => {
    const el = figure.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="sistema" aria-labelledby="sistema-title" className="section relative">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <RevealHeading id="sistema-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {s.title}
          </RevealHeading>
          <p className="mt-5 max-w-[38rem] text-step-1 text-muted">{s.intro}</p>
        </div>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <fieldset>
              <legend className="font-display text-step-2 font-semibold text-fg">{s.legend}</legend>
              <div className="mt-5 flex flex-wrap gap-2.5 lg:flex-col lg:items-stretch">
                {painOrder.map((id: PainId) => (
                  <label
                    key={id}
                    className={cn(
                      "relative flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border px-4 py-2.5 text-step--1 font-medium transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98]",
                      "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                      pain === id
                        ? "border-accent bg-raised text-fg"
                        : "border-line-strong text-muted hover:border-n-9 hover:text-fg",
                    )}
                  >
                    <input
                      type="radio"
                      name="dolor"
                      value={id}
                      checked={pain === id}
                      onChange={() => setPain(id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-4 shrink-0 place-items-center rounded-full border transition-colors",
                        pain === id ? "border-accent bg-accent" : "border-n-9",
                      )}
                    >
                      {pain === id && <span className="size-1.5 rounded-full bg-bg" />}
                    </span>
                    {s.pains[id].label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div aria-live="polite" className="mt-8 border-t border-line pt-7">
            <div
              key={pain}
              className="transition-[opacity,translate] duration-300 ease-out starting:translate-y-1.5 starting:opacity-0"
            >
              <p className="text-step-0 text-text">{detail.summary}</p>
              <h3 className="mt-6 font-sans text-step--1 font-semibold text-fg">{s.demoTitle}</h3>
              <ul className="mt-3 space-y-2.5">
                {detail.demo.map((line) => (
                  <li key={line} className="flex gap-3 text-step--1 text-muted">
                    <Check aria-hidden size={16} weight="bold" className="mt-[0.2em] shrink-0 text-accent" />
                    {line}
                  </li>
                ))}
              </ul>
              <p className="sr-only">
                {s.modulesTitle}: {active.modules.map((m) => s.modules[m].label).join(", ")}.
              </p>
              <BookingButton className="mt-7 w-full xs:w-auto" />
            </div>
            </div>
          </div>

          <div ref={figure} className="lg:col-span-8" data-visible={visible}>
            <p className="mb-4 flex items-center gap-2 text-step--1 text-muted">
              <HandTap aria-hidden size={18} className="shrink-0 text-accent" />
              {s.hint}
            </p>
            <SystemDiagram activeModules={active.modules} activeEdges={active.edges} all={pain === "all"} />
          </div>
        </div>
      </div>
    </section>
  );
}
