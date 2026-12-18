import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { Logo } from "@/components/brand/Logo";
import { copy, fmt, site } from "@/content";
import { withBase } from "@/lib/base-path";

const a = copy.agendar;
const h = copy.hero;
const description = fmt(a.meta.description, { whatsappReply: site.whatsappReply });
const reply = fmt(h.microcopy, { whatsappReply: site.whatsappReply });

// Child metadata replaces the layout's openGraph/twitter objects, so the image is repeated here.
// Robots (NEXT_PUBLIC_NOINDEX) is not set, so the site-wide value from the layout still applies.
export const metadata: Metadata = {
  title: { absolute: a.meta.title },
  description,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: site.name,
    title: a.meta.title,
    description,
    url: "./",
    images: [{ url: "og.png", width: 1200, height: 630, alt: copy.meta.ogAlt, type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: a.meta.title,
    description,
    images: [{ url: "og.png", alt: copy.meta.ogAlt }],
  },
};

const founders = copy.founders.people.map((p) => ({ ...p, photo: site.people[p.key].photo }));

/**
 * The one public booking link (Instagram bios, ads, WhatsApp): the promise, the short booking flow
 * already open, the reply time and the two founders. No sections, no nav, one way out ("Conocer
 * SYDANEX"). Phones: the flow's first step sits in the first screen at 390x844.
 */
export default function AgendarPage() {
  return (
    <>
      <header className="absolute inset-x-0 top-0 z-[var(--z-header)]">
        <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-4">
          <Link href="/" aria-label={copy.a11y.home} className="-m-1 rounded-[var(--radius-control)] p-1">
            <Logo />
          </Link>
          <Link
            href="/"
            className="link-quiet -mr-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-step--1 font-medium"
          >
            {a.back}
            <ArrowRight aria-hidden size={14} weight="bold" />
          </Link>
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className="relative z-[var(--z-content)] outline-none">
        <div className="agendar-layout container-page grid gap-6 pb-12 pt-[calc(var(--header-h)+0.5rem)] md:gap-10 md:pb-20 md:pt-[calc(var(--header-h)+3rem)] lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-5 lg:pt-6">
            <p className="flex flex-wrap items-center gap-x-2 text-step--2 font-medium text-muted">
              <span className="text-fg">{h.eyebrow}</span>
              <span aria-hidden className="text-n-9">
                ·
              </span>
              <span>{h.location}</span>
            </p>
            <h1 className="agendar-title display-wide mt-2.5 text-step-2 font-[680] leading-[1.08] tracking-[-0.02em] text-fg md:mt-4 md:text-step-3">
              <span className="block">{h.titleLines[0]}</span>
              <span className="block text-subtle">{h.titleLines[1]}</span>
            </h1>
            <ul aria-label={h.pointsLabel} className="mt-4 grid gap-1.5 md:mt-7 md:gap-2.5">
              {h.points.map((point, i) => (
                <li
                  key={point}
                  className={`items-center gap-2 text-step--1 text-muted ${i === 3 ? "hidden md:flex" : "flex"}`}
                >
                  <CheckCircle aria-hidden size={16} weight="fill" className="shrink-0 text-accent" />
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-10 hidden border-t border-line pt-6 lg:block">
              <Team />
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="rounded-[var(--radius-panel)] border border-line-strong bg-surface p-5 xs:p-6 md:p-8">
              <BookingFlow
                inline
                showTitle
                note={
                  <p className="mt-2 flex items-center gap-2 text-step--1 font-medium text-fg">
                    <WhatsappLogo aria-hidden size={18} weight="fill" className="shrink-0 text-accent" />
                    {reply}
                  </p>
                }
              />
            </div>
            <div className="mt-6 lg:hidden">
              <Team />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="container-page flex flex-col gap-1 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-step--2 text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. {copy.footer.location}
          </p>
          <Link href="/politica-de-datos/" className="link-quiet inline-flex min-h-11 items-center">
            {copy.footer.privacy}
          </Link>
        </div>
      </footer>
    </>
  );
}

/** Trust, small: the two founders' faces and names, and who they are to the visitor. */
function Team() {
  return (
    <div className="flex items-center gap-4">
      <ul className="flex shrink-0 -space-x-3" aria-hidden>
        {founders.map((p) => (
          <li key={p.key} className="size-12 overflow-hidden rounded-full border-2 border-bg bg-raised">
            <picture>
              <source srcSet={withBase(`${p.photo}.webp`)} type="image/webp" />
              <img
                src={withBase(`${p.photo}.jpg`)}
                alt=""
                width={48}
                height={60}
                loading="lazy"
                decoding="async"
                className="size-full object-cover object-top"
              />
            </picture>
          </li>
        ))}
      </ul>
      <div className="min-w-0">
        <p className="text-step--2 font-medium uppercase tracking-[0.08em] text-subtle">{a.teamLabel}</p>
        <p className="mt-0.5 text-step--1 font-semibold text-fg">
          {fmt(a.team, { a: founders[0].name, b: founders[1].name })}
        </p>
        <p className="mt-0.5 text-step--2 leading-snug text-muted">{copy.founders.title}</p>
      </div>
    </div>
  );
}
