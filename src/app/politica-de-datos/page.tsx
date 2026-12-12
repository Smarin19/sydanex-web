import type { Metadata } from "next";
import Link from "next/link";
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

export default function PrivacyPage() {
  const vars = { email: site.contact.email, date: updated };
  return (
    <>
      <Header home={false} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <article className="page pb-24 pt-[calc(var(--header-h)+56px)] md:pb-32">
          <div className="max-w-[68ch]">
            <Link href="/" prefetch={false} className="link-quiet inline-flex min-h-11 items-center gap-3 t-small">
              <svg aria-hidden width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M13 5H1m4-4L1 5l4 4" />
              </svg>
              {p.back}
            </Link>
            <h1 className="t-h2 mt-8">{p.title}</h1>
            <p className="mt-4 t-micro text-subtle">{fmt(p.updated, vars)}</p>
            <div className="mt-12 border-t border-line">
              {p.sections.map((section, i) => (
                <section key={section.title} className="grid gap-x-6 border-b border-line py-8 sm:grid-cols-[56px_1fr]">
                  <span aria-hidden className="t-mono text-[12px] text-subtle">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="t-h3">{section.title}</h2>
                    <p className="mt-3 text-muted">{fmt(section.body, vars)}</p>
                  </div>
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
