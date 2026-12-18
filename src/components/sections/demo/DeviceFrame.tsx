"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { motionPausedStore } from "@/lib/stores";

/**
 * The day demo as a real system: on wide screens it sits in a floating panel that tilts into place
 * as it scrolls in (CSS view timeline, ends flat so it reads cleanly), with a glass plate behind it.
 * The plate, never the interface, follows a fine pointer a few pixels (parallax that shows depth
 * without moving the controls). Phones, reduced motion and "Pausar movimiento" stay flat.
 */
export function DeviceFrame({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    const cur = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const tick = () => {
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      el.style.setProperty("--plate-x", `${cur.x.toFixed(2)}px`);
      el.style.setProperty("--plate-y", `${cur.y.toFixed(2)}px`);
      raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    const aim = (x: number, y: number) => {
      target.x = x;
      target.y = y;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (motionPausedStore.get() || prefersReducedMotion()) return aim(0, 0);
      const r = el.getBoundingClientRect();
      aim(-((e.clientX - r.left) / r.width - 0.5) * 14, -((e.clientY - r.top) / r.height - 0.5) * 10);
    };
    const onLeave = () => aim(0, 0);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={root} className="demo-device">
      <span aria-hidden className="demo-device-plate" />
      <div className="demo-device-screen">{children}</div>
    </div>
  );
}
