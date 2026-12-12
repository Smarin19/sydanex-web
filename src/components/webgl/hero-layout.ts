/**
 * Where the S forms and where the chaos lives, in CSS px relative to the hero stage (origin top-left).
 * Shared by the WebGL scene (uniforms) and the DOM fragments (where they get pulled to).
 */
export type HeroLayout = {
  markX: number;
  markY: number;
  markH: number;
  chaosX: number;
  chaosY: number;
  chaosHalfW: number;
  chaosHalfH: number;
};

/** `contentBottom`: bottom edge (px) of the hero copy block, measured from the stage top. */
export function heroLayout(w: number, h: number, contentBottom: number): HeroLayout {
  if (w >= 768) {
    const markH = Math.min(h * 0.6, w * 0.38, 640);
    const markX = w >= 1024 ? w * 0.76 : w * 0.78;
    return {
      markX,
      markY: h * 0.54,
      markH,
      chaosX: w * 0.7,
      chaosY: h * 0.52,
      chaosHalfW: w * 0.34,
      chaosHalfH: h * 0.44,
    };
  }
  // Mobile: the copy fills the top; the S forms in the space left below it.
  const free = Math.max(h - contentBottom - 28, 0);
  const markH = Math.max(Math.min(free * 0.86, w * 0.68), 150);
  const markY = free >= 170 ? contentBottom + 14 + free / 2 : h - markH / 2 - 16;
  return {
    markX: w * 0.5,
    markY,
    markH,
    chaosX: w * 0.5,
    chaosY: h * 0.62,
    chaosHalfW: w * 0.58,
    chaosHalfH: h * 0.42,
  };
}
