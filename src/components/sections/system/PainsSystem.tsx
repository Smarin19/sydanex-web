"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, PaperPlaneTilt, WarningCircle } from "@phosphor-icons/react";
import { copy, fmt } from "@/content";
import { modules, painMap } from "@/content/system";
import { testOrder } from "@/content/simulator";
import type { ModuleId, PainId } from "@/content/types";
import { haptic, noteJourney, sequenceActivity, setDemoModules, useDemoModules, usePain, useScenario } from "@/lib/stores";
import { flyPulse, getThread } from "@/lib/choreo";
import { stagger } from "@/lib/motion";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { TypeOnView } from "@/components/ui/TypedText";
import { ScenarioText } from "@/components/journey/ScenarioText";
import { BusinessSwitch } from "@/components/journey/BusinessPicker";
import { moduleIcons } from "./module-icons";
import { SystemDiagram, TEST_STEP_MS, type TestRun } from "./SystemDiagram";

type PainItem = (typeof copy.pains.items)[number];

/**
 * "¿Te suena?" + the module map, one section on a dark tinted surface. Each pain is a radio: picking
 * it loads the modules that solve it into the visitor's system (the shared demo-modules store, so it
 * travels to the booking flow), rings the module that solves it on the map and explains it below.
 * "Probar mi sistema" sends a test order through the selected modules.
 * The map, its light-carrying cable and the "Lo resuelve" panel are always on show (founders,
 * 2026-12-18): until the visitor picks, the first pain is previewed without touching their system.
 */
