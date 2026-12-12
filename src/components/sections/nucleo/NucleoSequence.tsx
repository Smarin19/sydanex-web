"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/content";
import { plates } from "@/content/nucleo";
import { ScrollTrigger } from "@/lib/gsap";
import { nucleo, type CalloutEls } from "@/lib/nucleo-state";
import { cn } from "@/lib/cn";
import { NucleoAnchor } from "@/components/ui/NucleoAnchor";
import { Odometer } from "@/components/ui/Odometer";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { NucleoDrawing } from "./NucleoDrawing";

function setCallout<K extends keyof CalloutEls>(i: number, key: K, el: CalloutEls[K] | null) {
  if (!el) return;
  const cur = (nucleo.callouts[i] ??= {} as CalloutEls);
  cur[key] = el;
}

/** Progress where each beat takes over, and the window where the stack is exploded. */
const BEAT_AT = [0, 0.3, 0.68];
const EXPLODED = [0.5, 0.72];

/**
 * The pinned Núcleo sequence (03 §5.9 Hero/Núcleo): ORDER → EXPLODED → reassembled, scrubbed by
 * scroll (interruptible, reversible, no snapping). The track pins for ~1.7 viewports, then the stage
 * scrolls away with the object locked to it; the 3D object does not follow into later sections. One giant honest number + one line per beat. The module picker
 * opens a plate (it slides out like a drawer and its channel lights). Without WebGL or with reduced
 * motion the track unpins and the exploded drawing + all three beats show as a static spec sheet.
 */
export function NucleoSequence() {
  const n = copy.nucleo;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const [selected, setSelected] = useState(-1);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    nucleo.calloutStage = stage;
    const html = document.documentElement;
    let wasLive: boolean | null = null;
    const sync = () => {
      const on = html.dataset.nucleo !== "static";
      setLive(on);
      // Static mode unpins the track (height: auto): every trigger below it has to re-measure.
      if (wasLive !== null && wasLive !== on) ScrollTrigger.refresh();
      wasLive = on;
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["data-nucleo"] });
    const st = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        nucleo.sequence.progress = self.progress;
        const b = self.progress >= BEAT_AT[2] ? 2 : self.progress >= BEAT_AT[1] ? 1 : 0;
        setBeat((prev) => (prev === b ? prev : b));
      },
    });
    return () => {
      st.kill();
      mo.disconnect();
      if (nucleo.calloutStage === stage) nucleo.calloutStage = null;
    };
  }, []);

  useEffect(() => {
    nucleo.selected = selected;
    window.dispatchEvent(new Event("nucleo:wake"));
  }, [selected]);

  /** Opening a module jumps to the exploded view if the visitor is elsewhere in the sequence. */
  const open = (i: number) => {
    const next = selected === i ? -1 : i;
    setSelected(next);
    const track = trackRef.current;
    if (!track || !live || next < 0) return;
    const p = nucleo.sequence.progress;
    if (p >= EXPLODED[0] && p <= EXPLODED[1]) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const y = top + ((EXPLODED[0] + EXPLODED[1]) / 2) * (track.offsetHeight - window.innerHeight);
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 0.8 });
    else window.scrollTo({ top: y });
  };

  const current = selected >= 0 ? plates[selected] : null;

  return (
    <section id="sistema" aria-labelledby="sistema-title">
      <div ref={trackRef} className="sequence-track">
        <div ref={stageRef} className="sequence-stage">
          <div className="page relative flex h-full flex-col pb-6 pt-[calc(var(--header-h)+24px)] lg:pb-10">
            <SectionIndex id="sistema" />
            <div className="grid-page mt-6 lg:mt-8">
              <div className="col-span-4 sm:col-span-8 lg:col-span-5">
                <h2 id="sistema-title" className="t-h3 max-w-[22ch]">
                  {n.title}
                </h2>
                <p className="mt-3 hidden max-w-[44ch] text-muted lg:[@media(min-height:840px)]:block">{n.intro}</p>
              </div>
            </div>

            {/* Beats: stacked in one cell while pinned, listed when static. */}
            <div className="grid-page mt-auto pt-6">
              <ol className="beats col-span-4 sm:col-span-6 lg:col-span-4">
                {n.beats.map((b, i) => {
                  const active = !live || beat === i;
                  return (
                    <li key={b.unit} className="beat" data-active={active} aria-hidden={live && !active ? true : undefined}>
                      <p className="flex items-end gap-4">
                        <Odometer value={b.value} active={active} className="text-[clamp(72px,8vw,132px)] text-fg" />
                        <span className="t-micro mb-[0.6em] text-muted">{b.unit}</span>
                      </p>
                      <p className="t-body-l mt-4 max-w-[34ch] text-text">{b.line}</p>
                      <p className="mt-4 flex items-center gap-3 t-micro text-subtle">
                        <span aria-hidden className="cross" />
                        {b.source}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Static exploded drawing (reduced motion / no WebGL). */}
            <div className="nucleo-static mt-12">
              <NucleoDrawing variant="exploded" selected={selected} className="max-w-[720px]" />
            </div>

            {/* Module picker: left columns, clear of the object and its callouts. */}
            <div className="mt-6 lg:mt-8 lg:max-w-[41%]">
              <p id="nucleo-picker" className="t-micro text-subtle">
                {n.pickerLegend}
              </p>
              <div role="group" aria-labelledby="nucleo-picker" className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
                {plates.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={selected === i}
                    aria-controls="nucleo-module"
                    onClick={() => open(i)}
                    className="chip shrink-0"
                  >
                    <span className="t-mono text-[11px] tracking-[0.06em] text-subtle">{p.code}</span>
                    {n.plates[p.id].name}
                  </button>
                ))}
              </div>
              <p id="nucleo-module" aria-live="polite" className="mt-3 min-h-[40px] max-w-[60ch] t-small text-muted">
                {current ? (
                  <span key={current.id} className="swap-in block">
                    <span className="t-mono text-cyan-text">{current.code}</span> {n.plates[current.id].line}
                  </span>
                ) : (
                  n.pickerHint
                )}
              </p>
            </div>
          </div>

          {/* The object's box while pinned: columns 6-10, labels to its right. */}
          <NucleoAnchor
            kind="sequence"
            className="absolute left-[6%] right-[6%] top-[21%] h-[28%] sm:left-[40%] sm:top-[14%] sm:h-[44%] lg:left-[41%] lg:right-[17%] lg:top-[11%] lg:h-[78%]"
          />

          {/* Exploded-view callouts: leader lines from projected rim points, positioned by the scene. */}
          <div aria-hidden className="callouts nucleo-live pointer-events-none absolute inset-0 hidden lg:block">
            <svg className="absolute inset-0 h-full w-full overflow-visible">
              {plates.map((p, i) => (
                <g key={p.id}>
                  <line
                    ref={(el) => setCallout(i, "line", el)}
                    stroke="rgb(245 247 255 / 0.22)"
                    strokeWidth="1"
                  />
                  <rect
                    ref={(el) => setCallout(i, "dot", el)}
                    width="3"
                    height="3"
                    fill="rgb(245 247 255 / 0.7)"
                  />
                </g>
              ))}
            </svg>
            {plates.map((p, i) => (
              <div
                key={p.id}
                ref={(el) => setCallout(i, "label", el)}
                data-selected={selected === i}
                className={cn("callout flex items-center gap-3 whitespace-nowrap")}
              >
                <span className="cross" />
                <span className="callout-code t-micro text-muted">{p.code}</span>
                <span className="t-small text-fg">{n.plates[p.id].name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
