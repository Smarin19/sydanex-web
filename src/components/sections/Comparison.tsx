"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { copy, fmt } from "@/content";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { haptic } from "@/lib/stores";
import { getThread } from "@/lib/choreo";
import { RevealHeading } from "@/components/ui/RevealHeading";

/** The messy "Antes" pose of each row (degrees, px): slightly off, never the same twice. */
const POSE = [
  [-1.4, -4],
  [1.1, 5],
  [-0.8, -3],
  [1.3, 6],
  [-1.1, -5],
  [0.8, 3],
] as const;

/**
 * "Así cambia tu día a día con SYDANEX": the demo's second act, as its own block. A table of the
 * same processes, before and after. Clarity first (founders, 2026-12-18): one headline, the process
 * name, a muted "Antes" with a problem icon, an arrow, and a lit "Con SYDANEX" with a check.
 *
 * Each row turns as it reaches the middle of the screen (reversible on scroll back):
 * - Wide screens: both columns always readable. The "Antes" card recedes, the arrow carries a pulse
 *   across, and the "Con SYDANEX" card swings forward in 3D and lights up as layered glass.
 * - Phones: one card per row that flips from "Antes" to "Con SYDANEX" (scroll or tap), with an
 *   "Antes / Con SYDANEX" indicator on every card.
 * - Reduced motion: the same states, crossfaded flat.
 * A cable on the left ties the rows together like the module map's; when the last row turns, the
 * page's thread carries the pulse on to "Cómo trabajamos".
 */
export function Comparison() {
  const c = copy.demo.compare;
  const n = c.rows.length;
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<boolean[]>(() => c.rows.map(() => false));
  const lastFire = useRef(0);

  const set = (i: number, v: boolean) => setOn((cur) => (cur[i] === v ? cur : cur.map((x, j) => (j === i ? v : x))));

  // The change completed: the thread carries the pulse on to "Cómo trabajamos" (throttled).
  const done = on.every(Boolean);
  useEffect(() => {
    if (!done) return;
    const now = performance.now();
    if (now - lastFire.current < 4000) return;
    lastFire.current = now;
    window.dispatchEvent(new CustomEvent("sx:chapter", { detail: "demo" }));
    getThread()?.hint("demo", "proceso");
  }, [done]);

  // The cable runs exactly from the first row's node to the last one's.
  useEffect(() => {
    const box = list.current;
    const el = root.current;
    if (!box || !el) return;
    const fit = () => {
      const dots = box.querySelectorAll<HTMLElement>(".cmp-node");
      if (dots.length < 2) return;
      const base = el.getBoundingClientRect().top;
      const first = dots[0].getBoundingClientRect();
      const last = dots[dots.length - 1].getBoundingClientRect();
      el.style.setProperty("--cable-top", `${first.top - base + first.height / 2}px`);
      el.style.setProperty("--cable-h", `${last.top - first.top}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // Each row turns when it reaches the middle of the screen, and turns back when scrolled above it.
  useGSAP(
    () => {
      const rows = [...(list.current?.querySelectorAll<HTMLElement>("[data-cmp-row]") ?? [])];
      const triggers = rows.map((row, i) =>
        ScrollTrigger.create({
          trigger: row,
          start: "top 64%",
          onEnter: () => set(i, true),
          onLeaveBack: () => set(i, false),
        }),
      );
      return () => triggers.forEach((t) => t.kill());
    },
    { scope: root },
  );

  const reached = on.lastIndexOf(true);
  const progress = reached <= 0 ? 0 : reached / (n - 1);

  return (
    <section id="comparacion" aria-labelledby="comparacion-title" className="section cmp-section relative bg-surface/40">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <RevealHeading id="comparacion-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {c.headline}
          </RevealHeading>
          <p className="mt-4 max-w-[40rem] text-step-1 text-muted">{c.sub}</p>
        </div>

        <div
          ref={root}
          className="cmp mt-8 md:mt-12"
          style={{ "--cmp-p": progress, "--cmp-on": reached >= 0 ? 1 : 0 } as CSSProperties}
        >
          <div aria-hidden className="cmp-cable">
            <span className="cmp-cable-lit" />
            <span className="cmp-cable-head" />
          </div>

          <div ref={list} role="table" aria-labelledby="comparacion-title" className="cmp-table">
            <div role="rowgroup">
              <div role="row" className="cmp-head">
                <span aria-hidden className="cmp-node-slot" />
                <span role="columnheader" className="cmp-head-aspect">
                  {c.columns.aspect}
                </span>
                <span role="columnheader" className="cmp-head-before">
                  <WarningCircle aria-hidden size={15} weight="bold" />
                  {c.columns.before}
                </span>
                <span aria-hidden className="cmp-head-gap" />
                <span role="columnheader" className="cmp-head-after">
                  <CheckCircle aria-hidden size={15} weight="fill" />
                  {c.columns.after}
                </span>
              </div>
            </div>
            <div role="rowgroup" className="cmp-rows">
              {c.rows.map((r, i) => (
                <div
                  key={r.aspect}
                  role="row"
                  data-cmp-row
                  data-on={on[i] || undefined}
                  className="cmp-row"
                  style={{ "--tilt": `${POSE[i % POSE.length][0]}deg`, "--shift": `${POSE[i % POSE.length][1]}px` } as CSSProperties}
                >
                  <span aria-hidden className="cmp-node" />
                  <span role="rowheader" className="cmp-aspect">
                    <span className="font-semibold text-fg">{r.aspect}</span>
                    {/* Phones: which side the card shows now. */}
                    <span aria-hidden className="cmp-switch">
                      <span data-side="before">{c.columns.before}</span>
                      <span data-side="after">{c.columns.after}</span>
                    </span>
                    <button
                      type="button"
                      aria-pressed={on[i]}
                      aria-label={fmt(on[i] ? c.unflip : c.flip, { aspect: r.aspect })}
                      className="cmp-toggle"
                      onClick={() => {
                        haptic();
                        set(i, !on[i]);
                      }}
                    />
                  </span>
                  <span className="cmp-pair">
                    <span role="cell" className="cmp-face cmp-before">
                      <WarningCircle aria-hidden size={17} className="mt-[0.1em] shrink-0" />
                      <span>{r.before}</span>
                    </span>
                    <span aria-hidden className="cmp-link">
                      <span className="cmp-link-line" />
                      <ArrowRight size={16} weight="bold" className="cmp-link-arrow" />
                    </span>
                    <span role="cell" className="cmp-face cmp-after">
                      <span aria-hidden className="cmp-glass" />
                      <CheckCircle aria-hidden size={18} weight="fill" className="relative mt-[0.05em] shrink-0 text-accent" />
                      <span className="relative">{r.after}</span>
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="cmp-foot">
            <p className="cmp-hint text-step--2 text-muted">{c.hint}</p>
            <p className="text-[0.75rem] text-subtle">{c.source}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
