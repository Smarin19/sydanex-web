"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { copy, fmt, site } from "@/content";
import { painOrder } from "@/content/system";
import { requestPulse } from "@/lib/nucleo-state";
import { usePain } from "@/lib/stores";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";
import { NucleoAnchor } from "@/components/ui/NucleoAnchor";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { NucleoDrawing } from "@/components/sections/nucleo/NucleoDrawing";

type Field = "name" | "contact" | "business" | "team" | "consent";
type Errors = Partial<Record<Field | "network", string>>;
type Status = "idle" | "sending" | "done-mailto" | "done-endpoint";
type Values = { name: string; contact: string; business: string; team: string; consent: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[\d\s+()-]+$/;

function contactOk(v: string) {
  const s = v.trim();
  if (EMAIL.test(s)) return true;
  const digits = s.replace(/\D/g, "");
  return PHONE.test(s) && digits.length >= 7 && digits.length <= 15;
}

function validate(v: Values): Errors {
  const c = copy.contact.errors;
  const e: Errors = {};
  if (!v.name.trim()) e.name = c.name;
  if (!contactOk(v.contact)) e.contact = c.contact;
  if (!v.business.trim()) e.business = c.business;
  if (!v.team) e.team = c.team;
  if (!v.consent) e.consent = c.consent;
  return e;
}

const order: Field[] = ["name", "contact", "business", "team", "consent"];

/**
 * Two-step form (03 §3 C5). Step 1 is one tap (the pain, shared with the picker above); step 2 asks
 * four short fields plus the Ley 1581 consent. When the form becomes valid, and again on submit, the
 * Núcleo next to it pulses once (its cyan channel runs top to bottom).
 * Static-site delivery: JSON POST to site.formEndpoint when configured, otherwise mailto:. Without JS
 * both steps show and the form posts through the visitor's mail app.
 */
export function Contact() {
  const c = copy.contact;
  const [pain, setPain] = usePain();
  const [step, setStep] = useState<1 | 2>(1);
  const [values, setValues] = useState<Values>({ name: "", contact: "", business: "", team: "", consent: false });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const uid = useId();
  const step2Ref = useRef<HTMLParagraphElement>(null);
  const step1Ref = useRef<HTMLFieldSetElement>(null);
  const wasValid = useRef(false);
  const moved = useRef(false);

  const painText = copy.system.pains[pain];
  const message = pain === "all" ? c.messageAll : fmt(c.messagePain, { pain: painText.short });
  const ids = Object.fromEntries(order.map((k) => [k, `${uid}-${k}`])) as Record<Field, string>;

  const valid = Object.keys(validate(values)).length === 0;
  useEffect(() => {
    if (valid && !wasValid.current) requestPulse();
    wasValid.current = valid;
  }, [valid]);

  useEffect(() => {
    if (!moved.current) return;
    if (step === 2) step2Ref.current?.focus();
    else step1Ref.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
  }, [step]);

  function go(next: 1 | 2) {
    moved.current = true;
    setStep(next);
  }

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = validate(values);
    setErrors(next);
    const first = order.find((k) => next[k]);
    if (first) {
      if (step === 1) go(2);
      requestAnimationFrame(() => document.getElementById(ids[first])?.focus());
      return;
    }
    requestPulse();

    const payload = {
      nombre: values.name.trim(),
      contacto: values.contact.trim(),
      negocio: values.business.trim(),
      equipo: values.team,
      dolor: painText.label,
      autorizacion: true,
    };
    if (site.formEndpoint) {
      setStatus("sending");
      try {
        const res = await fetch(site.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(String(res.status));
        setStatus("done-endpoint");
      } catch {
        setStatus("idle");
        setErrors({ network: c.errors.network });
      }
      return;
    }

    const body = [
      `${c.fields.name}: ${payload.nombre}`,
      `${c.fields.contact}: ${payload.contacto}`,
      `${c.fields.business}: ${payload.negocio}`,
      `${c.fields.team} ${payload.equipo}`,
      `${c.painLegend} ${payload.dolor}`,
      "",
      `${c.consent} ${c.consentLink}.`,
    ].join("\n");
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(c.mailSubject)}&body=${encodeURIComponent(body)}`;
    setStatus("done-mailto");
  }

  const describe = (k: Field, hint?: boolean) =>
    [hint ? `${ids[k]}-hint` : "", errors[k] ? `${ids[k]}-err` : ""].filter(Boolean).join(" ") || undefined;
  const errorLine = (k: Field) =>
    errors[k] ? (
      <p id={`${ids[k]}-err`} className="mt-2 t-small text-danger-text">
        {errors[k]}
      </p>
    ) : null;
  const label = "block t-small font-medium text-fg";

  return (
    <section id="contacto" aria-labelledby="contacto-title" className="section">
      <div className="page">
        <SectionIndex id="contacto" />
        <div className="grid-page mt-12 gap-y-14 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-7">
            <RevealHeading id="contacto-title" className="t-h2 max-w-[16ch]">
              {c.title}
            </RevealHeading>
            <p className="t-body-l mt-8 max-w-[44ch] text-muted">{c.intro}</p>

            <form
              noValidate
              onSubmit={onSubmit}
              action={`mailto:${site.contact.email}?subject=${encodeURIComponent(c.mailSubject)}`}
              method="post"
              encType="text/plain"
              aria-labelledby="contacto-title"
              className="mt-12 max-w-[640px]"
            >
              <div aria-hidden className="flex items-center gap-4 t-micro text-subtle">
                <span className="t-mono">{step === 1 ? c.step1 : c.step2}</span>
                <span className="flex flex-1 gap-1">
                  <span className="h-px flex-1 bg-[var(--line-3)]" />
                  <span className={cn("h-px flex-1 transition-colors duration-[320ms]", step === 2 ? "bg-[var(--line-3)]" : "bg-[var(--line-2)]")} />
                </span>
              </div>

              {/* Step 1: one tap. */}
              <fieldset ref={step1Ref} data-step-hidden={step === 2 || undefined} className="mt-8">
                <legend className="font-display text-[21px] font-semibold text-fg">{c.painLegend}</legend>
                <div className="mt-5 flex flex-wrap gap-2">
                  {painOrder.map((id) => (
                    <label key={id} className="chip">
                      <input
                        type="radio"
                        name="dolor"
                        value={copy.system.pains[id].label}
                        checked={pain === id}
                        onChange={() => setPain(id)}
                        className="sr-only"
                      />
                      {copy.system.pains[id].label}
                    </label>
                  ))}
                </div>
                <div className="js-only mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
                  <button type="button" onClick={() => go(2)} className="btn btn-primary">
                    {c.next}
                  </button>
                  <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className="link-text">
                    {c.whatsappCta}
                    <span className="sr-only"> {copy.a11y.newTab}</span>
                  </a>
                </div>
              </fieldset>

              {/* Step 2: four fields and consent. */}
              <div data-step-hidden={step === 1 || undefined} className="swap-in mt-8">
                <div className="js-only flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line pb-4">
                  <p ref={step2Ref} tabIndex={-1} className="t-small text-muted outline-none">
                    {c.chosen} <span className="font-medium text-fg">{painText.label}</span>
                  </p>
                  <button type="button" onClick={() => go(1)} className="link-text min-h-0 t-small">
                    {c.back}
                  </button>
                </div>

                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor={ids.name} className={label}>
                      {c.fields.name}
                    </label>
                    <input
                      id={ids.name}
                      name="nombre"
                      autoComplete="name"
                      required
                      value={values.name}
                      onChange={(e) => set("name", e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={describe("name")}
                      className="field"
                    />
                    {errorLine("name")}
                  </div>
                  <div>
                    <label htmlFor={ids.contact} className={label}>
                      {c.fields.contact}
                    </label>
                    <input
                      id={ids.contact}
                      name="contacto"
                      autoComplete="tel"
                      inputMode="text"
                      required
                      value={values.contact}
                      onChange={(e) => set("contact", e.target.value)}
                      aria-invalid={Boolean(errors.contact)}
                      aria-describedby={describe("contact", true)}
                      className="field"
                    />
                    <p id={`${ids.contact}-hint`} className="mt-2 t-small text-subtle">
                      {c.fields.contactHint}
                    </p>
                    {errorLine("contact")}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={ids.business} className={label}>
                      {c.fields.business}
                    </label>
                    <input
                      id={ids.business}
                      name="negocio"
                      autoComplete="organization"
                      required
                      value={values.business}
                      onChange={(e) => set("business", e.target.value)}
                      aria-invalid={Boolean(errors.business)}
                      aria-describedby={describe("business", true)}
                      className="field"
                    />
                    <p id={`${ids.business}-hint`} className="mt-2 t-small text-subtle">
                      {c.fields.businessHint}
                    </p>
                    {errorLine("business")}
                  </div>
                  <fieldset className="sm:col-span-2" aria-describedby={describe("team")}>
                    <legend className={label}>{c.fields.team}</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {c.fields.teamOptions.map((opt, i) => (
                        <label key={opt} className="chip t-mono">
                          <input
                            id={i === 0 ? ids.team : undefined}
                            type="radio"
                            name="equipo"
                            value={opt}
                            checked={values.team === opt}
                            onChange={() => set("team", opt)}
                            className="sr-only"
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                    {errorLine("team")}
                  </fieldset>
                </div>

                <div className="mt-8 border-t border-line pt-6">
                  <div className="flex gap-3">
                    <input
                      id={ids.consent}
                      name="autorizacion"
                      value="si"
                      type="checkbox"
                      required
                      checked={values.consent}
                      onChange={(e) => set("consent", e.target.checked)}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={describe("consent")}
                      className="mt-0.5 size-5 shrink-0 accent-[var(--color-action)]"
                    />
                    <label htmlFor={ids.consent} className="t-small text-muted">
                      {c.consent}{" "}
                      <Link href="/politica-de-datos/" prefetch={false} className="text-fg underline decoration-[var(--line-2)] underline-offset-4">
                        {c.consentLink}
                      </Link>
                      .
                    </label>
                  </div>
                  {errorLine("consent")}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button type="submit" disabled={status === "sending"} className="btn btn-primary">
                    {status === "sending" ? c.sending : copy.cta}
                  </button>
                  <p className="flex items-center gap-2 t-small text-muted">
                    <span aria-hidden className={cn("dot-live transition-opacity duration-[200ms]", valid ? "opacity-100" : "opacity-0")} />
                    {fmt(c.outcome, { responseTime: site.responseTime })}
                  </p>
                </div>

                <div role="status" className="mt-5 min-h-6 t-small">
                  {status === "done-mailto" && <p className="text-cyan-text">{c.successMailto}</p>}
                  {status === "done-endpoint" && (
                    <p className="text-cyan-text">{fmt(c.successEndpoint, { responseTime: site.responseTime })}</p>
                  )}
                  {errors.network && (
                    <p className="text-danger-text">
                      {errors.network}{" "}
                      <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className="text-fg underline">
                        {copy.nav.whatsapp}
                        <span className="sr-only"> {copy.a11y.newTab}</span>
                      </a>
                    </p>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* The Núcleo returns here and pulses when the form is ready (03 §5.9 Contact). */}
          <div aria-hidden className="relative hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div className="sticky top-[calc(var(--header-h)+48px)] h-[min(72svh,620px)]">
              <NucleoAnchor kind="contact" className="nucleo-live h-full w-full" />
              <div className="nucleo-static">
                <NucleoDrawing variant="stacked" className="w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
