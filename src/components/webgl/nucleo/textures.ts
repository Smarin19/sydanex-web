import { CanvasTexture, ClampToEdgeWrapping, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace, type Texture } from "three";

/**
 * Engravings and machining marks, drawn on 2D canvases at runtime (no image downloads).
 * Convention for every texture here: white = untouched surface, dark = cut into it. The same canvas
 * feeds `map` (the cut reads darker) and `bumpMap` (the cut reads lower).
 */

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  return [c, ctx];
}

function finish(c: HTMLCanvasElement, maxAnisotropy: number, repeatU = 1): Texture {
  const t = new CanvasTexture(c);
  t.flipY = false; // canvas top = profile start (top edge of a band / inner edge of a ring)
  t.colorSpace = SRGBColorSpace;
  t.wrapS = repeatU === 1 ? ClampToEdgeWrapping : RepeatWrapping;
  t.wrapT = ClampToEdgeWrapping;
  t.repeat.set(repeatU, 1);
  t.anisotropy = maxAnisotropy;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/** Font family string of Martian Mono as loaded by next/font, with a safe fallback. */
export function monoFamily(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-martian").trim();
  return v || "ui-monospace, monospace";
}

export type RimSpec = {
  /** Plate radius and band height, in units: keep the texture's pixel aspect true to the surface. */
  radius: number;
  height: number;
  code: string;
  name: string;
  /** Small spec text on the far side, e.g. "Ø112 · 5.5". */
  spec: string;
  /** Where the code text is centred, as a fraction of the turn (0 = facing the viewer at rest). */
  at: number;
  /** Graduation ticks along the top edge. */
  ticks: boolean;
  width: number;
  maxAnisotropy: number;
};

/**
 * Side-wall markings, like the engraved scale on a lens barrel: graduations along the top edge,
 * the module code and name, and a spec line on the far side.
 */
export function rimTexture(s: RimSpec): Texture {
  const W = s.width;
  const H = Math.max(24, Math.round((W * s.height) / (2 * Math.PI * s.radius)));
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#1a1a1a";

  if (s.ticks) {
    const n = 120;
    for (let i = 0; i < n; i++) {
      const x = (i / n) * W;
      const long = i % 5 === 0;
      const th = Math.max(1, W / 2048);
      ctx.fillRect(x - th / 2, 0, th, H * (long ? 0.3 : 0.16));
    }
  }

  const family = monoFamily();
  const size = Math.round(H * (s.ticks ? 0.34 : 0.42));
  ctx.font = `400 ${size}px ${family}`;
  ctx.textBaseline = "middle";
  const y = s.ticks ? H * 0.64 : H * 0.5;
  const draw = (text: string, centreU: number, spacing: number) => {
    // Letter-spaced, drawn twice when it crosses the seam at u = 0.
    const chars = [...text];
    const widths = chars.map((ch) => ctx.measureText(ch).width + spacing);
    const total = widths.reduce((a, b) => a + b, 0);
    let x = centreU * W - total / 2;
    chars.forEach((ch, i) => {
      for (const off of [0, -W, W]) ctx.fillText(ch, x + off, y);
      x += widths[i];
    });
  };
  const gap = size * 0.18;
  draw(`${s.code}  ${s.name.toUpperCase()}`, s.at, gap);
  draw(s.spec, (s.at + 0.5) % 1, gap);

  return finish(c, s.maxAnisotropy);
}

/** Diamond knurl for the base plate's grip band (bump only). Tiled around the circumference. */
export function knurlTexture(maxAnisotropy: number): Texture {
  const [c, ctx] = canvas(256, 64);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 5;
  const step = 16;
  for (let x = -64; x < 320; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 64, 64);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 64, 0);
    ctx.lineTo(x, 64);
    ctx.stroke();
  }
  return finish(c, maxAnisotropy, 40);
}

/** Radial grooves on a face ring (u = angle): fine machined spokes, cut darker. */
export function groovesTexture(maxAnisotropy: number): Texture {
  const W = 2048;
  const H = 32;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#3a3a3a";
  const n = 144;
  for (let i = 0; i < n; i++) ctx.fillRect((i / n) * W, 0, 3, H);
  return finish(c, maxAnisotropy);
}

/** Concentric turning marks on a face (v = radius): very fine rings, mostly a bump detail. */
export function turnedTexture(maxAnisotropy: number): Texture {
  const W = 8;
  const H = 512;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 4) {
    ctx.fillStyle = `rgba(0,0,0,${0.18 + 0.12 * Math.sin(y * 0.37)})`;
    ctx.fillRect(0, y, W, 1);
  }
  return finish(c, maxAnisotropy);
}

/** Soft contact shadow under the stack. */
export function shadowTexture(): Texture {
  const [c, ctx] = canvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,0.85)");
  g.addColorStop(0.45, "rgba(0,0,0,0.42)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}
