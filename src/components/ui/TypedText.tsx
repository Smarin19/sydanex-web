"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { PULSE_LINE, prefersReducedMotion } from "@/lib/motion";
import { motionPausedStore } from "@/lib/stores";

/**
 * Text that writes itself word by word, with a caret (research 07, atomchat). Every word is laid out
 * from the first frame and only fades in, so the final size is reserved and nothing reflows. Screen
 * readers always get the full text (the typed copy is aria-hidden). `play` starts it; `complete`
 * (tap, scroll away, "Pausar movimiento", reduced motion) shows everything at once.
 */
export function TypedText({
  text,
  play,
  complete = false,
  onDone,
  className,
}: {
  text: string;
  play: boolean;
  complete?: boolean;
  onDone?: () => void;
  className?: string;
}) {
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const [n, setN] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  const shown = complete ? words.length : n;
  const typing = play && !complete && n < words.length;

  useEffect(() => {
    if (!typing) return;
    // A person's cadence: longer words take longer, and the hand rests after commas and full stops.
    const prev = words[n - 1] ?? "";
    const pause = /[.!?…]$/.test(prev) ? 260 : /[,;:]$/.test(prev) ? 130 : 0;
    const t = setTimeout(() => setN((v) => v + 1), n === 0 ? 0 : 45 + prev.length * 22 + pause + ((n * 37) % 5) * 10);
    return () => clearTimeout(t);
  }, [typing, n, words]);

  const finished = shown >= words.length;
  useEffect(() => {
    if (finished && (play || complete)) done.current?.();
  }, [finished, play, complete]);

  return (
    <span className={cn("typed", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="typed-words" data-typing={typing || undefined}>
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="typed-w" data-on={i < shown || undefined} data-last={typing && i === shown - 1 ? "" : undefined}>
              {w}
            </span>
            {i < words.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </span>
    </span>
  );
}

/**
 * A display line that writes itself once, when it reaches the reading line (the thread's pulse line).
 * Parts type one after another (each can carry its own colour). Already on screen at mount, reduced
 * motion or "Pausar movimiento": shown complete. Scrolling it away mid-way completes it.
 */
export function TypeOnView({ parts, className }: { parts: readonly { text: string; className?: string }[]; className?: string }) {
  const el = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"static" | "armed" | "play" | "done">("static");
  const [part, setPart] = useState(0);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });

  useEffect(() => {
    const node = el.current;
    if (!node || prefersReducedMotion() || motionPausedStore.get()) return;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        const s = stateRef.current;
        if (first) {
          first = false;
          if (!e.isIntersecting) setState("armed");
          return;
        }
        if (s === "armed" && e.isIntersecting) setState("play");
        else if (!e.isIntersecting && s === "play") setState("done");
      },
      // Fires when the line crosses the pulse line (bottom 42% of the viewport excluded).
      { rootMargin: `0px 0px -${Math.round((1 - PULSE_LINE) * 100)}% 0px` },
    );
    io.observe(node);
    const unsub = motionPausedStore.subscribe(() => motionPausedStore.get() && setState((s) => (s === "static" ? s : "done")));
    return () => {
      io.disconnect();
      unsub();
    };
  }, []);

  const complete = state === "static" || state === "done";
  return (
    <p ref={el} className={className} onClick={state === "play" ? () => setState("done") : undefined}>
      {parts.map((p, i) => (
        <Fragment key={i}>
          <span className={p.className}>
            <TypedText
              text={p.text}
              play={state === "play" && part === i}
              complete={complete || part > i}
              onDone={() => {
                if (stateRef.current !== "play") return;
                if (i < parts.length - 1) setPart(i + 1);
                else setState("done");
              }}
            />
          </span>
          {i < parts.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </p>
  );
}
