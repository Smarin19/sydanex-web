"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { copy, fmt } from "@/content";
import { demoLeads, stages, type DemoLead } from "@/content/system";
import type { StageId } from "@/content/types";
import { formatCop } from "@/lib/format";
import { usePain } from "@/lib/stores";
import { useFinePointer } from "@/lib/use-media";
import { cn } from "@/lib/cn";

type FocusIntent = { id: string; dir: "prev" | "next" } | null;

/**
 * A real mini CRM pipeline (example data): drag a lead between stages on desktop, or use the arrow
 * buttons anywhere (keyboard and touch). Counters and totals follow the state.
 */
export function PipelineDemo() {
  const d = copy.demo;
  const [leads, setLeads] = useState<DemoLead[]>(demoLeads);
  const [hover, setHover] = useState<StageId | null>(null);
  const [announce, setAnnounce] = useState("");
  const focusIntent = useRef<FocusIntent>(null);
  const board = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const [pain] = usePain();
  const context = pain === "all" ? d.contextAll : fmt(d.contextPain, { pain: copy.system.pains[pain].short });

  const move = (id: string, to: StageId) => {
    const lead = leads.find((l) => l.id === id);
    if (!lead || lead.stage === to) return;
    setAnnounce(fmt(d.moved, { company: lead.company, stage: d.stages[to] }));
    setLeads((prev) => [...prev.filter((l) => l.id !== id), { ...lead, stage: to }]);
  };

  const step = (lead: DemoLead, dir: -1 | 1) => {
    const i = stages.indexOf(lead.stage) + dir;
    if (i < 0 || i >= stages.length) return;
    focusIntent.current = { id: lead.id, dir: dir < 0 ? "prev" : "next" };
    move(lead.id, stages[i]);
  };

  // Keep keyboard focus on the card that moved (it re-mounts in another column).
  useEffect(() => {
    const intent = focusIntent.current;
    if (!intent || !board.current) return;
    focusIntent.current = null;
    const card = board.current.querySelector<HTMLElement>(`[data-lead="${intent.id}"]`);
    const btn =
      card?.querySelector<HTMLButtonElement>(`[data-dir="${intent.dir}"]:not([disabled])`) ??
      card?.querySelector<HTMLButtonElement>("button:not([disabled])");
    btn?.focus();
  }, [leads]);

  const stageAt = (x: number, y: number, self: HTMLElement | null): StageId | null => {
    for (const el of document.elementsFromPoint(x, y)) {
      if (self?.contains(el)) continue;
      const col = (el as HTMLElement).closest<HTMLElement>("[data-stage]");
      if (col) return col.dataset.stage as StageId;
    }
    return null;
  };

  const open = leads.filter((l) => l.stage !== "cerrado").reduce((s, l) => s + l.value, 0);
  const closed = leads.filter((l) => l.stage === "cerrado").reduce((s, l) => s + l.value, 0);

  return (
    <div className="border border-line-2 bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line px-4 py-3 md:px-5">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="font-display text-[17px] font-semibold text-fg">{d.appTitle}</span>
          <span key={pain} className="swap-in t-micro text-muted">
            {context}
          </span>
          <span className="t-micro text-subtle">· {d.badge}</span>
        </div>
        <div className="flex items-center gap-6">
          <dl className="hidden gap-6 sm:flex">
            <div className="flex items-baseline gap-2">
              <dt className="t-micro text-subtle">{d.inPipeline}</dt>
              <dd className="t-mono text-[14px] text-fg">{formatCop(open)}</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="t-micro text-subtle">{d.closed}</dt>
              <dd className="t-mono flex items-center gap-2 text-[14px] text-fg">
                <span aria-hidden className="dot-live" />
                {formatCop(closed)}
              </dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => {
              setLeads(demoLeads);
              setAnnounce(d.reset);
            }}
            className="btn btn-secondary btn-sm"
          >
            {d.reset}
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <LayoutGroup>
        <div
          ref={board}
          role="region"
          aria-label={d.boardLabel}
          className="grid snap-x snap-mandatory auto-cols-[82%] grid-flow-col gap-px overflow-x-auto bg-[var(--line-1)] xs:auto-cols-[62%] md:grid-flow-row md:grid-cols-4 md:overflow-visible"
        >
          {stages.map((stage, si) => {
            const items = leads.filter((l) => l.stage === stage);
            const total = items.reduce((s, l) => s + l.value, 0);
            return (
              <section
                key={stage}
                data-stage={stage}
                aria-labelledby={`etapa-${stage}`}
                className={cn(
                  "flex min-h-[22rem] snap-start flex-col p-3 transition-colors duration-[180ms]",
                  hover === stage ? "bg-raised" : "bg-surface",
                )}
              >
                <header className="flex items-baseline justify-between gap-2 border-b border-line px-1 pb-3 pt-1">
                  <h3 id={`etapa-${stage}`} className="font-sans text-[14px] font-semibold text-fg">
                    {d.stages[stage]}
                    <span className="ml-2 t-mono text-[12px] font-normal text-subtle">{items.length}</span>
                  </h3>
                  <span className="t-mono text-[12px] text-muted">{formatCop(total)}</span>
                </header>
                <ul className="mt-3 flex flex-1 flex-col gap-2">
                  {items.map((lead) => (
                    <motion.li
                      key={lead.id}
                      layoutId={reduce ? undefined : lead.id}
                      layout={reduce ? false : "position"}
                      transition={{ type: "spring", duration: 0.5, bounce: 0.1 }}
                      data-lead={lead.id}
                      drag={fine && !reduce}
                      dragSnapToOrigin
                      dragElastic={0.9}
                      dragMomentum={false}
                      whileDrag={{ scale: 1.02, zIndex: 20, cursor: "grabbing" }}
                      onDrag={(e, info) => {
                        const x = info.point.x - window.scrollX;
                        const y = info.point.y - window.scrollY;
                        const over = stageAt(x, y, e.target instanceof HTMLElement ? e.target.closest("li") : null);
                        if (over !== hover) setHover(over);
                      }}
                      onDragEnd={(e, info) => {
                        const x = info.point.x - window.scrollX;
                        const y = info.point.y - window.scrollY;
                        const over = stageAt(x, y, e.target instanceof HTMLElement ? e.target.closest("li") : null);
                        setHover(null);
                        if (over && over !== lead.stage) move(lead.id, over);
                      }}
                      className={cn(
                        "relative border border-line-2 bg-bg p-3",
                        fine && "cursor-grab",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[14px] font-semibold leading-snug text-fg">{lead.company}</p>
                      </div>
                      <p className="mt-0.5 text-[13px] text-muted">{lead.contact}</p>
                      <p className="mt-3 t-mono text-[14px] text-text">{formatCop(lead.value)}</p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="t-micro text-subtle">
                          <span className="sr-only">{d.source}: </span>
                          {lead.source}
                        </span>
                        <span className="flex gap-1">
                          <button
                            type="button"
                            data-dir="prev"
                            disabled={si === 0}
                            aria-hidden={si === 0 || undefined}
                            onClick={() => step(lead, -1)}
                            aria-label={si > 0 ? fmt(d.prev, { company: lead.company, stage: d.stages[stages[si - 1]] }) : undefined}
                            className="grid size-8 place-items-center rounded-[var(--radius-control)] border border-line-2 text-muted transition-[color,border-color,transform] duration-[120ms] hover:border-[var(--line-3)] hover:text-fg active:scale-[0.98] disabled:opacity-30"
                          >
                            <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="M7.5 2.5L4 6l3.5 3.5" /></svg>
                          </button>
                          <button
                            type="button"
                            data-dir="next"
                            disabled={si === stages.length - 1}
                            aria-hidden={si === stages.length - 1 || undefined}
                            onClick={() => step(lead, 1)}
                            aria-label={
                              si < stages.length - 1
                                ? fmt(d.next, { company: lead.company, stage: d.stages[stages[si + 1]] })
                                : undefined
                            }
                            className="grid size-8 place-items-center rounded-[var(--radius-control)] border border-line-2 text-muted transition-[color,border-color,transform] duration-[120ms] hover:border-[var(--line-3)] hover:text-fg active:scale-[0.98] disabled:opacity-30"
                          >
                            <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="M4.5 2.5L8 6 4.5 9.5" /></svg>
                          </button>
                        </span>
                      </div>
                    </motion.li>
                  ))}
                  {items.length === 0 && (
                    <li className="grid flex-1 place-items-center border border-dashed border-line-2 p-4 text-center text-[13px] text-subtle">
                      {d.empty}
                    </li>
                  )}
                </ul>
              </section>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}
