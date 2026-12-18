"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/brand/LogoMark";
import { withBase } from "@/lib/base-path";
import { onHeroReady, signalIntroDone } from "@/lib/intro";
import { dur, ease } from "@/lib/motion";

/** On screen at least this long so it never flashes, and never longer than MAX_MS (research 05: <= 1 s). */
const MIN_MS = 520;
const MAX_MS = 780;
/** The headline starts this long after the S takes off, so the two read as one gesture. */
const HANDOFF_MS = 150;
const SESSION_KEY = "sx-intro";

/**
 * The S draws itself while the page gets ready (fonts + the hero's first frame), then travels into
 * the header logo (shared element: the same mark, measured and flown with one transform) while the
 * backdrop dissolves over the page. At least 0.52s so it never flashes, at most 0.78s so it never
 * blocks (the page is readable under it by about 1s). Once per session (sessionStorage), skipped with
 * reduced motion (both decided before first paint by the inline script in layout.tsx), and skippable
 * by tap, click or any key. The hero underneath is painted from the first frame and never hidden, so
 * the headline stays the LCP element.
 */
export function Preloader({ line }: { line: string }) {
  const [state, setState] = useState<"show" | "exit" | "gone">("show");
  const exited = useRef(false);
  const exitRef = useRef<() => void>(() => {});
  const markRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const land = () => {
      html.dataset.intro = "done";
      setState("gone");
    };
    const exit = () => {
      if (exited.current) return;
      exited.current = true;
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {}
      setState("exit");
      html.style.removeProperty("overflow");
      window.setTimeout(signalIntroDone, HANDOFF_MS);

      const src = markRef.current;
      const dst = document.querySelector<HTMLElement>("[data-logo-anchor] [data-mark]");
      const a = src?.getBoundingClientRect();
      const b = dst?.getBoundingClientRect();
      if (!src || !a || !b || b.height === 0 || a.height === 0) {
        window.setTimeout(land, dur.morph);
        return;
      }
      const flight = src.animate(
        [
          { transform: "translate3d(0, 0, 0) scale(1)" },
          { transform: `translate3d(${b.left - a.left}px, ${b.top - a.top}px, 0) scale(${b.height / a.height})` },
        ],
        { duration: dur.flight, easing: ease.inOut, fill: "forwards" },
      );
      flight.finished.then(land, land);
    };

    exitRef.current = exit;

    if (html.dataset.preloader === "skip") {
      exited.current = true;
      html.dataset.intro = "done";
      signalIntroDone();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the skip decision is made in <head>
      setState("gone");
      return;
    }

    html.style.overflow = "hidden";
    const start = performance.now();
    let heroReady = false;
    let fontsReady = false;
    const check = () => {
      if (heroReady && fontsReady) {
        const wait = Math.max(0, MIN_MS - (performance.now() - start));
        window.setTimeout(exit, wait);
      }
    };
    const off = onHeroReady(() => {
      heroReady = true;
      check();
    });
    document.fonts?.ready.then(() => {
      fontsReady = true;
      check();
    });
    const cap = window.setTimeout(exit, MAX_MS);
    const skip = () => exit();
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      off();
      window.clearTimeout(cap);
      window.removeEventListener("keydown", skip);
      html.style.removeProperty("overflow");
    };
  }, []);

  if (state === "gone") return null;

  return (
    <div className="preloader" data-state={state} aria-hidden="true" onClick={() => exitRef.current()}>
      <div className="flex flex-col items-center gap-7">
        <div ref={markRef} className="preloader-mark relative h-24 md:h-28">
          {/* The official S reveals with a diagonal sweep (violet foot to cyan tip) over a soft glow. */}
          <span className="preloader-glow" />
          <LogoMark className="preloader-fill relative h-full w-auto" sizes="96px" />
          <span className="preloader-sheen" style={{ "--mark-mask": `url(${withBase("/brand/isotipo-s-256.webp")})` } as React.CSSProperties} />
        </div>
        <p className="preloader-line font-mono text-step--1 tracking-[0.04em] text-muted">{line}</p>
      </div>
    </div>
  );
}
