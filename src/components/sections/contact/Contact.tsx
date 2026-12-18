import { copy, fmt, site } from "@/content";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { PayoffCard } from "@/components/journey/PayoffCard";
import { ScenarioText } from "@/components/journey/ScenarioText";

/**
 * Final CTA: the same short booking flow as the "Agendar cita" sheet, inline. The pain picked in
 * "Sistema vivo" and the modules added from the module panels carry over (shared stores).
 */
export function Contact() {
  const c = copy.contact;
  return (
    <section id="contacto" aria-labelledby="contacto-title" className="section border-t border-line">
      <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <RevealHeading id="contacto-title" className="display-wide text-step-5 font-[700] tracking-[-0.03em]">
            {c.title}
          </RevealHeading>
          <p className="mt-5 max-w-[32rem] text-step-1 text-muted">
            <ScenarioText template="contactIntro" fallback={c.intro} />
          </p>
          <p className="mt-4 text-step--1 text-subtle">
            {fmt(copy.commitments.items[3].title, { whatsappReply: site.whatsappReply })}
          </p>
          <p className="mt-2 text-step--1 text-subtle">
            {c.email}{" "}
            <a href={`mailto:${site.contact.email}`} className="link-quiet font-medium text-fg">
              {site.contact.email}
            </a>
          </p>
          <div className="mt-8">
            <PayoffCard />
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[var(--radius-panel)] border border-line-strong bg-surface p-5 xs:p-6 md:p-8">
            <BookingFlow inline />
          </div>
        </div>
      </div>
    </section>
  );
}
