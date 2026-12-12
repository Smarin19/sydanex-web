"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Theme = "dark" | "light";

/**
 * T3 theme chapter: as the chapter's top travels from the bottom of the viewport to its middle (50vh),
 * its background mixes from the previous theme to its own; text tokens swap at the midpoint so contrast
 * holds at every frame. Without JS (or before it runs) the chapter simply shows its own theme.
 * At most two flips per page (03 §2): dark → light (founders) and light → dark (comparison).
 */
export function Chapter({ to, children, className }: { to: Theme; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const from: Theme = to === "light" ? "dark" : "light";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "top 50%",
      onUpdate: (self) => {
        el.style.setProperty("--mix", self.progress.toFixed(3));
        el.dataset.theme = self.progress >= 0.5 ? to : from;
      },
    });
    el.style.setProperty("--mix", st.progress.toFixed(3));
    el.dataset.theme = st.progress >= 0.5 ? to : from;
    return () => st.kill();
  }, [to, from]);

  return (
    <div ref={ref} data-theme={to} data-from={from} className={cn("chapter", className)}>
      {children}
    </div>
  );
}
