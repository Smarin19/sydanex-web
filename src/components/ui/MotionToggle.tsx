"use client";

import { useEffect } from "react";
import { useMotionPaused } from "@/lib/stores";
import { cn } from "@/lib/cn";

type Props = { pauseLabel: string; playLabel: string; className?: string };

/** 1px drawing glyphs: two bars (pause) or an open triangle (play). */
function Glyph({ paused }: { paused: boolean }) {
  return (
    <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1">
      {paused ? <path d="M3.5 2.5v7l6-3.5z" strokeLinejoin="round" /> : <path d="M4 2.5v7M8 2.5v7" />}
    </svg>
  );
}

/**
 * WCAG 2.2.2: stops everything that moves on its own (the Núcleo's idle drift and light sweep, the
 * preloader lines). Scroll-scrubbed motion stays, because the visitor drives it.
 */
export function MotionToggle({ pauseLabel, playLabel, className }: Props) {
  const [paused, setPaused] = useMotionPaused();

  useEffect(() => {
    const html = document.documentElement;
    if (paused) html.setAttribute("data-motion-paused", "");
    else html.removeAttribute("data-motion-paused");
  }, [paused]);

  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={() => setPaused(!paused)}
      className={cn(
        "inline-flex min-h-9 items-center gap-2.5 rounded-[var(--radius-control)] border border-line-2 px-3 t-micro text-muted transition-[color,border-color,transform] duration-[180ms] active:scale-[0.98] [@media(hover:hover)]:hover:border-[var(--line-3)] [@media(hover:hover)]:hover:text-fg",
        className,
      )}
    >
      <Glyph paused={paused} />
      <span>{paused ? playLabel : pauseLabel}</span>
    </button>
  );
}
