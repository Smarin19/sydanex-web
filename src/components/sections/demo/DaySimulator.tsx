"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import NumberFlow from "@number-flow/react";
import type { Icon } from "@phosphor-icons/react";
import {
  ArrowCounterClockwise,
  CashRegister,
  ChatCircleDots,
  Check,
  Clock,
  Package,
  Pause,
  Play,
  Question,
  WarningCircle,
} from "@phosphor-icons/react";
import { copy, fmt } from "@/content";
import type { SimArtifact } from "@/content/es";
import { simEvents, simModules, simNodes, simTotals, type SimEventId, type SimNode, type SimTotals } from "@/content/simulator";
import type { SimEventCopy } from "@/content/business";
import { addDemoModules, flashActivity, noteJourney, useScenario } from "@/lib/stores";
import { formatCop } from "@/lib/format";
import { cn } from "@/lib/cn";
import { BookingButton } from "@/components/booking/BookingButton";
import { moduleIcons } from "@/components/sections/system/module-icons";

type World = "before" | "after";

/** Delay between modules as an event flows down the "Con SYDANEX" pipeline. */
const STEP_MS = 420;
const AUTOPLAY_MS = 2700;

const eventIcons: Record<SimEventId, Icon> = {
  pedido: ChatCircleDots,
  stock: Question,
  agotado: Package,
  cierre: CashRegister,
};

const eventById = (id: SimEventId) => simEvents.find((e) => e.id === id)!;

/** The day's copy for the visitor's business (the distribuidora day while unanswered). */
function useDay() {
  const { scenario, scenarioId } = useScenario();
  const events: Record<SimEventId, SimEventCopy> = scenario.events ?? copy.demo.events;
  return { events, scenario, scenarioId };
}

/**
 * "Mira el cambio": one illustrative business day told twice. The visitor fires the day's moments
 * (or plays the whole day); "Hoy, sin sistema" piles up chats, notes and Excel errors while
 * "Con SYDANEX" sends the same event down the module pipeline, each module showing its reaction.
 * Desktop shows both worlds side by side; phones switch between them (toggle or swipe).
 */
