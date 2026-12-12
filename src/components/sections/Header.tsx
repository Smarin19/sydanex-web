"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { copy } from "@/content";
import { sectionCode } from "@/content/sections";
import { Logo } from "@/components/brand/Logo";
import { withBase } from "@/lib/base-path";
import { whatsappUrl } from "@/lib/whatsapp";

type Props = {
  /** On the home page links are in-page anchors; elsewhere they point back to "/#section". */
  home?: boolean;
};

/**
 * Full-width 56px bar on the grid with a bottom hairline (03 §4 #11): mono index links, one CTA.
 * Hides while scrolling down, returns on scroll up or when focus enters it. Chrome sits at ~60%
 * contrast so the headline, the object and the CTA lead (Linear: "dim the chrome"). It takes the
 * theme of the chapter underneath it, so it never sits as a dark slab over the light chapter.
 */
export function Header({ home = true }: Props) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const href = (hash: string) => (home ? hash : withBase(`/${hash}`));

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = bar.current;
        if (el) {
          // Pointer-events:none layers (the canvas) are skipped by elementFromPoint.
          const under = document.elementFromPoint(window.innerWidth / 2, el.offsetHeight + 1);
          const theme = under?.closest<HTMLElement>("[data-theme]")?.dataset.theme ?? "dark";
          if (el.dataset.theme !== theme) el.dataset.theme = theme;
        }
        const y = window.scrollY;
        const dy = y - last;
        if (Math.abs(dy) > 4) {
          setHidden(dy > 0 && y > 160);
          last = y;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Mobile menu: Escape closes and returns focus; first link gets focus on open.
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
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
      <a href="#contenido" className="sr-only-focusable btn btn-primary fixed left-3 top-3 z-[var(--z-skip)]">
        {copy.a11y.skipToContent}
      </a>
      <header
        ref={bar}
        data-hidden={hidden && !open}
        className="site-header fixed inset-x-0 top-0 z-[var(--z-header)] border-b border-line bg-[color-mix(in_oklab,var(--bg)_80%,transparent)] text-text backdrop-blur-[12px]"
      >
        <div className="page flex h-[var(--header-h)] items-center justify-between gap-6">
          {home ? (
            <a href="#inicio" aria-label={copy.a11y.home} className="-m-1 p-1">
              <Logo />
            </a>
          ) : (
            <Link href="/" prefetch={false} aria-label={copy.a11y.home} className="-m-1 p-1">
              <Logo />
            </Link>
          )}

          <nav aria-label={copy.a11y.mainNav} className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {copy.nav.items.map((item) => (
                <li key={item.href}>
                  <a href={href(item.href)} className="link-quiet group inline-flex items-baseline gap-2 text-[14px] font-medium">
                    <span aria-hidden className="t-mono text-[11px] text-subtle">
                      {sectionCode(item.section)}
                    </span>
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
              aria-label={`${copy.nav.whatsappLabel} ${copy.a11y.newTab}`}
              className="link-quiet hidden h-11 items-center px-3 t-micro sm:inline-flex"
            >
              {copy.nav.whatsapp}
            </a>
            <a href={href("#contacto")} className="btn btn-primary btn-sm hidden sm:inline-flex">
              {copy.cta}
            </a>
            <button
              ref={toggle}
              type="button"
              className="grid h-11 w-11 place-items-center text-fg transition-transform duration-[120ms] active:scale-[0.98] lg:hidden"
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? copy.a11y.closeMenu : copy.a11y.openMenu}
              onClick={() => setOpen((v) => !v)}
            >
              <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="square">
                {open ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M2 6h16M2 14h16" />}
              </svg>
            </button>
          </div>
        </div>

        <div id="menu-movil" ref={panel} hidden={!open} className="border-t border-line bg-bg lg:hidden">
          <nav aria-label={copy.a11y.mainNav} className="page py-6">
            <ul className="flex flex-col">
              {copy.nav.items.map((item) => (
                <li key={item.href} className="border-b border-line">
                  <a
                    href={href(item.href)}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 py-4 font-display text-[24px] font-semibold text-fg"
                  >
                    <span aria-hidden className="t-mono text-[11px] font-normal text-subtle">
                      {sectionCode(item.section)}
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href={href("#contacto")} onClick={() => setOpen(false)} className="btn btn-primary mt-8 w-full">
              {copy.cta}
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
