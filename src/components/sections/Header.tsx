"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { List, WhatsappLogo, X } from "@phosphor-icons/react";
import { copy, fmt } from "@/content";
import { useActivity, useChapter, useDemoModules, useJourney } from "@/lib/stores";
import { ChapterStrip } from "@/components/journey/ChapterNav";
import { Logo } from "@/components/brand/Logo";
import { BookingButton } from "@/components/booking/BookingButton";
import { withBase } from "@/lib/base-path";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

type Props = {
  /** On the home page links are in-page anchors; elsewhere they point back to "/#section". */
  home?: boolean;
};

export function Header({ home = true }: Props) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const href = (hash: string) => (home ? hash : withBase(`/${hash}`));

  // Solid background once the page leaves the top (no scroll listeners).
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mobile menu: Escape closes and returns focus; first link gets focus on open.
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
        return;
      }
      // Focus trap: Tab cycles between the close button and the menu's links/CTA.
      if (e.key !== "Tab" || !toggle.current || !panel.current) return;
      const items = [toggle.current, ...panel.current.querySelectorAll<HTMLElement>("a[href], button")];
      const first = items[0];
      const last = items[items.length - 1];
      const inside = items.includes(document.activeElement as HTMLElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-2" />
      <a
        href="#contenido"
        className="sr-only-focusable btn btn-primary fixed left-3 top-3 z-[var(--z-skip)]"
      >
        {copy.a11y.skipToContent}
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[var(--z-header)] border-b transition-[background-color,border-color] duration-[var(--dur-panel)] ease-out",
          solid || open ? "border-line bg-bg" : "border-transparent bg-transparent",
        )}
      >
        <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-6">
          <div className="flex min-w-0 items-center gap-3">
            {home ? (
              <a href="#inicio" data-logo-anchor aria-label={copy.a11y.home} className="relative -m-1 rounded-[var(--radius-control)] p-1">
                <Logo />
                <StatusDot />
              </a>
            ) : (
              <Link href="/" aria-label={copy.a11y.home} className="-m-1 rounded-[var(--radius-control)] p-1">
                <Logo />
              </Link>
            )}
            {home && <StatusPill />}
          </div>

          <nav aria-label={copy.a11y.mainNav} className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {copy.nav.items.map((item) => (
                <li key={item.href}>
                  <a href={href(item.href)} className="link-quiet text-step--1 font-medium">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${copy.nav.whatsapp} ${copy.a11y.newTab}`}
              className="hidden h-11 w-11 place-items-center rounded-[var(--radius-control)] text-muted transition-colors duration-[var(--dur-micro)] hover:bg-raised hover:text-fg xs:grid"
            >
              <WhatsappLogo size={22} weight="regular" aria-hidden />
            </a>
            {/* Phones: no header CTA (research 05); the hero CTA and then the sticky bar carry it. */}
            <BookingButton icon={false} className="hidden min-h-11 px-4 text-step--1 md:inline-flex" />
            <button
              ref={toggle}
              type="button"
              className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] text-fg transition-transform duration-[var(--dur-press)] active:scale-[0.96] lg:hidden"
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? copy.a11y.closeMenu : copy.a11y.openMenu}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={24} aria-hidden /> : <List size={24} aria-hidden />}
            </button>
          </div>
        </div>

        {home && <ChapterStrip visible={solid && !open} />}

        <div
          id="menu-movil"
          ref={panel}
          hidden={!open}
          className="border-t border-line bg-bg lg:hidden"
        >
          <nav aria-label={copy.a11y.mainNav} className="container-page py-6">
            <ul className="flex flex-col">
              {copy.nav.items.map((item) => (
                <li key={item.href}>
                  <a
                    href={href(item.href)}
                    onClick={() => setOpen(false)}
                    className="block py-3 font-display text-step-2 font-semibold text-fg"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <BookingButton onClick={() => setOpen(false)} className="mt-6 w-full" />
          </nav>
        </div>
      </header>
    </>
  );
}

/** Resting status, or what is flowing through the page's system right now. */
function useStatus() {
  const activity = useActivity();
  const [mods] = useDemoModules();
  const chapter = useChapter();
  const { booked } = useJourney();
  const last = copy.journey.chapters.length - 1;
  const count = mods.length === 1 ? copy.status.oneModule : fmt(copy.status.modules, { n: mods.length });
  const resting = booked
    ? copy.status.booked
    : chapter >= last
      ? copy.journey.arrived
      : chapter >= 1
        ? fmt(copy.journey.following, { n: chapter + 1 })
        : mods.length > 0
          ? `${copy.status.ready} · ${count}`
          : copy.status.ready;
  const text = activity ?? resting;
  return { text, busy: activity !== null, built: mods.length > 0 || Boolean(booked) };
}

/** Concept B's live pill next to the logo: subtle, polite live region, never steals focus. */
function StatusPill() {
  const { text, busy, built } = useStatus();
  return (
    <span
      role="status"
      data-status-pill
      aria-label={copy.status.label}
      className="sr-only md:not-sr-only md:inline-flex md:items-center md:gap-2 md:whitespace-nowrap md:rounded-full md:border md:border-line md:px-2.5 md:py-1 md:text-[0.75rem] md:font-medium md:text-muted lg:hidden xl:inline-flex"
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 shrink-0 rounded-full transition-colors duration-[var(--dur-micro)]",
          busy ? "bg-accent motion-safe:animate-pulse" : built ? "bg-touch" : "bg-n-9",
        )}
      />
      {/* Each new status slides in from below (same tokens as every UI swap). */}
      <span key={text} className="pill-text tabular">
        {text}
      </span>
    </span>
  );
}

/** Phones: the pill folds into a dot on the mark (the text stays in the live region above). */
function StatusDot() {
  const { busy, built } = useStatus();
  if (!busy && !built) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "absolute right-[calc(100%-2.25rem)] top-0.5 size-2 rounded-full ring-2 ring-bg md:hidden",
        busy ? "bg-accent motion-safe:animate-pulse" : "bg-touch",
      )}
    />
  );
}