export function DaySimulator() {
  const d = copy.demo;
  const { events, scenario, scenarioId } = useDay();
  const [fired, setFired] = useState<SimEventId[]>([]);
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useState<World>("before");
  const [unseen, setUnseen] = useState<World | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const worlds = useRef<HTMLDivElement>(null);

  const done = fired.length === simEvents.length;
  const isPlaying = playing && !done;
  const before = simTotals(fired, "before", scenarioId);
  const after = simTotals(fired, "after", scenarioId);
  const last = fired.at(-1);

  const fire = (id: SimEventId) => {
    if (fired.includes(id)) return;
    const ev = eventById(id);
    const c = events[id];
    setFired((cur) => (cur.includes(id) ? cur : [...cur, id]));
    noteJourney({ day: [id] });
    setUnseen(view === "before" ? "after" : "before");
    flashActivity(copy.status.events[id], ev.path.length * STEP_MS + 700);
    setAnnouncement(
      fmt(d.announce, {
        time: c.time,
        label: c.label,
        before: c.before.map((a) => ("text" in a ? a.text : a.rows.map((r) => r.join(" ")).join(", "))).join(" "),
        after: Object.values(c.after).join(". "),
      }),
    );
  };

  /** Phones: the result lives below the buttons, so bring the world into view after a tap. */
  const fireFromButton = (id: SimEventId) => {
    fire(id);
    const el = worlds.current;
    if (!el || window.matchMedia("(min-width: 48rem)").matches) return;
    if (el.getBoundingClientRect().top > window.innerHeight * 0.55) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    }
  };

  const fireRef = useRef(fire);
  useEffect(() => {
    fireRef.current = fire;
  });

  // Autoplay: one moment of the day every few seconds, stops by itself at the end of the day.
  useEffect(() => {
    if (!isPlaying) return;
    const next = simEvents.find((e) => !fired.includes(e.id));
    if (!next) return;
    const t = setTimeout(() => fireRef.current(next.id), fired.length === 0 ? 120 : AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [isPlaying, fired]);

  const reset = () => {
    setPlaying(false);
    setFired([]);
    setUnseen(null);
    setAnnouncement("");
  };

  const togglePlay = () => {
    if (isPlaying) return setPlaying(false);
    if (done) setFired([]);
    setPlaying(true);
  };

  const scrub = (n: number) => {
    setPlaying(false);
    const ids = simEvents.slice(0, n).map((e) => e.id);
    setFired(ids);
    noteJourney({ day: ids });
  };

  const show = (w: World) => {
    setView(w);
    if (unseen === w) setUnseen(null);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType !== "touch") return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.4) show(dx < 0 ? "after" : "before");
  };

  const scrubValue = fired.length;
  const clock = scrubValue === 0 ? d.dayStart : events[simEvents[scrubValue - 1].id].time;

  return (
    <div className="flex flex-col gap-6">
      {/* Controls: illustrative label, play/reset, scrubber and the day's moments. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-step--2 text-muted">
          <span className="rounded-full border border-touch/50 px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-touch">
            {d.badge}
          </span>
          {scenario.business}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={togglePlay} className="btn btn-secondary min-h-11 px-4" aria-pressed={isPlaying}>
            {isPlaying ? <Pause aria-hidden size={16} weight="fill" /> : <Play aria-hidden size={16} weight="fill" />}
            {isPlaying ? d.pause : done ? d.replay : d.play}
          </button>
          <button
            type="button"
            onClick={reset}
            disabled={fired.length === 0}
            className="btn min-h-11 min-w-11 px-3 text-muted hover:text-fg"
          >
            <ArrowCounterClockwise aria-hidden size={16} />
            {/* Icon-only on the narrowest phones so play and reset share one row at 320px. */}
            <span className="max-[22.4rem]:sr-only">{d.reset}</span>
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="sim-scrubber" className="text-step--2 font-medium text-muted">
            {d.scrubber}
          </label>
          <span className="tabular font-mono text-step--2 text-fg" aria-hidden>
            {clock}
          </span>
        </div>
        <input
          id="sim-scrubber"
          type="range"
          min={0}
          max={simEvents.length}
          step={1}
          value={scrubValue}
          aria-valuetext={scrubValue === 0 ? d.dayStart : `${clock}, ${events[simEvents[scrubValue - 1].id].label}`}
          onChange={(e) => scrub(Number(e.target.value))}
          className="sim-range mt-1 h-11 w-full cursor-pointer"
          style={{ "--fill": `${(scrubValue / simEvents.length) * 100}%` } as CSSProperties}
        />
        <ol aria-label={d.eventsLabel} className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {simEvents.map(({ id }) => {
            const c = events[id];
            const on = fired.includes(id);
            const IconCmp = eventIcons[id];
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => fireFromButton(id)}
                  aria-pressed={on}
                  className={cn(
                    "relative flex h-full min-h-[4.25rem] w-full items-start gap-2.5 rounded-[var(--radius-control)] border px-3 py-2.5 text-left transition-[border-color,background-color,transform] duration-[var(--dur-micro)] active:scale-[0.98]",
                    on ? "border-touch/70 bg-touch/[0.07]" : "border-line-strong bg-raised hover:border-n-9",
                  )}
                >
                  <IconCmp aria-hidden size={18} className={cn("mt-0.5 shrink-0", on ? "text-touch" : "text-accent")} />
                  <span className="min-w-0">
                    <span className="tabular block font-mono text-[0.6875rem] text-subtle">{c.time}</span>
                    <span className="block text-step--1 font-medium leading-snug text-fg">{c.label}</span>
                  </span>
                  {on && (
                    <span aria-hidden className="absolute right-2 top-2 grid size-4 place-items-center rounded-full bg-touch text-bg">
                      <Check size={10} weight="bold" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Phones: one world at a time. */}
      <div ref={worlds} role="group" aria-label={d.worldsLabel} className="scroll-mt-[calc(var(--header-h)+0.75rem)] md:hidden">
        <div className="grid grid-cols-2 gap-1 rounded-[var(--radius-panel)] border border-line-strong p-1">
          {(["before", "after"] as const).map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={view === w}
              onClick={() => show(w)}
              className={cn(
                "relative min-h-11 rounded-[var(--radius-control)] px-2 text-step--1 font-semibold transition-colors duration-[var(--dur-micro)]",
                view === w ? (w === "after" ? "bg-accent/15 text-fg" : "bg-raised text-fg") : "text-muted",
              )}
            >
              {d.worlds[w].title}
              {unseen === w && (
                <span className="absolute right-2 top-2 size-2 rounded-full bg-touch">
                  <span className="sr-only">, {d.unseen}</span>
                </span>
              )}
            </button>
          ))}
        </div>
        <p className="mt-2 text-center text-step--2 text-subtle">{d.swipeHint}</p>
      </div>

      <div
        className="grid touch-pan-y gap-4 md:grid-cols-2 md:gap-5"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
      >
        <WorldPanel world="before" hidden={view !== "before"} totals={before}>
          <BeforePile fired={fired} />
        </WorldPanel>
        <WorldPanel world="after" hidden={view !== "after"} totals={after} other={before}>
          <AfterPipeline fired={fired} last={last} />
        </WorldPanel>
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {done && <Summary before={before} after={after} />}

    </div>
  );
}

