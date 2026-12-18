/**
 * Builds the light monochrome client logos in public/clients/ from the raw files in
 * ../references/clients/ (never modified). Each logo is keyed to an alpha matte (colour distance
 * from its own background, or a channel key where the background is not flat), filled with the
 * site's n-12 (#E8EBF4), trimmed and written as WebP + PNG at a fixed height.
 *
 *   node scripts/generate-client-logos.mjs
 *
 * Prints each logo's output size; copy the aspect ratios into src/content/clients.ts if they change.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "..", "references", "clients");
const out = join(root, "public", "clients");
const FILL = [0xe8, 0xeb, 0xf4];
const HEIGHT = 160;

const smooth = (x, a, b) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Median colour of the outer 2% frame: the logo's own background. */
function background(px, w, h, ch) {
  const m = Math.max(2, Math.round(Math.min(w, h) * 0.02));
  const r = [];
  const g = [];
  const b = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x >= m && x < w - m && y >= m && y < h - m) continue;
      const i = (y * w + x) * ch;
      r.push(px[i]);
      g.push(px[i + 1]);
      b.push(px[i + 2]);
    }
  }
  const med = (a) => a.sort((p, q) => p - q)[a.length >> 1];
  return [med(r), med(g), med(b)];
}

/** Alpha mattes per logo (multiplied by the source alpha). `bg` is the median frame colour. */
const keys = {
  // Flat background: distance from it.
  distance: (lo, hi) => (r, g, b, bg) =>
    smooth(Math.max(Math.abs(r - bg[0]), Math.abs(g - bg[1]), Math.abs(b - bg[2])), lo, hi),
  // Already transparent (orange and lime letters): the source alpha is the matte.
  alpha: () => 1,
  // White lettering over a dark photo badge: near-white, low-saturation pixels only.
  white: (r, g, b) => smooth(Math.min(r, g, b), 168, 228) * smooth(48 - (Math.max(r, g, b) - Math.min(r, g, b)), 0, 24),
};

const logos = [
  { file: "pickkon.png", slug: "pickkon", key: keys.alpha },
  { file: "seguros-venezuela.jpg", slug: "seguros-venezuela", key: keys.distance(38, 120) },
  { file: "spatium.webp", slug: "spatium", key: keys.distance(38, 120) },
  { file: "adonai-gourmet.jpg", slug: "adonai-gourmet", key: keys.distance(40, 130) },
  { file: "vivero-marinela.jpg", slug: "vivero-marinela", key: keys.distance(40, 120) },
  { file: "marinela-colonial.jpg", slug: "marinela-colonial", key: keys.distance(38, 120) },
  { file: "siv-soluciones-industriales-del-valle.jpg", slug: "siv", key: keys.white },
];

await mkdir(out, { recursive: true });
for (const logo of logos) {
  const { data, info } = await sharp(join(src, logo.file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: ch } = info;
  const bg = background(data, w, h, ch);
  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0, j = 0; i < data.length; i += ch, j += 4) {
    const a = logo.key(data[i], data[i + 1], data[i + 2], bg) * (data[i + 3] / 255);
    rgba[j] = FILL[0];
    rgba[j + 1] = FILL[1];
    rgba[j + 2] = FILL[2];
    rgba[j + 3] = Math.round(a * 255);
  }
  const keyed = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toBuffer();
  const trimmed = await sharp(keyed).trim({ threshold: 8 }).toBuffer();
  const sized = sharp(trimmed).resize({ height: HEIGHT, withoutEnlargement: false, kernel: "lanczos3" });
  const meta = await sized.clone().png().toFile(join(out, `${logo.slug}.png`));
  await sized.clone().webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(join(out, `${logo.slug}.webp`));
  console.log(`${logo.slug}: ${meta.width}x${meta.height} (aspect ${(meta.width / meta.height).toFixed(3)}), bg ${bg.join(",")}`);
}
