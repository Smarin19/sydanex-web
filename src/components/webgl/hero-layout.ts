/**
 * Where the S forms and where the chaos lives, in CSS px relative to the hero stage (origin top-left).
 * Shared by the WebGL scene (uniforms), the DOM fragments (where they get pulled to) and the caption.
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
    // Right column, above the key-points band at the bottom of the first screen.
    const markH = Math.min(h * 0.5, w * 0.33, 540);
    const markX = w >= 1024 ? w * 0.76 : w * 0.78;
    return {
      markX,
      markY: h * 0.46,
      markH,
      chaosX: w * 0.7,
      chaosY: h * 0.5,
      chaosHalfW: w * 0.34,
      chaosHalfH: h * 0.42,
    };
  }
  // Phones: the copy steps aside on scroll (HeroStage), so the S forms mid-screen with room for its
  // caption below. At rest the chaos keeps to the lower part of the screen, away from the headline.
  const markH = Math.max(150, Math.min(w * 0.62, h * 0.4));
  return {
    markX: w * 0.5,
    markY: h * 0.47,
    markH,
    chaosX: w * 0.5,
    chaosY: Math.max(h * 0.62, Math.min(h * 0.8, contentBottom + 40)),
    chaosHalfW: w * 0.58,
    chaosHalfH: h * 0.36,
  };
}
