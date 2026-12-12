"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

type Props = {
  /** T5: lines draw on once per load (scaleY, 900ms ease-out, 40ms stagger). */
  draw?: boolean;
  /** T8: the grid brightens within 240px of a fine pointer (lerped, no CSS transition). */
  spotlight?: boolean;
  className?: string;
};

/** The visible 12/8/4-column hairline grid (03 §5.1). Decorative, behind content. */
export function GridLines({ draw, spotlight, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !spotlight) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let inView = true;
    const target = { x: -999, y: -999 };
    const cur = { x: -999, y: -999 };
    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting));
    io.observe(el);
    const tick = () => {
      raf = 0;
      if (!inView) return;
      const r = el.getBoundingClientRect();
      const tx = target.x - r.left;
      const ty = target.y - r.top;
      if (cur.x < -900) {
        cur.x = tx;
        cur.y = ty;
      }
      cur.x += (tx - cur.x) * 0.12;
      cur.y += (ty - cur.y) * 0.12;
      el.style.setProperty("--mx", `${cur.x.toFixed(1)}px`);
      el.style.setProperty("--my", `${cur.y.toFixed(1)}px`);
      if (Math.abs(tx - cur.x) + Math.abs(ty - cur.y) > 0.5) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [spotlight]);

  return (
    <div ref={ref} aria-hidden data-draw={draw ? "" : undefined} className={cn("grid-lines", spotlight && "grid-spot", className)}>
      <div className="page h-full">
        <div className="grid-page h-full">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} style={{ "--i": Math.min(i, 7) } as CSSProperties} />
          ))}
        </div>
      </div>
    </div>
  );
}
