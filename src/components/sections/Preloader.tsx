"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { plates } from "@/content/nucleo";
import { onHeroReady, signalIntroDone } from "@/lib/intro";
import { onLoadProgress } from "@/lib/nucleo-state";

const MAX_MS = 1800;
const MIN_MS = 700;
const SESSION_KEY = "sx-intro";

/**
 * Six 1px hairlines stack from the bottom, one per plate (widths true to the plate diameters), while a
 * Martian Mono % shows real progress: fonts, the 3D chunk, the scene, shader compile, first frame.
 * Exits when the Núcleo has drawn its first frame, never later than 1.8s, then crossfades (400ms) into
 * the page. Skipped on repeat visits in the session and with reduced motion (decided before first
 * paint by the inline script in layout.tsx). The content underneath is always in the HTML.
 */
export function Preloader({ line }: { line: string }) {
  const [state, setState] = useState<"show" | "exit" | "gone">("show");
  const pctRef = useRef<HTMLSpanElement>(null);
  const exited = useRef(false);

  useEffect(() => {
    const html = document.documentElement;
    const exit = () => {
      if (exited.current) return;
      exited.current = true;
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {}
      if (pctRef.current) pctRef.current.textContent = "100";
      setState("exit");
      html.style.removeProperty("overflow");
      signalIntroDone();
      window.setTimeout(() => setState("gone"), 450);
    };

    if (html.dataset.preloader === "skip") {
      exited.current = true;
      signalIntroDone();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the skip decision is made in <head>
      setState("gone");
      return;
    }

    html.style.overflow = "hidden";
    const start = performance.now();
    const offProgress = onLoadProgress((p) => {
      if (pctRef.current && !exited.current) pctRef.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
    });
    const offReady = onHeroReady(() => {
      window.setTimeout(exit, Math.max(0, MIN_MS - (performance.now() - start)));
    });
    const cap = window.setTimeout(exit, MAX_MS);
    return () => {
      offProgress();
      offReady();
      window.clearTimeout(cap);
      html.style.removeProperty("overflow");
    };
  }, []);

  if (state === "gone") return null;
  const widest = Math.max(...plates.map((p) => p.radius));

  return (
    <div className="preloader" data-state={state} aria-hidden="true">
      <div className="flex w-[min(260px,60vw)] flex-col items-center">
        <div className="flex w-full flex-col-reverse items-center gap-[7px]">
          {[...plates].reverse().map((p, i) => (
            <span
              key={p.id}
              className="preloader-line block"
              style={{ width: `${(p.radius / widest) * 100}%`, "--i": i } as CSSProperties}
            />
          ))}
        </div>
        <p className="mt-10 flex w-full items-baseline justify-between t-micro text-[rgb(245_247_255/0.5)]">
          <span>{line}</span>
          <span className="t-mono text-[rgb(245_247_255/0.85)]">
            <span ref={pctRef}>00</span>%
          </span>
        </p>
      </div>
    </div>
  );
}
