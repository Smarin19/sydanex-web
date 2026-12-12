"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/brand/LogoMark";
import { MARK_VIEWBOX, markPaths } from "@/components/brand/mark-geometry";
import { onHeroReady, signalIntroDone } from "@/lib/intro";

const MIN_MS = 1000;
const MAX_MS = 1500;
const SESSION_KEY = "sx-intro";

/**
 * The S draws itself while the page gets ready (fonts + the hero's first frame), then wipes away
 * and hands off to the headline. At least 1s so it never flashes, at most 1.5s so it never blocks.
 * Skipped on repeat visits in the session and with reduced motion (decided before first paint by
 * the inline script in layout.tsx). The content underneath is always in the HTML.
 */
export function Preloader({ line }: { line: string }) {
  const [state, setState] = useState<"show" | "exit" | "gone">("show");
  const exited = useRef(false);
  const exitRef = useRef<() => void>(() => {});

  useEffect(() => {
    const html = document.documentElement;
    const exit = () => {
      if (exited.current) return;
      exited.current = true;
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {}
      setState("exit");
      html.style.removeProperty("overflow");
      signalIntroDone();
      window.setTimeout(() => setState("gone"), 700);
    };

    exitRef.current = exit;

    if (html.dataset.preloader === "skip") {
      exited.current = true;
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
    return () => {
      off();
      window.clearTimeout(cap);
      html.style.removeProperty("overflow");
    };
  }, []);

  if (state === "gone") return null;

  return (
    <div className="preloader" data-state={state} aria-hidden="true" onClick={() => exitRef.current()}>
      <div className="flex flex-col items-center gap-7">
        <div className="relative h-24 md:h-28">
          <svg viewBox={MARK_VIEWBOX} className="h-full w-auto overflow-visible">
            {Object.values(markPaths).map((d) => (
              <path key={d} d={d} pathLength={1} className="preloader-stroke" />
            ))}
          </svg>
          <LogoMark className="preloader-fill absolute inset-0 h-full w-auto" />
        </div>
        <p className="preloader-line font-mono text-step--1 tracking-[0.04em] text-muted">{line}</p>
      </div>
    </div>
  );
}
