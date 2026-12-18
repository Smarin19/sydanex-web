"use client";

import { useEffect, useRef } from "react";
import { getThread } from "@/lib/choreo";
import { prefersReducedMotion } from "@/lib/motion";
import { motionPausedStore } from "@/lib/stores";

/**
 * The living background (docs/MOTION.md, "Backdrop"): one fixed 2D canvas behind everything with
 * sparse star points and a few loose constellations (fixed clusters, MST edges: "the parts of a
 * business, connected"), CSS radial glows that drift with the page scroll, and a static grain.
 * - Parallax: each cluster scrolls at its own depth (slower than the content), wraps off-screen.
 * - Pointer (fine pointers only): nearby stars brighten and briefly connect, spring-smoothed.
 * - "El hilo": when the scroll thread reaches a chapter dot (Thread dispatches `sx:chapter`), the
 *   nearest constellation lights edge by edge from the node closest to that dot.
 * - Dimmer behind text-heavy sections; paused when the tab is hidden or motion is paused;
 *   reduced motion draws one static frame. DPR capped at 2, fewer nodes on phones.
 * - Breathes, never performs (research 05): the first frame is static, the drift and twinkle fade in
 *   over 1.8s, then settle to stillness by 5.4s (WCAG 2.2.2). After that the loop sleeps and only
 *   redraws for the visitor's own scroll and pointer, and for a chapter's constellation wave.
 */

type Star = { x: number; y: number; r: number; a: number; tw: number; ph: number; depth: number };
type Cluster = {
  cx: number;
  cy: number;
  depth: number;
  nodes: { dx: number; dy: number; r: number; a: number }[];
  edges: [number, number, number][]; // a, b, depth from root (for the chapter wave)
  root: number;
  fire: number; // performance.now() of the last chapter fire, or 0
  fx: number; // where the fire came from (viewport)
  fy: number;
};

/** Dense sections: the background goes very faint behind them (full strength only in hero and contact). */
const DIM_IDS = ["dolores", "demo", "proceso", "preguntas"];
const FIRE_MS = 2200;
/** Ambient motion envelope (ms from mount): fade in, hold, settle to still. */
const FADE_IN = 1800;
const SETTLE_AT = 4200;
const SETTLED = 5400;

function envelope(t: number): number {
  if (t <= 0) return 0;
  if (t < FADE_IN) return 1 - (1 - t / FADE_IN) ** 3;
  if (t < SETTLE_AT) return 1;
  if (t < SETTLED) {
    const k = (t - SETTLE_AT) / (SETTLED - SETTLE_AT);
    return 1 - k * k * (3 - 2 * k);
  }
  return 0;
}

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sprite(color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, color);
  grad.addColorStop(0.18, color);
  grad.addColorStop(0.32, "rgba(150,190,255,0.32)");
  grad.addColorStop(1, "rgba(150,190,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  return c;
}

