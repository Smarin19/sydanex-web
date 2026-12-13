"use client";

import { useEffect } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { useMotionPaused } from "@/lib/stores";
import { cn } from "@/lib/cn";

type Props = { pauseLabel: string; playLabel: string; className?: string };

/** WCAG 2.2.2: a way to stop content that moves on its own. Pauses every looping animation on the page. */
export function MotionToggle({ pauseLabel, playLabel, className }: Props) {
  const [paused, setPaused] = useMotionPaused();

  useEffect(() => {
    const html = document.documentElement;
    if (paused) html.setAttribute("data-motion-paused", "");
    else html.removeAttribute("data-motion-paused");
  }, [paused]);

  const label = paused ? playLabel : pauseLabel;
  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={() => setPaused(!paused)}
      className={cn(
        "group inline-flex h-11 items-center md:h-9 gap-2 rounded-[var(--radius-control)] border border-line-strong bg-bg/70 px-3 text-step--2 text-muted transition-[color,border-color,transform] duration-[var(--dur-micro)] active:scale-[0.97] hover:border-n-9 hover:text-fg",
        className,
      )}
    >
      {paused ? <Play aria-hidden size={14} weight="fill" /> : <Pause aria-hidden size={14} weight="fill" />}
      <span>{label}</span>
    </button>
  );
}
