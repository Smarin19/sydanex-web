import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, Vector2 } from "three";
import { markSeam, markShapes, MARK_H, MARK_W, type Pt } from "@/components/brand/mark-geometry";

/**
 * Procedural geometry for the Núcleo. World units are centimetres (1 unit = 10 mm), so the object is
 * about 12 units across. Everything is built here: no model files to download or license.
 */

/** Profile point: [radius, height]. Ordered top → outer wall → bottom so normals point outward. */
export type Profile = Array<[number, number]>;

/**
 * Lathe with one flat normal per profile segment, so chamfers stay crisp and catch the light as a
 * clean line (three's LatheGeometry averages normals and rounds every edge). UV: u = angle, v = along
 * the profile. Tangents follow the circumference, which makes anisotropic materials read as turned.
 */
export function latheFlat(profile: Profile, segments: number): BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const tan: number[] = [];
  const idx: number[] = [];

  let total = 0;
  for (let k = 0; k < profile.length - 1; k++) {
    total += Math.hypot(profile[k + 1][0] - profile[k][0], profile[k + 1][1] - profile[k][1]);
  }

  let base = 0;
  let run = 0;
  for (let k = 0; k < profile.length - 1; k++) {
    const [r0, y0] = profile[k];
    const [r1, y1] = profile[k + 1];
    const dr = r1 - r0;
    const dy = y1 - y0;
    const len = Math.hypot(dr, dy);
    if (len < 1e-6) continue;
    const nr = -dy / len;
    const ny = dr / len;
    const v0 = run / total;
    run += len;
    const v1 = run / total;
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const a = u * Math.PI * 2;
      const s = Math.sin(a);
      const c = Math.cos(a);
      pos.push(r0 * s, y0, r0 * c, r1 * s, y1, r1 * c);
      nor.push(nr * s, ny, nr * c, nr * s, ny, nr * c);
      uv.push(u, v0, u, v1);
      tan.push(c, 0, -s, 1, c, 0, -s, 1);
    }
    for (let i = 0; i < segments; i++) {
      const a = base + i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    base += (segments + 1) * 2;
  }

  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("tangent", new Float32BufferAttribute(tan, 4));
  g.setIndex(idx);
  return g;
}

/**
 * Flat annulus facing +Y with polar UVs (u = angle, v = 0 at rInner → 1 at rOuter). rInner 0 = disc.
 * Used for plate faces, so engraving textures wrap around the ring like real index marks.
 */
export function polarRing(rInner: number, rOuter: number, y: number, segments: number, rings = 4): BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const tan: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= rings; j++) {
    const v = j / rings;
    const r = rInner + (rOuter - rInner) * v;
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const a = u * Math.PI * 2;
      const s = Math.sin(a);
      const c = Math.cos(a);
      pos.push(r * s, y, r * c);
      nor.push(0, 1, 0);
      uv.push(u, v);
      tan.push(c, 0, -s, 1);
    }
  }
  const row = segments + 1;
  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < segments; i++) {
      const p00 = j * row + i;
      const p10 = (j + 1) * row + i;
      const p01 = p00 + 1;
      const p11 = p10 + 1;
      idx.push(p00, p10, p01, p10, p11, p01);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("tangent", new Float32BufferAttribute(tan, 4));
  g.setIndex(idx);
  return g;
}

/** Outward-facing open cylinder band (u = angle, v = 0 bottom → 1 top): engraved rim markings, knurl. */
export function band(radius: number, y0: number, y1: number, segments: number): BufferGeometry {
  return latheFlat(
    [
      [radius, y1],
      [radius, y0],
    ],
    segments,
  );
}

export type PlateDims = {
  /** Outer radius (units). */
  r: number;
  /** Thickness (units). */
  t: number;
  /** Chamfer size (units). */
  c: number;
};

/** Plate body: top chamfer, wall, bottom chamfer, bottom face. The top face is a separate mesh. */
export function plateBody(d: PlateDims, segments: number): BufferGeometry {
  const top = d.t / 2;
  const bot = -d.t / 2;
  return latheFlat(
    [
      [d.r - d.c, top],
      [d.r, top - d.c],
      [d.r, bot + d.c],
      [d.r - d.c, bot],
      [0, bot],
    ],
    segments,
  );
}

/** A raised, chamfered ring on a plate face (the CRM plate's stepped boss). */
export function raisedRing(rIn: number, rOut: number, h: number, y: number, segments: number): BufferGeometry {
  const c = h * 0.9;
  return latheFlat(
    [
      [rIn, y],
      [rIn + c, y + h],
      [rOut - c, y + h],
      [rOut, y],
    ],
    segments,
  );
}

/** Dowel pin with a chamfered tip, standing on y = 0. */
export function dowelPin(radius: number, height: number): BufferGeometry {
  const c = radius * 0.35;
  return latheFlat(
    [
      [0, height],
      [radius - c, height],
      [radius, height - c],
      [radius, 0],
    ],
    24,
  );
}

// --- the S mark on the top plate --------------------------------------------------------------

/** Maps a viewBox point of the mark into plate space (centred, +z toward the viewer). */
function markPoint([x, y]: Pt, size: number): Vector2 {
  const s = size / MARK_H;
  // Shape space is (x, -z) because the extrusion is rotated -90° about X afterwards.
  return new Vector2((x - MARK_W / 2) * s, -(y - MARK_H / 2) * s);
}

/**
 * The S as four chamfered, embossed facets (the two "/" bands and the two folded tails), standing on
 * y = 0. `size` is the mark height in units.
 */
export function markEmboss(size: number, depth: number): BufferGeometry {
  const shapes = Object.values(markShapes).map((poly) => new Shape(poly.map((p) => markPoint(p, size))));
  const g = new ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.6,
    bevelSize: depth * 0.55,
    bevelOffset: -depth * 0.55,
    bevelSegments: 1,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Endpoints and length of the seam between the ribbons, in plate space. */
export function markSeamLine(size: number): { a: Vector2; b: Vector2; length: number; angle: number } {
  const a = markPoint(markSeam[0], size);
  const b = markPoint(markSeam[1], size);
  // Back to plate x/z (shape y = -z).
  const ax = a.x;
  const az = -a.y;
  const bx = b.x;
  const bz = -b.y;
  return {
    a: new Vector2(ax, az),
    b: new Vector2(bx, bz),
    length: Math.hypot(bx - ax, bz - az),
    angle: Math.atan2(bz - az, bx - ax),
  };
}
