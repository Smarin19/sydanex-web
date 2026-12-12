/**
 * Geometry of the SYDANEX "S" mark: two folded parallelogram ribbons.
 *
 * Each ribbon is a long "/" band plus a short "\" tail (the fold) that tucks under the other ribbon.
 * The mark is point-symmetric (180°) around its center. All shapes are derived from three numbers,
 * so the SVG logo, the favicon and the S on the Núcleo's top plate always agree.
 *
 * This is a reconstruction from the brand board, not the official vector. Replace the numbers (or the
 * paths in LogoMark.tsx) when the designer's source file is available.
 */

export type Pt = readonly [number, number];

const W = 100; // width of the mark in viewBox units
const S = 0.37; // slope of every band (rise per unit of width)
const T = 28; // vertical thickness of every band
const SPLIT_GAP = 1.4; // half the gap between the two ribbons, along the split line

export const MARK_W = W;
export const MARK_H = 3 * S * W + T; // 139
const CX = W / 2;
const CY = MARK_H / 2;

const rot = ([x, y]: Pt): Pt => [W - x, MARK_H - y];

/** Upper "/" band: free end top-right, fold on the left edge. */
const topBand: Pt[] = [
  [W, 0],
  [0, S * W],
  [0, S * W + T],
  [W, T],
];
/** Lower "/" band: the upper band rotated 180°. */
const bottomBand: Pt[] = topBand.map(rot);

// --- the visible part of the "\" spine between both bands, split in two halves (one per ribbon) ---
type Line = { m: number; b: number }; // y = m x + b
const yAt = (l: Line, x: number) => l.m * x + l.b;
const meet = (a: Line, c: Line): Pt => {
  const x = (c.b - a.b) / (a.m - c.m);
  return [x, yAt(a, x)];
};

const topBandBottom: Line = { m: -S, b: S * W + T }; // lower edge of the upper band
const spineTop: Line = { m: S, b: S * W };
const spineBottom: Line = { m: S, b: S * W + T };
const splitAt = (offset: number): Line => ({ m: -S, b: CY + S * CX + offset });

const splitA = splitAt(-SPLIT_GAP);

/** Tail of the upper ribbon: from the left fold toward the center. */
const spineA: Pt[] = [
  meet(spineBottom, topBandBottom),
  meet(spineTop, topBandBottom),
  meet(spineTop, splitA),
  meet(spineBottom, splitA),
];
/** Tail of the lower ribbon: the exact 180° rotation of spineA (its split edge mirrors splitA). */
const spineB: Pt[] = spineA.map(rot);

export const markShapes = {
  topBand,
  bottomBand,
  spineA,
  spineB,
};

/** Corner radii per vertex, matching the order of the polygons above. */
const bandRadii = [10, 1.5, 1.5, 3];
const spineRadii = [1, 1, 0.8, 0.8];

function roundedPath(points: Pt[], radii: number[]): string {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];
    const r = radii[i] ?? 0;
    const toPrev = [prev[0] - p[0], prev[1] - p[1]];
    const toNext = [next[0] - p[0], next[1] - p[1]];
    const lp = Math.hypot(toPrev[0], toPrev[1]);
    const ln = Math.hypot(toNext[0], toNext[1]);
    const rr = Math.min(r, lp / 2, ln / 2);
    const a: Pt = [p[0] + (toPrev[0] / lp) * rr, p[1] + (toPrev[1] / lp) * rr];
    const b: Pt = [p[0] + (toNext[0] / ln) * rr, p[1] + (toNext[1] / ln) * rr];
    const f = (v: number) => Number(v.toFixed(2));
    d += `${i === 0 ? "M" : "L"}${f(a[0])} ${f(a[1])}Q${f(p[0])} ${f(p[1])} ${f(b[0])} ${f(b[1])}`;
  }
  return `${d}Z`;
}

export const markPaths = {
  topBand: roundedPath(topBand, bandRadii),
  bottomBand: roundedPath(bottomBand, bandRadii),
  spineA: roundedPath(spineA, spineRadii),
  spineB: roundedPath(spineB, spineRadii),
};

export const MARK_VIEWBOX = `0 0 ${MARK_W} ${Number(MARK_H.toFixed(2))}`;

/**
 * Standalone SVG markup of the mark, for places React components cannot reach: the favicon
 * (scripts/generate-icons.mjs), the apple icon and the Open Graph image. Same art as <LogoMark />.
 * With `tile`, the mark sits centred on a rounded #0A0F1F square so it holds up on any tab colour.
 */
export function markSvg({ tile = false, size }: { tile?: boolean; size?: number } = {}): string {
  const h = Number(MARK_H.toFixed(2));
  const side = Math.ceil(h * 1.28);
  const scale = 0.78;
  const tx = (side - MARK_W * scale) / 2;
  const ty = (side - h * scale) / 2;
  const viewBox = tile ? `0 0 ${side} ${side}` : MARK_VIEWBOX;
  const dims = size ? ` width="${size}" height="${size * (tile ? 1 : h / MARK_W)}"` : "";
  const art = [
    `<path d="${markPaths.spineA}" fill="url(#g)"/>`,
    `<path d="${markPaths.spineA}" fill="url(#a)"/>`,
    `<path d="${markPaths.spineB}" fill="url(#g)"/>`,
    `<path d="${markPaths.spineB}" fill="url(#b)"/>`,
    `<path d="${markPaths.topBand}" fill="url(#g)"/>`,
    `<path d="${markPaths.bottomBand}" fill="url(#g)"/>`,
  ].join("");
  const defs =
    `<defs>` +
    `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${MARK_W}" y1="0" x2="0" y2="${h}"><stop offset="0" stop-color="#1E5BFF"/><stop offset="1" stop-color="#7A27FF"/></linearGradient>` +
    `<linearGradient id="a" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="68" y2="0"><stop offset="0" stop-color="#0A0F1F" stop-opacity="0.18"/><stop offset="1" stop-color="#0A0F1F" stop-opacity="0.6"/></linearGradient>` +
    `<linearGradient id="b" gradientUnits="userSpaceOnUse" x1="${MARK_W}" y1="0" x2="32" y2="0"><stop offset="0" stop-color="#0A0F1F" stop-opacity="0.18"/><stop offset="1" stop-color="#0A0F1F" stop-opacity="0.6"/></linearGradient>` +
    `</defs>`;
  const body = tile
    ? `<rect width="${side}" height="${side}" rx="${Math.round(side * 0.22)}" fill="#0A0F1F"/><g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale})">${art}</g>`
    : art;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${dims}>${defs}${body}</svg>`;
}

// --- 3D helpers -------------------------------------------------------------------------------

/**
 * The seam between the two ribbons, across the folded spine: the line the Núcleo's cyan inlay
 * follows on the top plate (it lights when the plates align). Endpoints in viewBox units.
 */
const splitCenter = splitAt(0);
export const markSeam: readonly [Pt, Pt] = [meet(spineTop, splitCenter), meet(spineBottom, splitCenter)];

/** Deterministic PRNG so procedural layouts look identical on every visit. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
