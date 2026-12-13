"use client";

import { Check } from "@phosphor-icons/react";
import { copy } from "@/content";
import { testOrder } from "@/content/simulator";
import { BookingButton } from "@/components/booking/BookingButton";
import { daySummary } from "@/components/booking/compose";
import { useDemoModules, useJourney, usePain, useScenario } from "@/lib/stores";
import { BusinessSwitch } from "./BusinessPicker";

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
            <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-3">
              <dt className="text-subtle">{p.day}</dt>
              <dd className="grid gap-1 text-fg">
                {day && <span>{day}</span>}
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
