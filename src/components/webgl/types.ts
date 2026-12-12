import type { HeroLayout } from "./hero-layout";

/** Mutable values written by the DOM (scroll, pointer, layout) and read every frame by the scene. */
export type HeroSignals = {
  /** Scroll-driven convergence target, 0 = chaos, 1 = the S. */
  progress: { value: number };
  /** Pointer in stage px (origin top-left); active fades the repel force in and out. */
  pointer: { x: number; y: number; active: number };
  layout: { current: HeroLayout | null; textRect: [number, number, number, number] };
  paused: { value: boolean };
};

export function createHeroSignals(): HeroSignals {
  return {
    progress: { value: 0 },
    pointer: { x: -9999, y: -9999, active: 0 },
    layout: { current: null, textRect: [0, 0, 0, 0] },
    paused: { value: false },
  };
}
