import Link from "next/link";
import { copy, site } from "@/content";
import { sectionCode } from "@/content/sections";
import { Logo } from "@/components/brand/Logo";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { withBase } from "@/lib/base-path";
import { whatsappUrl } from "@/lib/whatsapp";

/** Title block of the drawing: mono details on hairlines, the wordmark clipped by the page edge. */
export function Footer({ home = true }: { home?: boolean }) {
  const f = copy.footer;
  const year = new Date().getFullYear();
  const href = (hash: string) => (home ? hash : withBase(`/${hash}`));
  return (
    <footer className="relative z-[var(--z-content)] overflow-hidden border-t border-line bg-bg">
      <div className="page grid-page gap-y-12 pt-16 md:pt-20">
        <div className="col-span-4 sm:col-span-8 lg:col-span-5">
          <Logo variant="full" />
          <p className="mt-6 text-muted">{f.tagline}</p>
          <p className="mt-1 t-small text-subtle">{f.location}</p>
        </div>
        <nav aria-label={f.sectionsTitle} className="col-span-2 sm:col-span-4 lg:col-span-3 lg:col-start-7">
          <h2 className="t-micro font-normal text-subtle">{f.sectionsTitle}</h2>
          <ul className="mt-4 border-t border-line">
            {copy.nav.items.map((item) => (
              <li key={item.href} className="border-b border-line">
                <a href={href(item.href)} className="link-quiet flex min-h-11 items-center gap-4 t-small">
                  <span aria-hidden className="t-mono text-[11px] text-subtle">
                    {sectionCode(item.section)}
                  </span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="col-span-2 sm:col-span-4 lg:col-span-3">
          <h2 className="t-micro font-normal text-subtle">{f.contactTitle}</h2>
          <ul className="mt-4 border-t border-line t-small">
            <li className="border-b border-line">
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="link-quiet flex min-h-11 items-center">
                {copy.nav.whatsapp}
                <span className="sr-only"> {copy.a11y.newTab}</span>
              </a>
            </li>
            <li className="border-b border-line">
              <a href={`mailto:${site.contact.email}`} className="link-quiet flex min-h-11 items-center break-all">
                {site.contact.email}
              </a>
            </li>
            <li className="border-b border-line">
              <Link href="/politica-de-datos/" prefetch={false} className="link-quiet flex min-h-11 items-center">
                {f.privacy}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="page mt-16 flex flex-col-reverse items-start justify-between gap-4 border-t border-line py-6 sm:flex-row sm:items-center">
        <p className="t-micro text-subtle">
          © {year} {site.name}. {f.rights}
        </p>
        <MotionToggle pauseLabel={copy.a11y.pauseMotion} playLabel={copy.a11y.playMotion} />
      </div>
      <p aria-hidden className="footer-mark select-none px-[var(--margin)] text-center">
        {f.wordmark}
      </p>
    </footer>
  );
}
