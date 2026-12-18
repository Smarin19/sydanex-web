/**
 * One motion system for the whole page (see docs/MOTION.md). GSAP, Motion, WAAPI and CSS all read
 * from here or from the matching custom properties in globals.css (--ease-*, --dur-*, --stagger).
 * Curves are Emil Kowalski's; UI interactions stay at or under 300ms, section entrances 600-900ms.
 */

/** Cubic-bezier control points, so every library gets the exact same curve. */
const curves = {
  /** Enter and exit: starts fast, feels responsive. */
  out: [0.23, 1, 0.32, 1],
  /** Something moving or morphing on screen (flights, the S travelling to the header). */
  inOut: [0.77, 0, 0.175, 1],
  /** Panels and sheets (the same curve vaul uses for the phone sheet). */
  drawer: [0.32, 0.72, 0, 1],
  /** Long masked headline reveals. */
  expo: [0.16, 1, 0.3, 1],
} as const;

type CurveName = keyof typeof curves;
const css = (c: readonly number[]) => `cubic-bezier(${c.join(", ")})`;

/** CSS strings for WAAPI and inline styles. */
export const ease: Record<CurveName, string> = {
  out: css(curves.out),
  inOut: css(curves.inOut),
  drawer: css(curves.drawer),
  expo: css(curves.expo),
};

/** Arrays for Motion's `ease` option. */
export const motionEase = curves;

/** GSAP easing functions built from the same control points (no "expo.out" look-alikes). */
function bezier([x1, y1, x2, y2]: readonly number[]) {
  // Newton-Raphson on x(t), then y(t): the same evaluation the browser does for cubic-bezier().
  const ax = 3 * x1 - 3 * x2 + 1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  return (p: number) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    let t = p;
    for (let i = 0; i < 8; i++) {
      const err = sx(t) - p;
      if (Math.abs(err) < 1e-5) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}
export const gsapEase = {
  out: bezier(curves.out),
  inOut: bezier(curves.inOut),
  drawer: bezier(curves.drawer),
  expo: bezier(curves.expo),
};

/** Durations in milliseconds. */
export const dur = {
  press: 120,
  hover: 180,
  micro: 200,
  panel: 260,
  exit: 170,
  morph: 420,
  flight: 640,
  reveal: 800,
  settle: 1200,
} as const;

/** Seconds, for GSAP. */
export const sec = (ms: number) => ms / 1000;

/** Stagger between items (30-80ms range); `strong` for first-run marketing waves. */
export const stagger = { base: 50, strong: 90, flow: 110 } as const;

/** Motion springs: critically damped by default, a touch of bounce only after a gesture. */
export const spring = {
  ui: { type: "spring", duration: 0.4, bounce: 0 },
  magnetic: { stiffness: 240, damping: 18, mass: 0.5 },
  /** Pointer-driven tilt and lift of the founder cards: critically damped, ~0.33s response. */
  tilt: { stiffness: 220, damping: 24, mass: 0.6 },
  /** The card flip: a physical turn, so a touch of bounce (Apple's rotation spring, damping ~0.8). */
  flip: { type: "spring", visualDuration: 0.5, bounce: 0.18 },
} as const;

/**
 * Where "el pedido" (the thread's travelling pulse) sits in the viewport, as a fraction of its height.
 * Chapter entrances fire when a heading's top crosses this same line, so they land with the pulse.
 */
export const PULSE_LINE = 0.58;

/** Offset from a section's content top to its thread dot (px). */
export const DOT_OFFSET = 18;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
