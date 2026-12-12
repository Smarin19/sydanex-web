/**
 * "SYDANEX" drawn as geometric strokes (cap height 20, stroke 3.6). The A is a blue Λ without crossbar.
 * Reconstruction of the brand board lettering; replace with the official vector when available.
 */
const SW = 3.6;

const letters = {
  S: "M22 1.8H6.1A4.1 4.1 0 0 0 6.1 10H15.9A4.1 4.1 0 0 1 15.9 18.2H0",
  Y: "M27.2 -1.5L38.2 10.4L49.2 -1.5M38.2 9.6V20",
  D: "M56.2 0V20M54.4 1.8H66.4A8.2 8.2 0 0 1 66.4 18.2H54.4",
  N: "M110.6 20V0M129 20V0M110.6 0L129 20",
  E: "M137.8 0V20M136 1.8H155M136 10H153M136 18.2H155",
  X: "M160.2 -1L182.2 21M182.2 -1L160.2 21",
};
const LAMBDA = "M81.6 21.5L92.6 3.5L103.6 21.5";

export const WORDMARK_VIEWBOX = "0 0 182.2 20";

/** Standalone SVG markup for image generation (OG image), same art as <Wordmark />. */
export function wordmarkSvg(color = "#F5F7FF"): string {
  const stroke = `fill="none" stroke-width="${SW}" stroke-linejoin="miter" stroke-miterlimit="8"`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${WORDMARK_VIEWBOX}">` +
    `<path d="${Object.values(letters).join("")}" stroke="${color}" ${stroke}/>` +
    `<path d="${LAMBDA}" stroke="#1E5BFF" ${stroke}/>` +
    `</svg>`
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={className} aria-hidden focusable="false">
      <path
        d={Object.values(letters).join("")}
        fill="none"
        stroke="currentColor"
        strokeWidth={SW}
        strokeLinejoin="miter"
        strokeMiterlimit={8}
      />
      <path d={LAMBDA} fill="none" stroke="#1E5BFF" strokeWidth={SW} strokeLinejoin="miter" strokeMiterlimit={8} />
    </svg>
  );
}