export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const dot = sprite("rgba(235,242,255,1)");
    const hot = sprite("rgba(160,235,255,1)");

    let W = 0;
    let H = 0;
    let FH = 0; // wrap height of the field (taller than the viewport so wrapping happens off-screen)
    let stars: Star[] = [];
    let clusters: Cluster[] = [];

    const build = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      FH = H * 1.7;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rand = mulberry(20261218);
      const area = W * H;
      const mobile = W < 768;
      const nClusters = Math.max(6, Math.min(16, Math.round(area / (mobile ? 60000 : 92000))));
      const nStars = Math.round(area / (mobile ? 7600 : 9200));

      stars = Array.from({ length: nStars }, () => ({
        x: rand() * W,
        y: rand() * FH,
        r: 0.35 + rand() ** 2 * 0.9,
        a: 0.24 + rand() * 0.54,
        tw: rand() < 0.45 ? 0.6 + rand() * 1.6 : 0,
        ph: rand() * Math.PI * 2,
        depth: 0.08 + rand() * 0.22,
      }));

      // Clusters on a jittered grid so they never clump; 4 to 7 nodes each, joined by a spanning tree.
      clusters = [];
      const cols = mobile ? 2 : 4;
      const rows = Math.ceil(nClusters / cols);
      for (let i = 0; i < nClusters; i++) {
        const cx = ((i % cols) + 0.2 + rand() * 0.6) * (W / cols);
        const cy = (Math.floor(i / cols) + 0.15 + rand() * 0.7) * (FH / rows);
        const radius = (mobile ? 55 : 80) + rand() * (mobile ? 45 : 70);
        const count = 4 + Math.floor(rand() * 4);
        const nodes = Array.from({ length: count }, () => {
          const ang = rand() * Math.PI * 2;
          const d = radius * (0.25 + rand() * 0.75);
          return { dx: Math.cos(ang) * d, dy: Math.sin(ang) * d * 0.75, r: 0.75 + rand() * 1.15, a: 0.55 + rand() * 0.4 };
        });
        // Prim's MST; edge depth = hops from node 0 (the wave's default root).
        const inTree = [0];
        const hop = new Array(count).fill(0);
        const edges: [number, number, number][] = [];
        while (inTree.length < count) {
          let best: [number, number, number] | null = null;
          for (const a of inTree) {
            for (let b = 0; b < count; b++) {
              if (inTree.includes(b)) continue;
              const d = Math.hypot(nodes[a].dx - nodes[b].dx, nodes[a].dy - nodes[b].dy);
              if (!best || d < best[2]) best = [a, b, d];
            }
          }
          if (!best) break;
          hop[best[1]] = hop[best[0]] + 1;
          edges.push([best[0], best[1], hop[best[1]]]);
          inTree.push(best[1]);
        }
        clusters.push({ cx, cy, depth: 0.16 + rand() * 0.26, nodes, edges, root: 0, fire: 0, fx: 0, fy: 0 });
      }
    };

    // Field position → viewport, with parallax and wrap.
    const wrapY = (y: number, depth: number, scroll: number) => {
      const v = (((y - scroll * depth) % FH) + FH) % FH;
      return v - (FH - H) / 2;
    };

    let scroll = window.scrollY;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let dim = 1;
    let dimTarget = 1;
    const reduce = prefersReducedMotion();
    const born = performance.now();

    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H);
      const t = reduce ? 0 : now / 1000;
      const amp = reduce ? 0 : envelope(now - born);
      const sc = reduce ? 0 : scroll;
      const px = pointer.x;
      const py = pointer.y;
      const near = (x: number, y: number) => {
        const d = Math.hypot(x - px, y - py);
        return d < 180 ? (1 - d / 180) ** 2 : 0;
      };
      const lit: { x: number; y: number }[] = [];

      // Loose stars.
      for (const s of stars) {
        const y = wrapY(s.y, s.depth, sc);
        if (y < -8 || y > H + 8) continue;
        const x = s.x + Math.sin(t * 0.05 + s.ph) * 6 * amp;
        const tw = s.tw ? 0.86 + 0.14 * amp * Math.sin(t * s.tw + s.ph) : 1;
        const n = fine ? near(x, y) : 0;
        if (n > 0.12) lit.push({ x, y });
        const size = (s.r * 2 + n * 2.2) * 2.6;
        ctx.globalAlpha = Math.min(1, s.a * tw * dim + n * 0.55);
        ctx.drawImage(dot, x - size / 2, y - size / 2, size, size);
      }

      // Constellations.
      ctx.lineWidth = 0.7;
      for (const c of clusters) {
        const cy = wrapY(c.cy, c.depth, sc);
        if (cy < -260 || cy > H + 260) continue;
        const cx = c.cx + Math.sin(t * 0.04 + c.depth * 9) * 10 * amp;
        const pts = c.nodes.map((n) => ({ x: cx + n.dx, y: cy + n.dy }));
        const fireT = c.fire ? (now - c.fire) / FIRE_MS : 1;
        const firing = fireT < 1;
        const maxHop = c.edges.reduce((m, e) => Math.max(m, e[2]), 1);

        for (const [a, b, h] of c.edges) {
          const pa = pts[a];
          const pb = pts[b];
          const n = fine ? Math.max(near(pa.x, pa.y), near(pb.x, pb.y)) : 0;
          let alpha = 0.17 * dim + n * 0.3;
          let wave = 0;
          if (firing) {
            // A bright front travels outward hop by hop, then everything settles back.
            const front = fireT * (maxHop + 1.5);
            wave = Math.max(0, 1 - Math.abs(front - h)) * (1 - fireT * 0.6);
            alpha += wave * 0.6 + (1 - fireT) * 0.08;
          }
          ctx.globalAlpha = Math.min(0.85, alpha);
          ctx.strokeStyle = wave > 0.05 ? "rgb(110,225,255)" : "rgb(145,180,255)";
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
        if (firing) {
          // The thread reaching into the stars: a fading line from the chapter dot to the root node.
          const root = pts[c.root];
          const g = ctx.createLinearGradient(c.fx, c.fy, root.x, root.y);
          g.addColorStop(0, "rgba(0,209,255,0)");
          g.addColorStop(1, "rgba(0,209,255,0.9)");
          ctx.globalAlpha = Math.max(0, 0.45 * (1 - fireT * 1.4));
          ctx.strokeStyle = g;
          ctx.beginPath();
          ctx.moveTo(c.fx, c.fy);
          ctx.lineTo(root.x, root.y);
          ctx.stroke();
        }
        c.nodes.forEach((node, i) => {
          const p = pts[i];
          const n = fine ? near(p.x, p.y) : 0;
          if (n > 0.12) lit.push(p);
          let boost = n * 0.6;
          if (firing) boost += Math.max(0, 1 - fireT) * 0.7;
          const size = (node.r * 2 + n * 2.5 + (firing ? (1 - fireT) * 2 : 0)) * 3;
          ctx.globalAlpha = Math.min(1, node.a * dim + boost);
          ctx.drawImage(firing || n > 0.3 ? hot : dot, p.x - size / 2, p.y - size / 2, size, size);
        });
      }

      // Pointer: the stars around it connect while it's there.
      if (lit.length > 1) {
        ctx.strokeStyle = "rgb(140,200,255)";
        ctx.lineWidth = 0.6;
        const list = lit.slice(0, 14);
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const d = Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y);
            if (d > 120) continue;
            ctx.globalAlpha = (1 - d / 120) * 0.32;
            ctx.beginPath();
            ctx.moveTo(list[i].x, list[i].y);
            ctx.lineTo(list[j].x, list[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    /** Anything still moving? Otherwise the loop sleeps until the next scroll, pointer or chapter. */
    const busy = (now: number, scrolled: boolean) =>
      scrolled ||
      now - born < SETTLED ||
      Math.abs(pointer.tx - pointer.x) > 0.4 ||
      Math.abs(pointer.ty - pointer.y) > 0.4 ||
      Math.abs(dimTarget - dim) > 0.004 ||
      clusters.some((c) => c.fire && now - c.fire < FIRE_MS);
    const frame = (now: number) => {
      raf = 0;
      const y = window.scrollY;
      const scrolled = y !== scroll;
      scroll = y;
      // Springy pointer (decorative): ease toward the target instead of snapping to it.
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;
      dim += (dimTarget - dim) * 0.06;
      draw(now);
      if (busy(now, scrolled)) raf = requestAnimationFrame(frame);
    };
    const running = () => !reduce && !document.hidden && !motionPausedStore.get();
    const start = () => {
      if (!raf && running()) raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const sync = () => {
      if (running()) start();
      else {
        stop();
        draw(performance.now());
      }
    };

    build();
    draw(performance.now());
    sync();

    let lastW = W;
    const onResize = () => {
      // Phones resize the viewport when the URL bar moves: only rebuild for real width changes.
      if (canvas.clientWidth === lastW && Math.abs(canvas.clientHeight - H) < 120) return;
      lastW = canvas.clientWidth;
      build();
      draw(performance.now());
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (pointer.x < -9000) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      start();
    };
    const onLeave = () => {
      pointer.tx = pointer.ty = -9999;
      pointer.x = pointer.y = -9999;
    };
    const onChapter = (e: Event) => {
      if (reduce) return;
      const id = (e as CustomEvent<string>).detail;
      const p = getThread()?.point(id) ?? { x: W * 0.08, y: H * 0.5 };
      // Light the constellation nearest to the chapter dot (on screen), rooted at its closest node.
      let best: { c: Cluster; d: number; root: number } | null = null;
      for (const c of clusters) {
        const cy = wrapY(c.cy, c.depth, scroll);
        if (cy < 40 || cy > H - 40) continue;
        c.nodes.forEach((n, i) => {
          const d = Math.hypot(c.cx + n.dx - p.x, cy + n.dy - p.y);
          if (!best || d < best.d) best = { c, d, root: i };
        });
      }
      const hit = best as { c: Cluster; d: number; root: number } | null;
      if (!hit) return;
      const c = hit.c;
      // Re-root the wave at the node closest to the dot (hop counts by BFS over the tree).
      const hops = new Array(c.nodes.length).fill(-1);
      hops[hit.root] = 0;
      const queue = [hit.root];
      while (queue.length) {
        const a = queue.shift()!;
        for (const e of c.edges) {
          const b = e[0] === a ? e[1] : e[1] === a ? e[0] : -1;
          if (b >= 0 && hops[b] < 0) {
            hops[b] = hops[a] + 1;
            queue.push(b);
          }
        }
      }
      c.edges.forEach((e) => (e[2] = Math.max(hops[e[0]], hops[e[1]])));
      c.root = hit.root;
      c.fire = performance.now();
      c.fx = p.x;
      c.fy = p.y;
      start();
    };

    // Dimmer behind the text-heavy sections (comparison table, pricing, FAQ, contact form).
    const dimmed = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) dimmed.add(e.target);
          else dimmed.delete(e.target);
        }
        dimTarget = dimmed.size ? 0.45 : 1;
        start();
        if (!raf) {
          dim = dimTarget;
          draw(performance.now());
        }
      },
      { rootMargin: "-40% 0px -40% 0px" },
    );
    DIM_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", start, { passive: true });
    window.addEventListener("sx:chapter", onChapter);
    document.addEventListener("visibilitychange", sync);
    const offPaused = motionPausedStore.subscribe(sync);
    if (fine) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      stop();
      io.disconnect();
      offPaused();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", start);
      window.removeEventListener("sx:chapter", onChapter);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="backdrop">
      <div className="backdrop-glow backdrop-glow-a" />
      <div className="backdrop-glow backdrop-glow-b" />
      <canvas ref={ref} className="backdrop-stars" />
      <div className="backdrop-grain" />
    </div>
  );
}

