"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/content";
import { chapterStore } from "@/lib/stores";

/**
 * "El hilo": one thin line that runs down the page through every chapter, drawn as the visitor
 * scrolls, with a small luminous pulse ("el pedido") travelling along it. Desktop weaves between the
 * left and right margins, crossing at section dividers; phones keep it on the left edge.
 *
 * Cost: geometry is measured once per layout change (ResizeObserver, debounced) into a small
 * length/x/y table. Each scroll frame does one binary search and three attribute writes; no layout
 * reads, no React renders. Lenis drives the native scroll position on the shared GSAP ticker, so a
 * passive scroll listener stays in sync with the smooth scroll (and works with native scroll too).
 * The SVG is absolutely positioned inside <main> and clipped, so it never shifts layout.
 * Reduced motion: the whole thread is drawn static, no pulse; chapter dots still mark position.
 */

type Node = { x: number; y: number };
type Geometry = { w: number; h: number; d: string; total: number; nodes: Node[]; end: Node | null };

/** Sections the thread visits, in page order; chapters plus two weave points in "Quiénes somos". */
const STOPS = ["inicio", "dolores", "sistema", "demo", "proyectos", "nosotros", "contacto"] as const;
const COMET = 200;

export function Thread() {
  const [geo, setGeo] = useState<Geometry | null>(null);
  const trail = useRef<SVGPathElement>(null);
  const comet = useRef<SVGPathElement>(null);
  const pulse = useRef<SVGGElement>(null);
  const dots = useRef<SVGGElement>(null);
  const frameRef = useRef<() => void>(() => {});
  const table = useRef<{ len: Float32Array; x: Float32Array; y: Float32Array; total: number; starts: number[]; top: number }>(
    null,
  );

  useEffect(() => {
    const main = document.getElementById("contenido");
    if (!main) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 64rem)");
    const timelineCss = typeof CSS !== "undefined" && CSS.supports("animation-timeline: scroll()");
    let lastChapter = -1;
    let lastNode = -1;
    let arrived = false;

    const frame = () => {
      const t = table.current;
      if (!t) return;
      const vh = window.innerHeight;
      const sy = window.scrollY;
      const probe = sy + vh * 0.5 - t.top;

      // Chapter on screen: the last chapter whose section top passed 40% of the viewport.
      const line = sy + vh * 0.4 - t.top;
      let chapter = 0;
      for (let i = 0; i < t.starts.length; i++) if (t.starts[i] <= line) chapter = i;
      if (chapter !== lastChapter) {
        lastChapter = chapter;
        chapterStore.set(chapter);
      }

      // Hairline progress under the mobile header, when CSS scroll timelines are unsupported.
      if (!timelineCss) {
        const bar = document.getElementById("journey-progress");
        const max = document.documentElement.scrollHeight - vh;
        if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, sy / max) : 0})`;
      }

      // Length along the thread at the probe height (y grows monotonically along the path).
      const { len, x, y, total } = t;
      let lo = 0;
      let hi = y.length - 1;
      let at = 0;
      let px = x[0];
      let py = y[0];
      if (probe >= y[hi]) {
        at = total;
        px = x[hi];
        py = y[hi];
      } else if (probe > y[0]) {
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (y[mid] <= probe) lo = mid;
          else hi = mid;
        }
        const k = y[hi] === y[lo] ? 0 : (probe - y[lo]) / (y[hi] - y[lo]);
        at = len[lo] + (len[hi] - len[lo]) * k;
        px = x[lo] + (x[hi] - x[lo]) * k;
        py = probe;
      }

      // Dots: passed / current, brightened only around where the visitor is.
      const g = dots.current;
      if (g) {
        let node = -1;
        g.querySelectorAll<SVGCircleElement>("circle").forEach((c, i) => {
          if (Number(c.dataset.y) <= py + 2) node = i;
        });
        if (node !== lastNode) {
          lastNode = node;
          g.querySelectorAll<SVGCircleElement>("circle").forEach((c, i) => {
            c.dataset.state = i < node ? "past" : i === node ? "current" : "next";
          });
        }
      }

      // The payoff card lights up when the order arrives.
      const done = at >= total - 1;
      if (done !== arrived) {
        arrived = done;
        document.querySelector<HTMLElement>("[data-thread-end]")?.toggleAttribute("data-arrived", done);
      }

      if (reduce.matches) {
        trail.current?.setAttribute("stroke-dashoffset", "0");
        return;
      }
      trail.current?.setAttribute("stroke-dashoffset", String(total - at));
      comet.current?.setAttribute("stroke-dashoffset", String(COMET - at));
      pulse.current?.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)})`);
      pulse.current?.setAttribute("opacity", at > 0 && at < total ? "1" : "0");
    };

    const measure = () => {
      const mainRect = main.getBoundingClientRect();
      const w = main.clientWidth;
      const h = main.scrollHeight;
      const container = main.querySelector<HTMLElement>(".container-page");
      let contentLeft = 20;
      if (container) {
        const r = container.getBoundingClientRect();
        contentLeft = r.left - mainRect.left + parseFloat(getComputedStyle(container).paddingLeft);
      }
      const isWide = wide.matches;
      const xl = Math.max(8, Math.round(contentLeft * (isWide ? 0.5 : 0.36)));
      const xr = w - xl;

      const stops: { top: number; x: number; y: number }[] = [];
      STOPS.forEach((id, i) => {
        const el = document.getElementById(id);
        if (!el) return;
        const top = el.getBoundingClientRect().top - mainRect.top;
        let y: number;
        if (id === "inicio") {
          // The hero copy sits in a sticky stage: measure the heading inside the stage, not the page.
          const stage = el.firstElementChild as HTMLElement | null;
          const head = el.querySelector("h1");
          y = top + (stage && head ? head.getBoundingClientRect().top - stage.getBoundingClientRect().top : 120) + 18;
        } else {
          y = top + parseFloat(getComputedStyle(el).paddingTop) + 18;
        }
        stops.push({ top, x: isWide && i % 2 === 1 ? xr : xl, y });
      });
      if (stops.length < 2) return;

      const endEl = document.querySelector<HTMLElement>("[data-thread-end]");
      let end: Node | null = null;
      if (endEl) {
        const r = endEl.getBoundingClientRect();
        end = { x: isWide ? r.left - mainRect.left : stops[stops.length - 1].x, y: r.top - mainRect.top + 28 };
      }

      // Path segments: vertical runs, S-curves (vertical tangents) to switch margins at a divider.
      const lens: number[] = [0];
      const xs: number[] = [stops[0].x];
      const ys: number[] = [stops[0].y];
      let d = `M${stops[0].x} ${stops[0].y}`;
      const push = (x: number, y: number) => {
        const lx = xs[xs.length - 1];
        const ly = ys[ys.length - 1];
        lens.push(lens[lens.length - 1] + Math.hypot(x - lx, y - ly));
        xs.push(x);
        ys.push(y);
      };
      const lineTo = (x: number, y: number) => {
        if (y <= ys[ys.length - 1] + 0.5) return;
        d += `L${x} ${y}`;
        push(x, y);
      };
      const curve = (x0: number, x1: number, y0: number, y1: number) => {
        const ym = (y0 + y1) / 2;
        d += `C${x0} ${ym} ${x1} ${ym} ${x1} ${y1}`;
        for (let i = 1; i <= 24; i++) {
          const t = i / 24;
          const u = 1 - t;
          const bx = u * u * u * x0 + 3 * u * u * t * x0 + 3 * u * t * t * x1 + t * t * t * x1;
          const by = u * u * u * y0 + 3 * u * u * t * ym + 3 * u * t * t * ym + t * t * t * y1;
          push(bx, by);
        }
      };
      const move = (x: number, yAt: number, yTo: number, span: number) => {
        const cx = xs[xs.length - 1];
        if (cx === x) return lineTo(x, yTo);
        const half = Math.max(24, Math.min(span / 2, yAt - ys[ys.length - 1] - 8, yTo - yAt));
        lineTo(cx, yAt - half);
        curve(cx, x, ys[ys.length - 1], yAt + half);
        lineTo(x, yTo);
      };

      for (let i = 1; i < stops.length; i++) move(stops[i].x, stops[i].top, stops[i].y, 150);
      if (end) move(end.x, end.y - 70, end.y, 90);

      const total = lens[lens.length - 1];
      const starts = copy.journey.chapters.map((c) => {
        const el = document.getElementById(c.id);
        return el ? el.getBoundingClientRect().top - mainRect.top : Infinity;
      });
      table.current = {
        len: Float32Array.from(lens),
        x: Float32Array.from(xs),
        y: Float32Array.from(ys),
        total,
        starts,
        top: mainRect.top + window.scrollY,
      };
      lastNode = -1;
      setGeo({ w, h, d, total, nodes: stops.map(({ x, y }) => ({ x, y })), end });
    };

    frameRef.current = frame;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 140);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(main);
    const raf = requestAnimationFrame(measure);
    window.addEventListener("scroll", frame, { passive: true });
    reduce.addEventListener("change", schedule);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener("scroll", frame);
      reduce.removeEventListener("change", schedule);
    };
  }, []);

  // After each geometry render, place the dash and the pulse for the current scroll position.
  useEffect(() => {
    if (!geo) return;
    frameRef.current();
  }, [geo]);

  if (!geo) return null;
  return (
    <div aria-hidden className="thread pointer-events-none absolute inset-0 z-[var(--z-content)] overflow-hidden">
      <svg width={geo.w} height={geo.h} className="absolute left-0 top-0" fill="none">
        <path d={geo.d} pathLength={geo.total} className="thread-base" />
        <path
          ref={trail}
          d={geo.d}
          pathLength={geo.total}
          className="thread-trail"
          strokeDasharray={`${geo.total} ${geo.total}`}
          strokeDashoffset={geo.total}
        />
        <path
          ref={comet}
          d={geo.d}
          pathLength={geo.total}
          className="thread-comet"
          strokeDasharray={`${COMET} ${geo.total + COMET}`}
          strokeDashoffset={COMET}
        />
        <g ref={dots}>
          {geo.nodes.map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r={2.5} data-y={n.y} data-state="next" className="thread-dot" />
          ))}
          {geo.end && <circle cx={geo.end.x} cy={geo.end.y} r={3.5} data-y={geo.end.y} data-state="next" className="thread-dot thread-end" />}
        </g>
        <g ref={pulse} className="thread-pulse" opacity={0}>
          <circle r={10} className="thread-halo" />
          <circle r={3} className="thread-core" />
        </g>
      </svg>
    </div>
  );
}
