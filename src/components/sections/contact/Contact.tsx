"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { WhatsappLogo } from "@phosphor-icons/react";
import { copy, fmt, site } from "@/content";
import { painOrder } from "@/content/system";
import { usePain } from "@/lib/stores";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";
import { RevealHeading } from "@/components/ui/RevealHeading";

type Errors = Partial<Record<"name" | "phone" | "consent" | "network", string>>;
type Status = "idle" | "sending" | "done-mailto" | "done-endpoint";

/**
 * Final CTA. The pain picked in "Sistema vivo" (shared store) prefills the WhatsApp message; the
 * form is a static-site form: JSON POST to site.formEndpoint when configured, otherwise mailto:.
 * Includes the Ley 1581 de 2012 data-processing consent.
 */
export function Contact() {
  const c = copy.contact;
  const [pain, setPain] = usePain();
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const uid = useId();
  const ids = {
    name: `${uid}-name`,
    company: `${uid}-company`,
    phone: `${uid}-phone`,
    message: `${uid}-message`,
    consent: `${uid}-consent`,
  };

  const painText = copy.system.pains[pain];
  const message = pain === "all" ? c.messageAll : fmt(c.messagePain, { pain: painText.short });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("nombre") ?? "").trim();
    const company = String(data.get("empresa") ?? "").trim();
    const phone = String(data.get("whatsapp") ?? "").trim();
    const note = String(data.get("mensaje") ?? "").trim();
    const consent = data.get("autorizacion") === "si";
    const digits = phone.replace(/\D/g, "");

    const next: Errors = {};
    if (!name) next.name = c.errors.name;
    if (digits.length < 7 || digits.length > 15 || /[^\d\s+()-]/.test(phone)) next.phone = c.errors.phone;
    if (!consent) next.consent = c.errors.consent;
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const first = (["name", "phone", "consent"] as const).find((k) => next[k]);
      if (first) document.getElementById(ids[first])?.focus();
      return;
    }

    const payload = { nombre: name, empresa: company, whatsapp: phone, mensaje: note, dolor: painText.label, autorizacion: true };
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
        form.reset();
      } catch {
        setStatus("idle");
        setErrors({ network: c.errors.network });
      }
      return;
    }

    const body = [
      `${c.fields.name}: ${name}`,
      `${c.fields.company}: ${company || "-"}`,
      `${c.fields.phone}: ${phone}`,
      `${copy.system.legend} ${painText.label}`,
      note ? `${c.fields.message} ${note}` : "",
      "",
      c.consent.replace(/ y la$/, "."),
    ]
      .filter(Boolean)
      .join("\n");
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(c.mailSubject)}&body=${encodeURIComponent(body)}`;
    setStatus("done-mailto");
  }

  const field =
    "mt-2 w-full rounded-[var(--radius-control)] border border-field bg-bg px-3.5 py-3 text-step-0 text-fg transition-[border-color,box-shadow] duration-150 placeholder:text-subtle hover:border-n-10 focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 aria-[invalid=true]:border-danger-line";

  return (
    <section id="contacto" aria-labelledby="contacto-title" className="section border-t border-line">
      <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <RevealHeading id="contacto-title" className="display-wide text-step-5 font-[700] tracking-[-0.03em]">
            {c.title}
          </RevealHeading>
          <p className="mt-5 max-w-[32rem] text-step-1 text-muted">
            {fmt(c.intro, { responseTime: site.responseTime })}
          </p>

          <fieldset className="mt-10">
            <legend className="text-step--1 font-semibold text-fg">{c.painLegend}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {painOrder.map((id) => (
                <label
                  key={id}
                  className={cn(
                    "cursor-pointer rounded-[var(--radius-control)] border px-3 py-2 text-step--2 font-medium transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97]",
                    "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                    pain === id ? "border-accent bg-raised text-fg" : "border-line-strong text-muted hover:text-fg",
                  )}
                >
                  <input
                    type="radio"
                    name="dolor-contacto"
                    value={id}
                    checked={pain === id}
                    onChange={() => setPain(id)}
                    className="sr-only"
                  />
                  {copy.system.pains[id].label}
                </label>
              ))}
            </div>
          </fieldset>

          <figure className="mt-7 max-w-[34rem]">
            <figcaption className="text-step--2 text-muted">{c.messageLabel}</figcaption>
            <blockquote
              aria-live="polite"
              className="mt-2 rounded-[10px] rounded-tr-[2px] border border-line-strong bg-raised px-4 py-3.5 text-step-0 text-text"
            >
              {message}
            </blockquote>
          </figure>

          <a
            href={whatsappUrl(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary mt-7"
          >
            <WhatsappLogo aria-hidden size={20} />
            {c.whatsappCta}
            <span className="sr-only">{copy.a11y.newTab}</span>
          </a>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <form
            ref={formRef}
            noValidate
            onSubmit={onSubmit}
            aria-labelledby={`${uid}-form-title`}
            className="rounded-[var(--radius-panel)] border border-line-strong bg-surface p-6 md:p-8"
          >
            <h3 id={`${uid}-form-title`} className="text-step-2 font-semibold">
              {c.formTitle}
            </h3>

            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor={ids.name} className="text-step--1 font-medium text-fg">
                  {c.fields.name}
                </label>
                <input
                  id={ids.name}
                  name="nombre"
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? `${ids.name}-err` : undefined}
                  className={field}
                />
                {errors.name && (
                  <p id={`${ids.name}-err`} className="mt-2 text-step--2 text-danger-text">
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={ids.company} className="text-step--1 font-medium text-fg">
                  {c.fields.company}
                </label>
                <input id={ids.company} name="empresa" autoComplete="organization" className={field} />
              </div>
              <div>
                <label htmlFor={ids.phone} className="text-step--1 font-medium text-fg">
                  {c.fields.phone}
                </label>
                <input
                  id={ids.phone}
                  name="whatsapp"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={`${ids.phone}-hint${errors.phone ? ` ${ids.phone}-err` : ""}`}
                  className={field}
                />
                <p id={`${ids.phone}-hint`} className="mt-2 text-step--2 text-muted">
                  {c.fields.phoneHint}
                </p>
                {errors.phone && (
                  <p id={`${ids.phone}-err`} className="mt-1 text-step--2 text-danger-text">
                    {errors.phone}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={ids.message} className="text-step--1 font-medium text-fg">
                  {c.fields.message}
                </label>
                <textarea
                  id={ids.message}
                  name="mensaje"
                  rows={3}
                  aria-describedby={`${ids.message}-hint`}
                  className={cn(field, "resize-y")}
                />
                <p id={`${ids.message}-hint`} className="mt-2 text-step--2 text-muted">
                  {c.fields.messageHint}
                </p>
              </div>
              <div>
                <div className="flex gap-3">
                  <input
                    id={ids.consent}
                    name="autorizacion"
                    value="si"
                    type="checkbox"
                    required
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={errors.consent ? `${ids.consent}-err` : undefined}
                    className="mt-1 size-5 shrink-0 accent-[var(--color-action)]"
                  />
                  <label htmlFor={ids.consent} className="text-step--2 leading-relaxed text-muted">
                    {c.consent}{" "}
                    <Link href="/politica-de-datos/" className="text-fg underline">
                      {c.consentLink}
                    </Link>
                    .
                  </label>
                </div>
                {errors.consent && (
                  <p id={`${ids.consent}-err`} className="mt-2 text-step--2 text-danger-text">
                    {errors.consent}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={status === "sending"}
              className="btn btn-secondary mt-7 w-full"
            >
              {status === "sending" ? c.sending : c.submit}
            </button>

            <div role="status" className="mt-4 min-h-[1.5rem] text-step--1">
              {status === "done-mailto" && <p className="text-accent-text">{c.successMailto}</p>}
              {status === "done-endpoint" && (
                <p className="text-accent-text">{fmt(c.successEndpoint, { responseTime: site.responseTime })}</p>
              )}
              {errors.network && <p className="text-danger-text">{errors.network}</p>}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
