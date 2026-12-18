"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useFinePointer, useReducedMotion } from "@/lib/use-media";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/cn";

type Props = { children: ReactNode; className?: string };

/**
 * Wraps the primary CTA with a subtle magnetic pull toward the cursor. Desktop pointers only, off with
 * reduced motion. The pull lives on a wrapper so the button keeps its :active press scale.
 */
export function Magnetic({ children, className }: Props) {
  const wrap = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, spring.magnetic);
  const sy = useSpring(y, spring.magnetic);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const enabled = fine && !reduce;

  return (
    <motion.span
      ref={wrap}
      className={cn("-m-3 inline-flex p-3", className)}
      style={enabled ? { x: sx, y: sy } : undefined}
      onPointerMove={(e) => {
        if (!enabled || !wrap.current) return;
        const r = wrap.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.34);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
