"use client";

import { useEffect, useRef } from "react";
import { registerAnchor, type AnchorKind } from "@/lib/nucleo-state";
import { cn } from "@/lib/cn";

/**
 * An invisible box that tells the Núcleo where to sit in this section (03 T2: object handoff). The
 * object is fitted into the box and damps toward it; hidden boxes (display:none) are ignored, which
 * is how sections opt out on small screens.
 */
export function NucleoAnchor({ kind, className }: { kind: AnchorKind; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const off = registerAnchor(el, kind);
    window.dispatchEvent(new Event("nucleo:wake"));
    return off;
  }, [kind]);
  return <div ref={ref} aria-hidden className={cn("nucleo-live pointer-events-none", className)} />;
}