function WorldPanel({
  world,
  hidden,
  totals,
  other,
  children,
}: {
  world: World;
  hidden: boolean;
  totals: SimTotals;
  other?: SimTotals;
  children: ReactNode;
}) {
  const d = copy.demo;
  const titleId = `sim-${world}-title`;
  const after = world === "after";
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex-col rounded-[var(--radius-panel)] border p-4 sm:p-5 md:flex",
        hidden ? "hidden" : "flex",
        after ? "border-accent/40 bg-bg" : "border-line-strong bg-bg",
      )}
    >
      <header className="flex items-baseline justify-between gap-3">
        <h3 id={titleId} className="flex items-center gap-2 font-display text-step-1 font-semibold">
          <span aria-hidden className={cn("size-2 rounded-full", after ? "bg-accent" : "bg-danger-line")} />
          {d.worlds[world].title}
        </h3>
        <p className="hidden text-right text-step--2 text-subtle sm:block">{d.worlds[world].note}</p>
      </header>
      <Metrics totals={totals} other={other} world={world} />
      <div className="mt-5 flex-1">{children}</div>
    </section>
  );
}

function Metrics({ totals, other, world }: { totals: SimTotals; other?: SimTotals; world: World }) {
  const d = copy.demo;
  const tone = world === "after" ? "text-accent-text" : "text-fg";
  const rows: { key: keyof SimTotals; node: ReactNode; otherText?: string }[] = [
    {
      key: "response",
      node:
        totals.response === null ? (
          <span className="text-subtle">—</span>
        ) : (
          <NumberFlow value={totals.response} suffix=" min" locales="es-CO" />
        ),
      otherText: other?.response != null ? `${other.response} min` : undefined,
    },
    {
      key: "lost",
      node: (
        <span className={cn(world === "before" && totals.lost > 0 && "text-danger-text")}>
          <NumberFlow value={totals.lost} locales="es-CO" />
        </span>
      ),
      otherText: other ? String(other.lost) : undefined,
    },
    {
      key: "hours",
      node: <NumberFlow value={totals.hours} suffix=" h" locales="es-CO" format={{ maximumFractionDigits: 1 }} />,
      otherText: other ? `${other.hours.toLocaleString("es-CO")} h` : undefined,
    },
    {
      key: "sales",
      node: <NumberFlow value={totals.sales} prefix="$" locales="es-CO" format={{ maximumFractionDigits: 0 }} />,
      otherText: other ? formatCop(other.sales) : undefined,
    },
  ];
  return (
    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-3.5">
      {rows.map((r) => (
        <div key={r.key} className="min-w-0">
          <dt className="text-step--2 text-muted">{d.metrics[r.key]}</dt>
          <dd className={cn("tabular font-display text-step-2 font-semibold leading-tight", tone)}>{r.node}</dd>
          {r.otherText !== undefined && (
            <dd className="tabular text-[0.75rem] text-subtle md:hidden">{fmt(d.other, { value: r.otherText })}</dd>
          )}
        </div>
      ))}
    </dl>
  );
}

