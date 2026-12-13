"use client";

import { useEffect, useRef, useState } from "react";
import { Check, HandTap, PaperPlaneTilt, WarningCircle } from "@phosphor-icons/react";
import { copy, fmt } from "@/content";
import { modules, painMap, painOrder } from "@/content/system";
import { testOrder } from "@/content/simulator";
import type { PainId } from "@/content/types";
import { haptic, noteJourney, sequenceActivity, setDemoModules, useDemoModules, usePain, useScenario } from "@/lib/stores";
import { flyPulse, getThread } from "@/lib/choreo";
import { stagger } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { BookingButton } from "@/components/booking/BookingButton";
import { SystemDiagram, TEST_STEP_MS, type TestRun } from "./SystemDiagram";

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));

/**
 * "Arma tu sistema": the pain picker (native radio group) loads a starting set of modules, and every
 * module on the map toggles in or out. The selection is the shared demo-modules store, so it travels
 * to the booking flow. "Probar mi sistema" sends a test order through the selected modules only.
 */
export function LiveSystem() {
  const s = copy.system;
  const [pain, setPain] = usePain();
  const [selected] = useDemoModules();
  const [visible, setVisible] = useState(false);
  const [run, setRun] = useState<TestRun | null>(null);
  const [light, setLight] = useState<TestRun | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const builderCount = useRef<HTMLSpanElement>(null);
  const { scenario } = useScenario();
  const figure = useRef<HTMLDivElement>(null);
  const matched = painOrder.find((p) => p === pain && sameSet(painMap[p].modules, selected));
  const detail = matched ? s.pains[matched] : null;
  const path = testOrder.filter((m) => selected.includes(m));
  const count = selected.length === 1 ? copy.status.oneModule : fmt(copy.status.modules, { n: selected.length });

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

  useEffect(() => () => clearTimeout(hintTimer.current), []);

  const choose = (id: PainId, input: HTMLInputElement) => {
    haptic();
    noteJourney({ painPicked: true });
    setPain(id);
    const next = id === "all" ? modules : painMap[id].modules;
    setDemoModules(next);
    setRun(null);
    // Hand-off: the picked pain travels into "Tu sistema", and its modules light along their flows.
    const chip = input.closest("label");
    if (chip && builderCount.current) void flyPulse(chip, builderCount.current, { arc: 0.1 });
    setLight((cur) => ({ id: (cur?.id ?? 1000) + 1, path: testOrder.filter((m) => next.includes(m)), step: stagger.flow }));
  };

  const test = () => {
    if (path.length === 0) return;
    haptic();
    noteJourney({ tested: true });
    setLight(null);
    setRun((cur) => ({ id: (cur?.id ?? 0) + 1, path }));
    // The header pill follows the order module by module, in sync with the rings on the map.
    const end = path.length * TEST_STEP_MS;
    sequenceActivity(
      [
        ...path.map((m, i) => ({ at: i * TEST_STEP_MS, text: fmt(copy.status.testStep, { module: s.modules[m].label }) })),
        { at: end, text: fmt(copy.status.testDone, { n: path.length }) },
      ],
      end + 1400,
    );
    // When the order finishes, a hint pulse continues down the thread toward "Mira el cambio".
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => getThread()?.hint("sistema", "demo"), end + 200);
  };

  return (
    <section id="sistema" aria-labelledby="sistema-title" className="section relative">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <RevealHeading id="sistema-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {s.title}
          </RevealHeading>
          <p className="mt-5 max-w-[40rem] text-step-1 text-muted">{s.intro}</p>
        </div>

        <div className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-8">
          <fieldset className="lg:col-span-4 lg:row-start-1">
            <legend className="font-display text-step-2 font-semibold text-fg">{s.legend}</legend>
            <div className="mt-5 flex flex-wrap gap-2.5 lg:flex-col lg:items-stretch">
              {painOrder.map((id: PainId) => (
                <label
                  key={id}
                  className={cn(
                    "chip relative flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border px-4 py-2.5 text-step--1 font-medium",
                    "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                    matched === id ? "border-touch/80 bg-raised text-fg" : "border-line-strong text-muted hover:border-n-9 hover:text-fg",
                  )}
                >
                  <input
                    type="radio"
                    name="dolor"
                    value={id}
                    checked={matched === id}
                    onChange={(e) => choose(id, e.currentTarget)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-4 shrink-0 place-items-center rounded-full border transition-colors",
                      matched === id ? "border-touch bg-touch" : "border-n-9",
                    )}
                  >
                    {matched === id && <span className="size-1.5 rounded-full bg-bg" />}
                  </span>
                  {s.pains[id].label}
                </label>
              ))}
            </div>
          </fieldset>

          <div ref={figure} className="lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1" data-visible={visible}>
            <p className="mb-4 flex items-center gap-2 text-step--1 text-muted">
              <HandTap aria-hidden size={18} className="shrink-0 text-touch" />
              {s.hint}
            </p>
            <SystemDiagram selected={selected} run={run ?? light} />
          </div>

          <div className="border-t border-line pt-7 lg:col-span-4 lg:row-start-2">
            <div aria-live="polite">
              <h3 className="flex items-baseline justify-between gap-3 font-display text-step-1 font-semibold text-fg">
                {s.builder.title}
                <span ref={builderCount} className="tabular font-sans text-step--1 font-medium text-touch">
                  {selected.length > 0 && count}
                </span>
              </h3>
              {selected.length === 0 ? (
                <p className="mt-2 text-step--1 text-muted">{s.builder.empty}</p>
              ) : (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {testOrder
                    .filter((m) => selected.includes(m))
                    .map((m, i) => (
                      <li
                        key={m}
                        className="builder-tag rounded-full border border-touch/45 bg-touch/[0.07] px-2.5 py-1 text-step--2 font-medium text-fg"
                        style={{ transitionDelay: `${i * stagger.base}ms` }}
                      >
                        {s.modules[m].label}
                      </li>
                    ))}
                </ul>
              )}
              {detail && (
                <div
                  key={matched}
                  className="enter-up mt-5"
                >
                  <p className="text-step--1 text-text">{detail.summary}</p>
                  <ul className="mt-3 space-y-2">
                    {detail.demo.map((line) => (
                      <li key={line} className="flex gap-2.5 text-step--1 text-muted">
                        <Check aria-hidden size={16} weight="bold" className="mt-[0.2em] shrink-0 text-accent" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2.5 xs:flex-row lg:flex-col xl:flex-row">
              <button type="button" onClick={test} disabled={path.length === 0} className="btn btn-secondary">
                <PaperPlaneTilt aria-hidden size={17} weight="bold" />
                {s.test.button}
              </button>
              <BookingButton />
            </div>

            {run && (
              <div key={run.id} aria-live="polite" className="mt-6">
                <p className="text-step--2 font-semibold text-muted">{scenario.test.title}</p>
                <ol className="mt-2.5 flex flex-col gap-1.5">
                  {!run.path.includes("whatsapp") && (
                    <li className="flex items-start gap-2 text-step--2 text-danger-text">
                      <WarningCircle aria-hidden size={15} className="mt-[0.15em] shrink-0" />
                      {s.test.noWhatsapp}
                    </li>
                  )}
                  {run.path.map((m, i) => (
                    <li
                      key={m}
                      className="enter-up flex w-fit items-start gap-2 rounded-[var(--radius-control)] border border-accent/35 bg-accent/[0.06] px-2.5 py-1.5 text-step--2 text-text"
                      style={{ transitionDelay: `${i * TEST_STEP_MS + 150}ms` }}
                    >
                      <Check aria-hidden size={14} weight="bold" className="mt-[0.15em] shrink-0 text-accent" />
                      <span>
                        <span className="font-semibold text-fg">{s.modules[m].label}:</span> {scenario.test.reactions[m] ?? s.test.reactions[m]}
                      </span>
                    </li>
                  ))}
                  <li
                    className="enter-up pt-1 text-step--2 text-muted"
                    style={{ transitionDelay: `${run.path.length * TEST_STEP_MS + 200}ms` }}
                  >
                    {fmt(s.test.done, { n: run.path.length })}
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