export function PainsSystem() {
  const p = copy.pains;
  const s = copy.system;
  const [, setPain] = usePain();
  const [selected] = useDemoModules();
  const [picked, setPicked] = useState<PainItem["key"] | "all" | null>(null);
  const [run, setRun] = useState<TestRun | null>(null);
  const [light, setLight] = useState<TestRun | null>(null);
  const [zoom, setZoom] = useState<{ id: number; module: ModuleId } | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const answer = useRef<HTMLHeadingElement>(null);
  const { scenario } = useScenario();

  const item = picked === "all" ? null : (p.items.find((i) => i.key === picked) ?? p.items[0]);
  const focus: ModuleId | null = item?.module ?? null;
  // Before any choice, the preview lights the first pain's modules (display only, store untouched).
  const shown = selected.length > 0 || picked !== null ? selected : item ? painMap[item.pain].modules : selected;
  const path = testOrder.filter((m) => shown.includes(m));

  useEffect(() => () => clearTimeout(hintTimer.current), []);

  const load = (pain: PainId, from: Element | null, solver?: ModuleId) => {
    haptic();
    noteJourney({ painPicked: true });
    setPain(pain);
    const next = pain === "all" ? modules : painMap[pain].modules;
    setDemoModules(next);
    setRun(null);
    // The map camera pushes in on the module that solves it, then pulls back to its connections.
    setZoom((cur) => (solver ? { id: (cur?.id ?? 0) + 1, module: solver } : null));
    // Hand-off: the picked pain travels to the answer, and its modules light along their flows.
    if (from && answer.current) void flyPulse(from, answer.current, { arc: 0.1 });
    setLight((cur) => ({ id: (cur?.id ?? 1000) + 1, path: testOrder.filter((m) => next.includes(m)), step: stagger.flow }));
  };

  const test = () => {
    if (path.length === 0) return;
    haptic();
    noteJourney({ tested: true });
    setLight(null);
    setRun((cur) => ({ id: (cur?.id ?? 0) + 1, path }));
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
    hintTimer.current = setTimeout(() => getThread()?.hint("dolores", "demo"), end + 200);
  };

  const others = item ? painMap[item.pain].modules.filter((m) => m !== item.module) : [];
  const FocusIcon = focus ? moduleIcons[focus] : null;

  return (
    <section id="dolores" aria-labelledby="dolores-title" className="section surface-tint relative">
      <div className="container-page grid gap-8 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-10">
        <div className="lg:col-span-4">
          <RevealHeading id="dolores-title" className="display-wide text-step-5 font-[700] tracking-[-0.03em]">
            {p.title}
          </RevealHeading>
          <p className="mt-4 max-w-[28rem] text-step-1 text-muted">
            <ScenarioText field="painsIntro" fallback={p.intro} />
          </p>
          <BusinessSwitch className="mt-2" />

          <fieldset className="mt-7 lg:mt-9">
            <legend className="text-step--1 font-medium text-fg">{p.legend}</legend>
            <div className="mt-3 flex flex-col gap-2">
              {p.items.map((it) => {
                const on = picked === it.key;
                return (
                  <label key={it.key} className="pain-option" data-on={on || undefined}>
                    <input
                      type="radio"
                      name="dolor"
                      value={it.key}
                      checked={on}
                      onChange={(e) => {
                        setPicked(it.key);
                        load(it.pain, e.currentTarget.closest("label"), it.module);
                      }}
                      className="sr-only"
                    />
                    <span aria-hidden className="pain-box">
                      {on && <Check size={11} weight="bold" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-medium leading-snug text-fg">{it.title}</span>
                      <span className="pain-detail">{it.detail}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            <button
              type="button"
              onClick={(e) => {
                setPicked("all");
                load("all", e.currentTarget);
              }}
              aria-pressed={picked === "all"}
              className="link-quiet mt-3 inline-flex min-h-11 items-center gap-1.5 text-step--1 font-medium"
            >
              {p.all}
              <ArrowRight aria-hidden size={15} weight="bold" />
            </button>
          </fieldset>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-8 lg:pt-2">
          <div aria-live="polite" className="pains-answer order-1 lg:order-2">
            {item && FocusIcon ? (
              <div key={item.key} className="enter-up">
                <p className="text-step--2 font-medium uppercase tracking-[0.08em] text-accent-text">{p.solves}</p>
                <h3 ref={answer} className="mt-1.5 flex items-center gap-2.5 font-display text-step-2 font-semibold text-fg">
                  <FocusIcon aria-hidden size={22} weight="fill" className="shrink-0 text-accent" />
                  {s.modules[item.module].label}
                </h3>
                <p className="mt-1 text-step-0 font-medium text-fg">{s.modules[item.module].detail}</p>
                <p className="mt-2 max-w-[38rem] text-step-0 text-text">{s.modules[item.module].does}</p>
                <p className="mt-1.5 max-w-[38rem] text-step--1 text-muted">
                  <span className="font-semibold text-subtle">{s.panel.example}: </span>
                  {scenario.examples[item.module] ?? s.modules[item.module].example}
                </p>
                {others.length > 0 && (
                  <p className="mt-3 flex flex-wrap items-center gap-1.5 text-step--2 text-muted">
                    <span className="mr-1">{p.connects}</span>
                    {others.map((m, i) => (
                      <span
                        key={m}
                        className="builder-tag rounded-full border border-touch/45 bg-touch/[0.07] px-2.5 py-1 font-medium text-fg"
                        style={{ transitionDelay: `${i * stagger.base}ms` }}
                      >
                        {s.modules[m].label}
                      </span>
                    ))}
                  </p>
                )}
              </div>
            ) : (
              <h3 ref={answer} className="text-step--1 font-normal text-muted">
                {picked === "all" ? s.pains.all.summary : p.empty}
              </h3>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={test} disabled={path.length === 0} className="btn btn-secondary min-h-11">
                <PaperPlaneTilt aria-hidden size={17} weight="bold" />
                {s.test.button}
              </button>
            </div>
            {run && (
              <ol key={run.id} aria-live="polite" className="mt-4 flex flex-col gap-1.5">
                <li className="text-step--2 font-semibold text-muted">{scenario.test.title}</li>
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
                      <span className="font-semibold text-fg">{s.modules[m].label}:</span>{" "}
                      {scenario.test.reactions[m] ?? s.test.reactions[m]}
                    </span>
                  </li>
                ))}
                <li className="enter-up pt-1 text-step--2 text-muted" style={{ transitionDelay: `${run.path.length * TEST_STEP_MS + 200}ms` }}>
                  {fmt(s.test.done, { n: run.path.length })}
                </li>
              </ol>
            )}
          </div>
          {/* The map and its cable stay visible and animated at all times (founders, 2026-12-18). */}
          <div className="order-2 lg:order-1">
            <p className="mb-3 text-step--1 font-medium text-muted">{s.title}</p>
            <SystemDiagram selected={shown} run={run ?? light} focus={focus} zoom={zoom} />
          </div>
        </div>

        <TypeOnView
          className="font-display text-step-2 font-[620] leading-[1.15] tracking-[-0.015em] lg:col-span-12"
          parts={[
            { text: p.closing[0], className: "text-muted" },
            { text: p.closing[1], className: "text-accent-text" },
          ]}
        />
      </div>
    </section>
  );
}