const tilt = ["-1.4deg", "0.9deg", "-0.5deg", "1.3deg", "-1deg", "0.6deg", "-1.6deg", "1deg"];

function BeforePile({ fired }: { fired: readonly SimEventId[] }) {
  const d = copy.demo;
  const { events } = useDay();
  if (fired.length === 0) {
    return <p className="text-step--1 text-muted">{d.emptyBefore}</p>;
  }
  // Chronological index keeps each piece's tilt stable while newer pieces land on top.
  let k = 0;
  const pieces = fired.flatMap((id) => events[id].before.map((a, i) => ({ key: `${id}-${i}`, a, k: k++ })));
  return (
    <ul className="flex flex-col-reverse gap-2.5">
      {pieces.map(({ key, a, k: idx }) => (
        <li
          key={key}
          className="sim-piece"
          style={{ "--tilt": tilt[idx % tilt.length], "--piece-delay": `${(idx % 2) * 160}ms` } as CSSProperties}
        >
          <Artifact a={a} />
        </li>
      ))}
    </ul>
  );
}

function Artifact({ a }: { a: SimArtifact }) {
  switch (a.kind) {
    case "chat":
      return (
        <div className="max-w-[22rem] rounded-[10px] rounded-tl-[3px] bg-wa-bubble px-3 py-2 text-step--1 text-wa-text shadow-[0_8px_20px_-12px_rgb(0_0_0/0.8)]">
          <p>{a.text}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[0.75rem] font-medium text-danger-text">
            <Clock aria-hidden size={13} weight="bold" />
            {a.meta}
          </p>
        </div>
      );
    case "note":
      return (
        <p className="ml-auto w-fit max-w-[16rem] rounded-[3px] bg-sticky px-3 py-2.5 text-step--1 font-medium text-sticky-ink shadow-[0_10px_20px_-14px_rgb(0_0_0/0.9)]">
          {a.text}
        </p>
      );
    case "loss":
      return (
        <p className="flex items-start gap-2 rounded-[var(--radius-control)] border border-danger-line/50 bg-danger-line/[0.07] px-3 py-2 text-step--1 text-danger-text">
          <WarningCircle aria-hidden size={18} className="mt-[0.1em] shrink-0" />
          {a.text}
        </p>
      );
    case "sheet":
      return (
        <table className="w-full max-w-[22rem] border-collapse overflow-hidden rounded-[3px] bg-paper font-mono text-[0.75rem] text-ink shadow-[0_10px_20px_-14px_rgb(0_0_0/0.9)]">
          <tbody>
            {a.rows.map(([l, r]) => (
              <tr key={l} className="border-b border-paper-grid last:border-b-0">
                <td className="border-r border-paper-grid px-2.5 py-1.5">{l}</td>
                <td
                  className={cn(
                    "px-2.5 py-1.5 text-right",
                    (r.startsWith("#") || r.startsWith("-") || r.startsWith("hace")) && "font-semibold text-[#b3261e]",
                  )}
                >
                  {r}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
  }
}

function AfterPipeline({ fired, last }: { fired: readonly SimEventId[]; last: SimEventId | undefined }) {
  const d = copy.demo;
  const { events } = useDay();
  const lastPath = last ? eventById(last).path : [];
  const latestFor = (node: SimNode) =>
    [...fired].reverse().find((id) => eventById(id).path.includes(node));

  return (
    <div>
      {fired.length === 0 && <p className="mb-4 text-step--1 text-muted">{d.emptyAfter}</p>}
      <ol className="flex flex-col">
        {simNodes.map((node, i) => {
          const next = simNodes[i + 1];
          const ev = latestFor(node);
          const order = lastPath.indexOf(node);
          const now = order >= 0;
          const segNow = now && next !== undefined && lastPath.includes(next);
          const segUsed =
            next !== undefined && fired.some((id) => eventById(id).path.includes(node) && eventById(id).path.includes(next));
          const IconCmp = moduleIcons[node];
          const delay = `${Math.max(order, 0) * STEP_MS}ms`;
          return (
            <li key={node} className="relative grid grid-cols-[2.5rem_1fr] gap-x-3 pb-4 last:pb-0">
              {next !== undefined && (
                <span aria-hidden className="flow-seg" data-lit={segUsed}>
                  {segNow && (
                    <span
                      key={`${fired.length}-${node}`}
                      className="flow-dot"
                      style={{ "--dot-delay": `${order * STEP_MS + 120}ms` } as CSSProperties}
                    />
                  )}
                </span>
              )}
              <span
                className={cn(
                  "relative grid size-10 place-items-center rounded-full border bg-raised transition-[border-color,color] duration-[var(--dur-panel)]",
                  ev ? "border-accent/70 text-accent" : "border-line-strong text-subtle",
                )}
                style={{ transitionDelay: now ? delay : "0ms" }}
              >
                <IconCmp aria-hidden size={18} />
                {now && <span key={`${fired.length}-${node}`} aria-hidden className="flow-ping" style={{ "--ping-delay": delay } as CSSProperties} />}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-step--1 font-medium text-fg">{copy.system.modules[node].label}</p>
                {ev ? (
                  <p
                    key={ev}
                    className={cn(
                      "mt-1 flex w-fit items-start gap-2 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-step--2 transition-[opacity,translate,border-color] duration-[var(--dur-panel)] ease-out starting:translate-y-1 starting:opacity-0",
                      now ? "border-accent/40 bg-accent/[0.07] text-text" : "border-line text-muted",
                    )}
                    style={{ transitionDelay: now ? `${order * STEP_MS + 160}ms` : "0ms" }}
                  >
                    <Check aria-hidden size={14} weight="bold" className="mt-[0.15em] shrink-0 text-accent" />
                    {events[ev].after[node]}
                  </p>
                ) : (
                  <p className="mt-0.5 text-step--2 text-subtle">{d.idle}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Summary({ before, after }: { before: SimTotals; after: SimTotals }) {
  const s = copy.demo.summary;
  const saved = before.lost - after.lost;
  const hours = before.hours - after.hours;
  return (
    <div className="grid gap-6 rounded-[var(--radius-panel)] border border-accent/40 bg-raised p-5 enter-up enter-slow sm:p-7 lg:grid-cols-[1fr_auto] lg:items-end">
      <div>
        <h3 className="max-w-[46rem] font-display text-step-2 font-semibold leading-tight text-fg">
          {s.title}: <span className="tabular text-accent-text">{saved}</span> {s.saved},{" "}
          <span className="tabular text-accent-text">{hours.toLocaleString("es-CO")}</span> {s.hours} y{" "}
          <span className="tabular text-accent-text">{formatCop(after.sales)}</span>{" "}
          {fmt(s.sales, { before: formatCop(before.sales) })}.
        </h3>
        <p className="mt-3 text-step--1 text-muted">{s.lead}</p>
        <p className="mt-1 text-step--2 text-subtle">{s.note}</p>
      </div>
      <BookingButton className="w-full sm:w-auto" onClick={() => addDemoModules(simModules)} />
    </div>
  );
}

/** Restart the day when the business type changes, so every moment reads in the new scenario. */
export function ScenarioDay() {
  const { scenarioId } = useScenario();
  return <DaySimulator key={scenarioId} />;
}
