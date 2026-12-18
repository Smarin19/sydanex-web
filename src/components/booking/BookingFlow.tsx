"use client";

import Link from "next/link";
import { useId, useRef, useState, type ElementType, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, WhatsappLogo, X } from "@phosphor-icons/react";
import { copy, fmt, site } from "@/content";
import { painOrder } from "@/content/system";
import type { PainId, TimeSlot } from "@/content/types";
import { noteJourney, useDemoModules, useJourney, usePain, useScenario } from "@/lib/stores";
import { handBackToPill, markHandBack } from "@/lib/choreo";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";
import { bookingTarget, daySummary } from "./compose";

type Field = "name" | "phone" | "time" | "consent";
type Errors = Partial<Record<Field, string>>;
type Step = 1 | 2 | "done";

const times: TimeSlot[] = ["manana", "tarde"];
const inputErrorKey: Record<string, Field> = { nombre: "name", whatsapp: "phone", autorizacion: "consent" };

const fieldClass =
  "mt-2 w-full rounded-[var(--radius-control)] border border-field bg-bg px-3.5 py-3 text-step-0 text-fg transition-[border-color,box-shadow] duration-[var(--dur-press)] placeholder:text-subtle hover:border-n-10 focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 aria-[invalid=true]:border-danger-line";

const chipClass =
  "inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border px-4 py-2.5 text-left text-step--1 font-medium transition-[background-color,border-color,color,transform] duration-[var(--dur-micro)] active:scale-[0.98]";

type Props = {
  /** Heading element. The sheet passes vaul's Drawer.Title so the dialog is labelled. */
  TitleAs?: ElementType;
  titleId?: string;
  /** Present when the flow lives in a sheet/dialog; renders a close button. */
  onClose?: () => void;
  /** Inline (final section) hides the title: the section heading already says it. */
  inline?: boolean;
  /** Inline but titled (/agendar/): the flow is the page, so its title and intro stay visible. */
  showTitle?: boolean;
  /** A line under the intro, e.g. the WhatsApp reply promise on /agendar/. */
  note?: ReactNode;
};

/**
 * Two-step booking: one tap (what hurts), then four short fields. Submitting opens site.bookingUrl
 * with the data as query params, or WhatsApp with a prefilled message when no booking page exists.
 * Pain and "Incluir en mi demo" modules are shared stores, so choices made on the page carry over.
 */