/**
 * Light-wave ribbons at a section transition (board: thin luminous blue→violet arcs). A bundle of
 * fibre-thin strokes plus two soft wide strokes for the glow; no filters. The whole SVG drifts very
 * slowly on the compositor. Sits behind content (z -1) and never captures the pointer.
 */
export function LightWave({ flip = false, tone = "blue" }: { flip?: boolean; tone?: "blue" | "violet" }) {
  const id = `lw-${tone}-${flip ? "f" : "n"}`;
  const fibres = [0, 1, 2, 3, 4, 5];
  return (
    <div aria-hidden className="light-wave" data-flip={flip || undefined}>
      <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="light-wave-svg">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1E5BFF" stopOpacity="0" />
            <stop offset="0.2" stopColor="#1E5BFF" stopOpacity="0.9" />
            <stop offset="0.55" stopColor={tone === "blue" ? "#4B6BFF" : "#7A27FF"} />
            <stop offset="0.82" stopColor={tone === "blue" ? "#00D1FF" : "#1E5BFF"} stopOpacity="0.85" />
            <stop offset="1" stopColor="#00D1FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="lw-glow-wide" d="M-40 330C300 330 520 120 820 150S1260 300 1480 90" stroke={`url(#${id})`} />
        <path className="lw-glow" d="M-40 330C300 330 520 120 820 150S1260 300 1480 90" stroke={`url(#${id})`} />
        {fibres.map((i) => (
          <path
            key={i}
            className="lw-fibre"
            style={{ opacity: 0.85 - i * 0.12 }}
            d={`M-40 ${332 + i * 7}C${300 + i * 14} ${330 + i * 9} ${520 + i * 10} ${126 + i * 11} ${820 + i * 6} ${156 + i * 9}S${1260 - i * 8} ${306 + i * 6} 1480 ${96 + i * 12}`}
            stroke={`url(#${id})`}
          />
        ))}
      </svg>
    </div>
  );
}
