"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import NumberFlow from "@number-flow/react";
import { Check } from "@phosphor-icons/react";
import { copy } from "@/content";
import { simEvents, simTotals, testOrder } from "@/content/simulator";
import { BookingButton } from "@/components/booking/BookingButton";
import { daySummary } from "@/components/booking/compose";
import { useDemoModules, useJourney, usePain, useScenario } from "@/lib/stores";
import { BusinessSwitch } from "./BusinessPicker";
import { cn } from "@/lib/cn";

/**
 * End of the thread: "Tu sistema está listo para la demo". A compact summary of what the visitor
 * chose on the way down (business, pain, modules, the simulated day) with one "Agendar cita" that
 * carries all of it into the booking message. With no interactions, a gentle default.
 */
export function PayoffCard() {
  const p = copy.journey.payoff;
  const { business, scenarioId } = useScenario();
  const [pain] = usePain();
  const [mods] = useDemoModules();
  const journey = useJourney();
  const day = daySummary(journey.day, scenarioId);
  const painShown = journey.painPicked || pain !== "all";
  const any = Boolean(business || painShown || mods.length > 0 || day || journey.tested);
  const ordered = testOrder.filter((m) => mods.includes(m));
  const full = journey.day.length === simEvents.length;

  // Simulator -> payoff hand-off: the day's numbers count up from zero the first time the card is in
  // view after the day completed (the same NumberFlow counters as "Mira el cambio").
  const rowRef = useRef<HTMLDivElement>(null);
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    const el = rowRef.current;
    if (!full || landed || !el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLanded(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [full, landed]);
  let dayNode: ReactNode = day;
  if (full) {
    const before = simTotals(journey.day, "before", scenarioId);
    const after = simTotals(journey.day, "after", scenarioId);
    const values: Record<string, number> = { "{saved}": before.lost - after.lost, "{hours}": before.hours - after.hours };
    dayNode = p.dayFull.split(/({saved}|{hours})/).map((part, i) =>
      part in values ? (
        <NumberFlow
          key={i}
          value={landed ? values[part] : 0}
          locales="es-CO"
          format={{ maximumFractionDigits: 1 }}
          className="tabular text-accent-text"
        />
      ) : (
        <span key={i}>{part}</span>
      ),
    );
  }

  return (
    <div
      data-thread-end
      aria-live="polite"
      className="rounded-[var(--radius-panel)] border border-line-strong bg-surface p-5 xs:p-6"
    >
      <h3 className="font-display text-step-1 font-semibold leading-tight text-fg">{any ? p.title : p.emptyTitle}</h3>
      {any ? (
        <dl className="mt-4 grid gap-3.5 text-step--1">
          <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-3">
            <dt className="text-subtle">{p.business}</dt>
            <dd>
              <BusinessSwitch label={business ? undefined : p.noBusiness} className="text-fg [&_span]:text-fg" />
            </dd>
          </div>
          {painShown && (
            <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-3">
              <dt className="text-subtle">{p.pain}</dt>
              <dd className="text-fg">{copy.system.pains[pain].label}</dd>
            </div>
          )}
          {ordered.length > 0 && (
            <div className="grid gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-3">
              <dt className="text-subtle">{p.modules}</dt>
              <dd>
                <ul className="flex flex-wrap gap-1.5">
                  {ordered.map((m) => (
                    <li
                      key={m}
                      className="rounded-full border border-touch/45 bg-touch/[0.07] px-2.5 py-0.5 text-step--2 font-medium text-fg"
                    >
                      {copy.system.modules[m].label}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
          {(day || journey.tested) && (
            <div
              ref={rowRef}
              className={cn(
                "-mx-2 grid gap-1 rounded-[var(--radius-control)] px-2 sm:grid-cols-[9rem_1fr] sm:gap-3",
                landed && "payoff-new",
              )}
            >
              <dt className="text-subtle">{p.day}</dt>
              <dd className="grid gap-1 text-fg">
                {day && <span>{dayNode}</span>}
                {journey.tested && (
                  <span className="flex items-center gap-1.5 text-muted">
                    <Check aria-hidden size={14} weight="bold" className="shrink-0 text-accent" />
                    {p.tested}
                  </span>
                )}
              </dd>
            </div>
          )}
        </dl>
      ) : (
        <p className="mt-2 max-w-[30rem] text-step--1 text-muted">{p.empty}</p>
      )}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <BookingButton className="w-full sm:w-auto" />
        {any && <p className="text-step--2 text-subtle">{p.note}</p>}
      </div>
    </div>
  );
}
