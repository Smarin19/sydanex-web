"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowCounterClockwise, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { copy, fmt } from "@/content";
import { demoLeads, stages, type DemoLead } from "@/content/system";
import type { StageId } from "@/content/types";
import { formatCop } from "@/lib/format";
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
    <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line-strong bg-surface shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-5">
        <div className="flex items-center gap-3">
          <span className="font-display text-step-0 font-semibold text-fg">{d.appTitle}</span>
          <span className="rounded-[4px] border border-accent/40 px-2 py-0.5 font-mono text-[0.7rem] uppercase tracking-[0.06em] text-accent-text">
            {d.badge}
          </span>
        </div>
        <div className="flex items-center gap-5">
          <dl className="hidden gap-5 sm:flex">
            <div className="flex items-baseline gap-2">
              <dt className="text-step--2 text-muted">{d.inPipeline}</dt>
              <dd className="tabular font-mono text-step--1 text-fg">{formatCop(open)}</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="text-step--2 text-muted">{d.closed}</dt>
              <dd className="tabular font-mono text-step--1 text-accent-text">{formatCop(closed)}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => {
              setLeads(demoLeads);
              setAnnounce(d.reset);
            }}
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] px-2.5 md:h-9 text-step--2 text-muted transition-[color,background-color,transform] duration-150 hover:bg-raised hover:text-fg active:scale-[0.97]"
          >
            <ArrowCounterClockwise aria-hidden size={15} />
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
          className="grid snap-x snap-mandatory auto-cols-[82%] grid-flow-col gap-3 overflow-x-auto p-3 xs:auto-cols-[62%] md:grid-flow-row md:grid-cols-4 md:overflow-visible md:p-4"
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
                  "flex min-h-[22rem] snap-start flex-col rounded-[8px] border p-2.5 transition-colors duration-200",
                  hover === stage ? "border-accent/60 bg-raised" : "border-line bg-bg/60",
                )}
              >
                <header className="flex items-baseline justify-between gap-2 px-1.5 pb-3 pt-1">
                  <h3 id={`etapa-${stage}`} className="font-sans text-step--1 font-semibold text-fg">
                    {d.stages[stage]}
                    <span className="ml-2 tabular font-mono text-step--2 font-normal text-muted">{items.length}</span>
                  </h3>
                  <span className="tabular font-mono text-[0.72rem] text-muted">{formatCop(total)}</span>
                </header>
                <ul className="flex flex-1 flex-col gap-2">
                  {items.map((lead) => (
                    <motion.li
                      key={lead.id}
                      layoutId={reduce ? undefined : lead.id}
                      layout={reduce ? false : "position"}
                      transition={{ type: "spring", duration: 0.45, bounce: 0.14 }}
                      data-lead={lead.id}
                      drag={fine && !reduce}
                      dragSnapToOrigin
                      dragElastic={0.9}
                      dragMomentum={false}
                      whileDrag={{ scale: 1.03, rotate: -1.5, zIndex: 20, cursor: "grabbing" }}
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
                        "relative rounded-[8px] border border-line-strong bg-raised p-3 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]",
                        fine && "cursor-grab",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-step--1 font-semibold leading-snug text-fg">{lead.company}</p>
                      </div>
                      <p className="mt-0.5 text-step--2 text-muted">{lead.contact}</p>
                      <p className="tabular mt-2.5 font-mono text-step--1 text-text">{formatCop(lead.value)}</p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="rounded-[4px] bg-n-5 px-1.5 py-0.5 text-[0.72rem] text-muted">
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
                            className="grid size-11 place-items-center rounded-[var(--radius-control)] border border-line-strong md:size-8 text-muted transition-[color,border-color,transform] duration-150 hover:border-n-9 hover:text-fg active:scale-[0.94] disabled:opacity-30"
                          >
                            <CaretLeft aria-hidden size={14} weight="bold" />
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
                            className="grid size-11 place-items-center rounded-[var(--radius-control)] border border-line-strong md:size-8 text-muted transition-[color,border-color,transform] duration-150 hover:border-n-9 hover:text-fg active:scale-[0.94] disabled:opacity-30"
                          >
                            <CaretRight aria-hidden size={14} weight="bold" />
                          </button>
                        </span>
                      </div>
                    </motion.li>
                  ))}
                  {items.length === 0 && (
                    <li className="grid flex-1 place-items-center rounded-[8px] border border-dashed border-line-strong p-4 text-center text-step--2 text-subtle">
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
