import Link from "next/link";
import { copy, site } from "@/content";
import { Logo } from "@/components/brand/Logo";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { withBase } from "@/lib/base-path";
import { whatsappUrl } from "@/lib/whatsapp";

export function Footer({ home = true }: { home?: boolean }) {
  const f = copy.footer;
  const year = new Date().getFullYear();
  const href = (hash: string) => (home ? hash : withBase(`/${hash}`));
  return (
    <footer className="border-t border-line bg-bg pb-24 md:pb-0">
      <div className="container-page grid gap-8 py-10 md:grid-cols-12 md:gap-12 md:py-20">
        <div className="md:col-span-5">
          <Logo variant="full" />
          <p className="mt-6 text-step-0 text-muted">{f.tagline}</p>
          <p className="mt-1 text-step--1 text-subtle">{f.location}</p>
        </div>
        <nav aria-label={f.sectionsTitle} className="md:col-span-3">
          <h2 className="font-sans text-step--1 font-semibold text-fg">{f.sectionsTitle}</h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 md:mt-4 md:block md:space-y-2.5">
            {copy.nav.items.map((item) => (
              <li key={item.href}>
                <a href={href(item.href)} className="link-quiet inline-flex min-h-11 items-center text-step--1 md:inline md:min-h-0">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <h2 className="font-sans text-step--1 font-semibold text-fg">{f.contactTitle}</h2>
          <ul className="mt-4 space-y-2.5 text-step--1">
            <li>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="link-quiet">
                WhatsApp
                <span className="sr-only"> {copy.a11y.newTab}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.contact.email}`} className="link-quiet">
                {site.contact.email}
              </a>
            </li>
            <li>
              <Link href="/politica-de-datos/" className="link-quiet">
                {f.privacy}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="container-page flex flex-col-reverse items-start justify-between gap-4 border-t border-line py-6 sm:flex-row sm:items-center">
        <p className="text-step--2 text-subtle">
          © {year} {site.name}. {f.rights}
        </p>
        <MotionToggle pauseLabel={copy.a11y.pauseMotion} playLabel={copy.a11y.playMotion} />
      </div>
    </footer>
  );
}
