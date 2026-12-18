"use client";

import { useEffect, useId, useState, type MouseEvent } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { copy, fmt } from "@/content";
import { haptic, useChapter } from "@/lib/stores";
import { cn } from "@/lib/cn";

const chapters = copy.journey.chapters;
const num = (i: number) => String(i + 1).padStart(2, "0");

type LenisLike = { scrollTo: (el: HTMLElement, o: { offset?: number; onComplete?: () => void }) => void };

/** Smooth jump to a chapter (Lenis when active), then move focus to its heading. */
export function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const focus = () => {
    const target = el.querySelector<HTMLElement>("h1, h2") ?? el;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };
  const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
  const offset = id === "inicio" ? 0 : -72;
  if (lenis) return lenis.scrollTo(el, { offset, onComplete: focus });
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: reduce ? "auto" : "smooth" });
  setTimeout(focus, reduce ? 0 : 700);
}

function onJump(e: MouseEvent<HTMLAnchorElement>, id: string, after?: () => void) {
  e.preventDefault();
  haptic();
  after?.();
  jumpTo(id);
}

/**
 * Desktop: a quiet fixed index of ticks on the right edge. The current chapter's name flashes in for
 * a moment when it changes; hovering or focusing the index shows every name.
 */
export function ChapterIndex() {
  const current = useChapter();
  return (
    <nav
      aria-label={copy.journey.navLabel}
      className="chapter-index fixed right-3 top-1/2 z-[var(--z-sticky)] hidden -translate-y-1/2 xl:block"
    >
      <ol className="flex flex-col items-end">
        {chapters.map((c, i) => {
          const on = i === current;
          return (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                aria-current={on ? "step" : undefined}
                onClick={(e) => onJump(e, c.id)}
                className="group flex min-h-7 items-center gap-2.5 rounded-[var(--radius-control)] py-1 pl-2 text-right"
              >
                <span
                  key={on ? `on-${current}` : c.id}
                  className={cn(
                    "chapter-label flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-bg px-2.5 py-0.5 text-[0.75rem] font-medium",
                    on ? "chapter-flash text-fg" : "text-muted",
                  )}
                >
                  <span className={cn("tabular font-mono text-[0.6875rem]", on ? "text-accent-text" : "text-subtle")}>
                    {num(i)}
                  </span>
                  {c.label}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "h-px w-6 origin-right transition-[transform,background-color] duration-[var(--dur-panel)] ease-out",
                    on ? "scale-x-100 bg-accent" : i < current ? "scale-x-50 bg-n-9" : "scale-x-50 bg-n-7 group-hover:bg-n-9",
                  )}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Phones and tablets: a thin strip under the header with the current chapter name and a hairline
 * progress bar. Tapping it lists the chapters. Hidden at the very top (the hero speaks first).
 */
export function ChapterStrip({ visible }: { visible: boolean }) {
  const current = useChapter();
  const [open, setOpen] = useState(false);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const shown = visible || open;
  return (
    <div className="journey-strip relative border-t border-line/70 lg:hidden" data-hidden={shown ? undefined : ""} aria-hidden={!shown}>
      <nav aria-label={copy.journey.navLabel} className="container-page">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          tabIndex={shown ? 0 : -1}
          onClick={() => setOpen((v) => !v)}
          // 32px strip, 44px hit area: the ::after reaches 6px into the header row and the page.
          className="relative flex h-8 w-full items-center gap-2 text-left text-[0.75rem] font-medium text-muted after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']"
        >
          <span className="tabular font-mono text-accent-text">{num(current)}</span>
          <span className="text-fg">{chapters[current].label}</span>
          <span className="sr-only">, {fmt(copy.journey.chapter, { n: current + 1, total: chapters.length })}</span>
          <CaretDown
            aria-hidden
            size={12}
            weight="bold"
            className={cn("ml-auto text-subtle transition-transform duration-[var(--dur-micro)]", open && "rotate-180")}
          />
        </button>
        <ol id={`${id}-list`} hidden={!open} className="grid grid-cols-2 gap-x-4 pb-3 pt-1">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                aria-current={i === current ? "step" : undefined}
                onClick={(e) => onJump(e, c.id, () => setOpen(false))}
                className={cn(
                  "flex min-h-11 items-center gap-2 text-step--1 transition-transform duration-[var(--dur-press)] active:scale-[0.97]",
                  i === current ? "text-fg" : "text-muted",
                )}
              >
                <span className="tabular font-mono text-[0.6875rem] text-subtle">{num(i)}</span>
                {c.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-line/60" />
      <span id="journey-progress" aria-hidden className="journey-progress absolute inset-x-0 bottom-0 h-px bg-accent/80" />
    </div>
  );
}
