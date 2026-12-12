"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { List, WhatsappLogo, X } from "@phosphor-icons/react";
import { copy } from "@/content";
import { Logo } from "@/components/brand/Logo";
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
          "fixed inset-x-0 top-0 z-[var(--z-header)] border-b transition-[background-color,border-color] duration-300",
          solid || open ? "border-line bg-bg" : "border-transparent bg-transparent",
        )}
      >
        <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-6">
          {home ? (
            <a href="#inicio" aria-label={copy.a11y.home} className="-m-1 rounded-[var(--radius-control)] p-1">
              <Logo />
            </a>
          ) : (
            <Link href="/" aria-label={copy.a11y.home} className="-m-1 rounded-[var(--radius-control)] p-1">
              <Logo />
            </Link>
          )}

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
              className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] text-muted transition-colors duration-200 hover:bg-raised hover:text-fg"
            >
              <WhatsappLogo size={22} weight="regular" aria-hidden />
            </a>
            <a href={href("#contacto")} className="btn btn-primary hidden min-h-10 sm:inline-flex">
              {copy.nav.cta}
            </a>
            <button
              ref={toggle}
              type="button"
              className="grid h-11 w-11 place-items-center rounded-[var(--radius-control)] text-fg transition-transform duration-150 active:scale-[0.96] lg:hidden"
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? copy.a11y.closeMenu : copy.a11y.openMenu}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={24} aria-hidden /> : <List size={24} aria-hidden />}
            </button>
          </div>
        </div>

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
            <a
              href={href("#contacto")}
              onClick={() => setOpen(false)}
              className="btn btn-primary mt-6 w-full"
            >
              {copy.nav.cta}
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
