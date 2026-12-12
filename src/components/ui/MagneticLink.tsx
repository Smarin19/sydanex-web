"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useFinePointer, useReducedMotion } from "@/lib/use-media";
import { cn } from "@/lib/cn";

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
};

/**
 * Primary CTA with a subtle magnetic pull toward the cursor. Desktop pointers only, off with
 * reduced motion. The pull lives on a wrapper so the button keeps its :active press scale.
 */
export function MagneticLink({ href, children, className }: Props) {
  const wrap = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 240, damping: 18, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 240, damping: 18, mass: 0.5 });
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const enabled = fine && !reduce;

  return (
    <motion.span
      ref={wrap}
      className="-m-3 inline-flex p-3"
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
      <a href={href} className={cn("btn btn-primary flex-1", className)}>
        {children}
      </a>
    </motion.span>
  );
}