export function BookingFlow({ TitleAs = "h2", titleId, onClose, inline = false, showTitle = !inline, note }: Props) {
  const b = copy.booking;
  const [pain, setPain] = usePain();
  const [modules, toggleModule] = useDemoModules();
  const { business, scenarioId } = useScenario();
  const journey = useJourney();
  const [step, setStep] = useState<Step>(1);
  const [picked, setPicked] = useState(pain !== "all");
  const [time, setTime] = useState<TimeSlot | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<{ name: string; kind: "booking" | "whatsapp"; url: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;

  const focusSoon = (selector: string) =>
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(selector)?.focus());

  function choose(p: PainId) {
    setPain(p);
    setPicked(true);
    noteJourney({ painPicked: true });
    setStep(2);
    focusSoon(`#${CSS.escape(id("name"))}`);
  }

  function back() {
    setStep(1);
    focusSoon("[aria-pressed='true']");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const data = new FormData(formEl);
    const name = String(data.get("nombre") ?? "").trim();
    const phone = String(data.get("whatsapp") ?? "").trim();
    const company = String(data.get("empresa") ?? "").trim();
    const consent = data.get("autorizacion") === "si";
    const digits = phone.replace(/\D/g, "");

    const next: Errors = {};
    if (!name) next.name = b.errors.name;
    if (digits.length < 7 || digits.length > 15 || /[^\d\s+()-]/.test(phone)) next.phone = b.errors.phone;
    if (!time) next.time = b.errors.time;
    if (!consent) next.consent = b.errors.consent;
    setErrors(next);
    const first = (["name", "phone", "time", "consent"] as const).find((k) => next[k]);
    if (first || !time) {
      if (first) focusSoon(first === "time" ? `[name='horario']` : `#${CSS.escape(id(first))}`);
      return;
    }

    const target = bookingTarget({
      name,
      phone,
      company,
      time,
      pain,
      modules,
      business,
      day: daySummary(journey.day, scenarioId),
    });
    window.open(target.url, "_blank", "noopener,noreferrer");
    setResult({ name: name.split(/\s+/)[0] ?? name, ...target });
    setStep("done");
    noteJourney({ booked: true });
    // Inline (Agenda section): the confirmation flies to the header pill now; in the sheet/dialog it
    // flies when the surface closes (BookingModal), so it never travels behind a modal layer.
    if (inline) handBackToPill(formEl);
    else markHandBack();
    focusSoon(`#${CSS.escape(id("done"))}`);
  }

  const err = (k: Field) =>
    errors[k] ? (
      <p id={id(`${k}-err`)} className="mt-2 text-step--2 text-danger-text">
        {errors[k]}
      </p>
    ) : null;

  const moduleChips = modules.length > 0 && (
    <div className="mt-6">
      <p className="text-step--2 font-semibold uppercase tracking-[0.08em] text-subtle">{b.modulesTitle}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {modules.map((m) => (
          <li key={m}>
            <button
              type="button"
              onClick={() => toggleModule(m)}
              aria-label={fmt(b.removeModule, { module: copy.system.modules[m].label })}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-accent/50 bg-raised py-2 pl-3.5 pr-3 text-step--2 font-medium text-fg transition-colors hover:border-accent"
            >
              {copy.system.modules[m].label}
              <X aria-hidden size={14} weight="bold" className="text-subtle" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div ref={root}>
      <div className={cn("flex items-start justify-between gap-4", !showTitle && "sr-only")}>
        <div>
          <TitleAs id={titleId} className="display-wide text-step-3 font-[680] tracking-[-0.02em] text-fg">
            {b.title}
          </TitleAs>
          <p className="mt-2 text-step--1 text-muted">{b.intro}</p>
          {note}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={b.close}
            className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center rounded-[var(--radius-control)] text-muted transition-colors hover:bg-raised hover:text-fg"
          >
            <X aria-hidden size={22} />
          </button>
        )}
      </div>

      {step !== "done" && (
        <div className={cn("flex items-center gap-3", showTitle && "mt-6")} aria-hidden>
          <span className="font-mono text-step--2 uppercase tracking-[0.12em] text-accent-text">
            {fmt(b.step, { n: step })}
          </span>
          <span className="h-px flex-1 bg-line">
            <span
              className="block h-px origin-left bg-accent transition-transform duration-[var(--dur-morph)] ease-in-out"
              style={{ transform: `scaleX(${step === 1 ? 0.5 : 1})` }}
            />
          </span>
        </div>
      )}

      {step === 1 && (
        <div key="s1" className="enter-up">
          <p className="sr-only" aria-live="polite">
            {fmt(b.step, { n: 1 })}
          </p>
          <div role="group" aria-labelledby={id("pain")} className="mt-5">
            <p id={id("pain")} className="font-display text-step-1 font-semibold text-fg">
              {b.painLegend}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {painOrder.map((p) => {
                const on = picked && pain === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(p)}
                    className={cn(
                      chipClass,
                      on ? "border-accent bg-raised text-fg" : "border-line-strong text-muted hover:border-n-9 hover:text-fg",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-4 shrink-0 place-items-center rounded-full border transition-colors",
                        on ? "border-accent bg-accent" : "border-n-9",
                      )}
                    >
                      {on && <span className="size-1.5 rounded-full bg-bg" />}
                    </span>
                    {copy.system.pains[p].label}
                  </button>
                );
              })}
            </div>
          </div>
          {moduleChips}
          {picked && (
            <button type="button" onClick={() => choose(pain)} className="btn btn-primary mt-7 w-full sm:w-auto">
              {b.next}
              <ArrowRight aria-hidden size={16} weight="bold" />
            </button>
          )}
        </div>
      )}

      {step === 2 && (
        <form
          key="s2"
          noValidate
          onSubmit={onSubmit}
          // Fixing a field clears its error right away; the rest wait for the next submit.
          onInput={(e) => {
            const key = inputErrorKey[(e.target as HTMLInputElement).name];
            if (key && errors[key]) setErrors((cur) => ({ ...cur, [key]: undefined }));
          }}
          className="enter-up"
        >
          <p className="sr-only" aria-live="polite">
            {fmt(b.step, { n: 2 })}
          </p>
          <div className="mt-5 flex items-center justify-between gap-3 rounded-[var(--radius-control)] border border-line bg-raised px-4 py-2.5">
            <p className="min-w-0 text-step--1 text-muted">
              {b.chosen}: <span className="font-medium text-fg">{copy.system.pains[pain].label}</span>
            </p>
            <button
              type="button"
              onClick={back}
              className="-mr-2 inline-flex min-h-11 shrink-0 items-center gap-1.5 px-2 text-step--1 font-medium text-accent-text"
            >
              <ArrowLeft aria-hidden size={14} weight="bold" />
              {b.change}
            </button>
          </div>
          {moduleChips}

          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor={id("name")} className="text-step--1 font-medium text-fg">
                {b.fields.name}
              </label>
              <input
                id={id("name")}
                name="nombre"
                autoComplete="name"
                enterKeyHint="next"
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? id("name-err") : undefined}
                className={fieldClass}
              />
              {err("name")}
            </div>
            <div>
              <label htmlFor={id("phone")} className="text-step--1 font-medium text-fg">
                {b.fields.phone}
              </label>
              <input
                id={id("phone")}
                name="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                enterKeyHint="next"
                required
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={`${id("phone-hint")}${errors.phone ? ` ${id("phone-err")}` : ""}`}
                className={fieldClass}
              />
              <p id={id("phone-hint")} className="mt-2 text-step--2 text-muted">
                {b.fields.phoneHint}
              </p>
              {err("phone")}
            </div>
            <div>
              <label htmlFor={id("company")} className="text-step--1 font-medium text-fg">
                {b.fields.company} <span className="font-normal text-subtle">({b.fields.optional})</span>
              </label>
              <input id={id("company")} name="empresa" autoComplete="organization" enterKeyHint="done" className={fieldClass} />
            </div>
            <fieldset aria-describedby={errors.time ? id("time-err") : undefined}>
              <legend className="text-step--1 font-medium text-fg">{b.fields.time}</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {times.map((t) => (
                  <label
                    key={t}
                    className={cn(
                      chipClass,
                      "cursor-pointer justify-center has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                      time === t
                        ? "border-accent bg-raised text-fg"
                        : errors.time
                          ? "border-danger-line text-muted hover:text-fg"
                          : "border-line-strong text-muted hover:text-fg",
                    )}
                  >
                    <input
                      type="radio"
                      name="horario"
                      value={t}
                      checked={time === t}
                      onChange={() => {
                        setTime(t);
                        setErrors((e) => ({ ...e, time: undefined }));
                      }}
                      className="sr-only"
                    />
                    {time === t && <Check aria-hidden size={14} weight="bold" className="text-accent" />}
                    {b.times[t]}
                  </label>
                ))}
              </div>
              {err("time")}
            </fieldset>
            <div>
              <div className="flex gap-3">
                <input
                  id={id("consent")}
                  name="autorizacion"
                  value="si"
                  type="checkbox"
                  required
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={errors.consent ? id("consent-err") : undefined}
                  className="mt-0.5 size-6 shrink-0 accent-[var(--color-action)]"
                />
                <label htmlFor={id("consent")} className="text-step--2 leading-relaxed text-muted">
                  {b.consent}{" "}
                  <Link href="/politica-de-datos/" className="text-fg underline">
                    {b.consentLink}
                  </Link>
                  .
                </label>
              </div>
              {err("consent")}
            </div>
          </div>

          <button type="submit" className="btn btn-primary mt-7 w-full">
            {copy.cta}
            <ArrowRight aria-hidden size={16} weight="bold" />
          </button>
        </form>
      )}

      {step === "done" && result && (
        <div
          key="done"
          className="mt-2 enter-up"
        >
          <div className="grid size-12 place-items-center rounded-full border border-accent/60 bg-raised text-accent">
            <Check aria-hidden size={22} weight="bold" />
          </div>
          <h3 id={id("done")} tabIndex={-1} className="mt-5 text-step-2 font-semibold text-fg outline-none">
            {fmt(b.successTitle, { name: result.name })}
          </h3>
          <p role="status" className="mt-3 text-step-0 text-muted">
            {result.kind === "booking"
              ? b.successBooking
              : fmt(b.successWhatsapp, { whatsappReply: site.whatsappReply, responseTime: site.responseTime })}
          </p>
          <a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center text-step--1 font-medium text-accent-text underline underline-offset-4"
          >
            {b.reopen}
            <span className="sr-only"> {copy.a11y.newTab}</span>
          </a>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {onClose && (
              <button type="button" onClick={onClose} className="btn btn-primary">
                {b.close}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setResult(null);
                setTime(null);
              }}
              className="btn btn-secondary"
            >
              {b.restart}
            </button>
          </div>
        </div>
      )}

      {step !== "done" && (
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-11 items-center gap-2 text-step--1 font-medium text-muted transition-colors hover:text-fg"
        >
          <WhatsappLogo aria-hidden size={18} />
          {b.whatsappDirect}
          <span className="sr-only">{copy.a11y.newTab}</span>
        </a>
      )}
    </div>
  );
}
