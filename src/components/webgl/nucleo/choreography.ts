import { mulberry32 } from "@/components/brand/mark-geometry";

/**
 * Choreography of the Núcleo, as pure functions of scroll progress and section state.
 * Stops (≤ 3, 03 §2 T2 / §5.8): CHAOS → ORDER (register with a snap, channels light) → EXPLODED
 * (separated, labelled) → reassembled with one cyan pulse. Easing is baked per segment; the scene
 * then damps toward these targets (frame-rate independent, no overshoot: precision means no wobble).
 */

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInQuad = (x: number) => x * x;
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Registration curve: the plate floats most of the way in, hesitates, then is pulled into place and
 * stops dead (a magnetic "click", no overshoot).
 */
export function snap(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x < 0.72 ? 0.62 * easeOutCubic(x / 0.72) : 0.62 + 0.38 * easeInQuad((x - 0.72) / 0.28);
}

/** Damp toward a target. `smooth` ≈ seconds to (almost) arrive. */
export function damp(current: number, target: number, smooth: number, dt: number): number {
  if (smooth <= 0) return target;
  return current + (target - current) * (1 - Math.exp((-4 * dt) / smooth));
}

export type ChaosPose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; phase: number };

/**
 * "Parts on a bench, not an explosion": offsets of 3-20 mm, tilts of 3-25°, kept inside the anchor
 * box so the loose parts never cross the copy. Deterministic.
 */
export function chaosPoses(count: number, alignedY: number[]): ChaosPose[] {
  const rand = mulberry32(1581);
  const deg = Math.PI / 180;
  const sign = () => (rand() < 0.5 ? -1 : 1);
  return Array.from({ length: count }, (_, i) => {
    const spread = 0.55 + rand() * 0.45;
    return {
      x: sign() * (0.3 + rand() * 1.2) * spread + (i % 2 ? 0.45 : -0.45),
      y: alignedY[i] * 2.1 + (rand() - 0.5) * 0.8,
      z: sign() * (0.3 + rand() * 1.4),
      rx: sign() * (5 + rand() * 20) * deg,
      ry: sign() * (8 + rand() * 40) * deg,
      rz: sign() * (3 + rand() * 18) * deg,
      phase: rand() * Math.PI * 2,
    };
  });
}

export type StackTargets = {
  /** Per plate: 0 = chaos pose, 1 = in register. */
  align: number[];
  /** 0 = stacked, 1 = exploded. */
  explode: number;
  /** Camera language expressed as object rotation: elevation (x) and azimuth (y), radians. */
  elev: number;
  az: number;
  /** Position of the cyan pulse along the stack, bottom (0) → top (count-1). <-1 = none. */
  pulse: number;
  /** How bright the channels are when in register (dimmer while exploded so labels lead). */
  glow: number;
};

const DEG = Math.PI / 180;

/**
 * Targets for the pinned sequence, p = 0..1 (the track pins for ~1.7 viewports). Plates register
 * bottom to top. Every stretch of the track moves something (no long holds): register 0.02–0.33,
 * separate 0.34–0.5, truck while exploded 0.5–0.72, close 0.72–0.84, pulse 0.8–0.95.
 */
export function sequenceTargets(p: number, count: number): StackTargets {
  const align = Array.from({ length: count }, (_, i) => {
    const j = count - 1 - i; // bottom plate first
    const start = 0.02 + j * 0.038;
    return snap(seg(p, start, start + 0.12));
  });
  const A = align.reduce((s, a) => s + a, 0) / count;
  const explode = easeInOutCubic(seg(p, 0.34, 0.5)) - easeInOutCubic(seg(p, 0.72, 0.84));
  const truck = easeInOutCubic(seg(p, 0.5, 0.72));
  const pulse = p >= 0.8 && p <= 0.97 ? -1 + seg(p, 0.8, 0.95) * (count + 1) : -9;
  return {
    align,
    explode,
    elev: (22 + 14 * A - 17 * explode) * DEG,
    az: (-20 + 10 * A - 10 * explode + 12 * truck * explode) * DEG,
    pulse,
    glow: 1 - 0.55 * explode,
  };
}

/** Resting poses outside the scrubbed track: hero = chaos, "aligned" = in register. */
export function restingTargets(kind: "hero" | "aligned", count: number): StackTargets {
  const a = kind === "hero" ? 0 : 1;
  return {
    align: Array(count).fill(a),
    explode: 0,
    elev: (kind === "hero" ? 22 : 32) * DEG,
    az: (kind === "hero" ? -20 : -12) * DEG,
    pulse: -9,
    glow: a,
  };
}

/** Gaussian pulse contribution for a plate at stack position j (0 = bottom). */
export function pulseAt(pos: number, j: number): number {
  if (pos < -2) return 0;
  const d = pos - j;
  return Math.exp(-(d * d) / 0.45);
}
