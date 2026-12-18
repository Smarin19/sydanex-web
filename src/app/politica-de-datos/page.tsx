import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { copy, fmt, site } from "@/content";

const p = copy.privacy;

export const metadata: Metadata = {
  title: p.title,
  description: `${p.title} de ${site.name}, según la Ley 1581 de 2012.`,
  alternates: { canonical: "./" },
  openGraph: { url: "./", title: p.title },
};

const updated = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${site.privacyUpdated}T12:00:00Z`));

/** A section body with the support inbox rendered as a mailto link wherever {email} appears. */
function Body({ text }: { text: string }) {
  const parts = text.split("{email}");
  return parts.map((part, i) => (
    <span key={i}>
      {fmt(part, { date: updated })}
      {i < parts.length - 1 && (
        <a href={`mailto:${site.contact.email}`} className="link-quiet font-medium text-fg">
          {site.contact.email}
        </a>
      )}
    </span>
  ));
}

export default function PrivacyPage() {
  const vars = { email: site.contact.email, date: updated };
  return (
    <>
      <Header home={false} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <article className="container-page pb-24 pt-[calc(var(--header-h)+3.5rem)] md:pb-32">
          <div className="max-w-[68ch]">
            <Link href="/" className="link-quiet inline-flex items-center gap-2 text-step--1">
              <ArrowLeft aria-hidden size={16} />
              {p.back}
            </Link>
            <h1 className="mt-8 text-step-3 text-fg">{p.title}</h1>
            <p className="mt-3 text-step--1 text-subtle">{fmt(p.updated, vars)}</p>
            <div className="mt-12 space-y-10">
              {p.sections.map((section) => (
                <section key={section.title}>
                  <h2 className="text-step-1 text-fg">{section.title}</h2>
                  <p className="mt-3 text-step-0 leading-relaxed text-muted">
                    <Body text={section.body} />
                  </p>
                </section>
              ))}
            </div>
          </div>
        </article>
      </main>
      <Footer home={false} />
    </>
  );
}
