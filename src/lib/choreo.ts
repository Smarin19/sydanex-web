"use client";

import { dur, ease, prefersReducedMotion } from "./motion";

/**
 * Choreography helpers: the small luminous "pedido" that carries one scene into the next.
 * - flyPulse: a dot travels on a gentle arc from a source element to a target point (WAAPI,
 *   transform + opacity only, compositor-friendly), then resolves so the target can react.
 * - thread: the scroll thread registers itself here so other scenes can hand off to it.
 * Reduced motion: no flights; callers run their landing reaction immediately.
 */

type Point = { x: number; y: number };

export type ThreadApi = {
  /** Viewport position of a stop's dot (section id), or null if it isn't measured. */
  point: (stop: string) => Point | null;
  /** Run a pulse along the thread from one stop to another, then light the destination dot. */
  hint: (from: string, to: string) => void;
  /** Light a stop's dot (one soft ring). */
  ring: (stop: string) => void;
};

let thread: ThreadApi | null = null;
export const registerThread = (api: ThreadApi | null) => {
  thread = api;
};
export const getThread = () => thread;

const center = (el: Element): Point => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

let live = 0;

/** Flies the pulse from `from` to `to`. Resolves when it lands (immediately with reduced motion). */
export function flyPulse(from: Element | Point, to: Element | Point, opts: { arc?: number } = {}): Promise<void> {
  if (prefersReducedMotion() || typeof document === "undefined") return Promise.resolve();
  // Never stack more than two flights (rapid taps retarget instead of queueing a parade).
  if (live >= 2) return Promise.resolve();
  const a = from instanceof Element ? center(from) : from;
  const raw = to instanceof Element ? center(to) : to;
  const vh = window.innerHeight;
  // Off-screen targets: fly to the edge in their direction and fade out there.
  const b = { x: raw.x, y: Math.min(vh - 12, Math.max(12, raw.y)) };
  const away = b.y !== raw.y;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  if (dist < 4) return Promise.resolve();
  const duration = Math.round(Math.min(dur.flight + 220, Math.max(dur.morph, dist * 0.9)));

  const el = document.createElement("span");
  el.className = "sx-pulse";
  el.setAttribute("aria-hidden", "true");
  document.body.appendChild(el);
  live++;

  // Quadratic arc, lifted perpendicular to the travel direction.
  const lift = (opts.arc ?? 0.18) * dist;
  const mx = (a.x + b.x) / 2 + ((b.y - a.y) / dist) * lift * -1;
  const my = (a.y + b.y) / 2 - Math.abs((b.x - a.x) / dist) * lift;
  const steps = 10;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * a.x + 2 * u * t * mx + t * t * b.x;
    const y = u * u * a.y + 2 * u * t * my + t * t * b.y;
    const s = i === 0 ? 0.6 : i === steps ? (away ? 0.6 : 1) : 1;
    frames.push({
      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s})`,
      opacity: i === 0 ? 0 : i === steps && away ? 0 : 1,
      offset: t,
    });
  }
  const anim = el.animate(frames, { duration, easing: ease.inOut, fill: "forwards" });
  return anim.finished
    .catch(() => undefined)
    .then(() => {
      live--;
      // Land: a short fade in place, off the main thread.
      const remove = () => el.remove();
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur.exit, easing: ease.out, fill: "forwards" }).finished.then(
        remove,
        remove,
      );
    });
}

/* ── Booking success → header status pill ("Cita lista") ── */

let pendingHandBack = false;
/** The booking succeeded inside the sheet/dialog: hand back to the pill once it closes. */
export const markHandBack = () => {
  pendingHandBack = true;
};
export const takeHandBack = () => {
  const v = pendingHandBack;
  pendingHandBack = false;
  return v;
};

/** The pill on wide screens; on phones it folds into the dot on the logo. */
function pillTarget(): Element | null {
  const pill = document.querySelector<HTMLElement>("[data-status-pill]");
  if (pill && pill.offsetWidth > 2) return pill;
  return document.querySelector("[data-logo-anchor]");
}

/** Flies the confirmation from `from` to the header pill, then gives the pill one soft ring. */
export function handBackToPill(from: Element | { x: number; y: number }) {
  const to = pillTarget();
  if (!to) return;
  void flyPulse(from, to, { arc: 0.12 }).then(() => {
    if (prefersReducedMotion()) return;
    to.animate(
      [
        { boxShadow: "0 0 0 0 color-mix(in oklab, var(--color-accent) 55%, transparent)" },
        { boxShadow: "0 0 0 8px transparent" },
      ],
      { duration: dur.morph + 180, easing: ease.out },
    );
  });
}
