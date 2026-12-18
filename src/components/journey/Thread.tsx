"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/content";
import { chapterStore } from "@/lib/stores";
import { registerThread } from "@/lib/choreo";
import { DOT_OFFSET, PULSE_LINE, dur, ease, gsapEase, prefersReducedMotion, sec } from "@/lib/motion";
import { gsap } from "@/lib/gsap";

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

type Node = { x: number; y: number; id?: string };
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
  const rings = useRef<SVGGElement>(null);
  const hintRef = useRef<SVGGElement>(null);
  const frameRef = useRef<() => void>(() => {});
  const nodesRef = useRef<Node[]>([]);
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
      const probe = sy + vh * PULSE_LINE - t.top;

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
          // The pulse just reached a chapter dot on the way down: that dot lights (one soft ring).
          if (lastNode !== -1 && node > lastNode) ringAt(node);
          // The backdrop lights the constellation nearest to this chapter dot.
          const stop = nodesRef.current[node]?.id;
          if (lastNode !== -1 && stop) window.dispatchEvent(new CustomEvent("sx:chapter", { detail: stop }));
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

    const ringAt = (i: number) => {
      if (reduce.matches) return;
      const c = rings.current?.children[i] as SVGCircleElement | undefined;
      c?.animate(
        [
          { transform: "scale(0.4)", opacity: 0.9 },
          { transform: "scale(1.8)", opacity: 0 },
        ],
        { duration: dur.morph + 280, easing: ease.out },
      );
    };

    /** Length along the thread at a given y (y grows monotonically along the path). */
    const lengthAt = (yy: number) => {
      const t = table.current;
      if (!t) return 0;
      const { len, y } = t;
      if (yy <= y[0]) return 0;
      if (yy >= y[y.length - 1]) return t.total;
      let lo = 0;
      let hi = y.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (y[mid] <= yy) lo = mid;
        else hi = mid;
      }
      const k = y[hi] === y[lo] ? 0 : (yy - y[lo]) / (y[hi] - y[lo]);
      return len[lo] + (len[hi] - len[lo]) * k;
    };
    const pointAtLength = (l: number) => {
      const { len, x, y } = table.current!;
      let lo = 0;
      let hi = len.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (len[mid] <= l) lo = mid;
        else hi = mid;
      }
      const k = len[hi] === len[lo] ? 0 : (l - len[lo]) / (len[hi] - len[lo]);
      return { x: x[lo] + (x[hi] - x[lo]) * k, y: y[lo] + (y[hi] - y[lo]) * k };
    };
    const nodeIndex = (stop: string) => nodesRef.current.findIndex((n) => n.id === stop);

    // Other scenes hand off to the thread through this small API (see lib/choreo.ts).
    let hintTween: gsap.core.Tween | null = null;
    registerThread({
      point: (stop) => {
        const n = nodesRef.current[nodeIndex(stop)];
        const t = table.current;
        if (!n || !t) return null;
        return { x: n.x + main.getBoundingClientRect().left, y: n.y + t.top - window.scrollY };
      },
      ring: (stop) => {
        const i = nodeIndex(stop);
        if (i >= 0) ringAt(i);
      },
      hint: (from, to) => {
        const a = nodesRef.current[nodeIndex(from)];
        const b = nodesRef.current[nodeIndex(to)];
        const g = hintRef.current;
        if (!a || !b || !g || !table.current || prefersReducedMotion()) return;
        const l0 = lengthAt(a.y);
        const l1 = lengthAt(b.y);
        const state = { l: l0 };
        const place = () => {
          const p = pointAtLength(state.l);
          g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
        };
        // Retargetable: a new hint replaces the running one instead of queueing behind it.
        hintTween?.kill();
        place();
        gsap.set(g, { opacity: 1 });
        hintTween = gsap.to(state, {
          l: l1,
          duration: sec(Math.min(dur.settle + 400, Math.max(dur.flight, (l1 - l0) * 0.9))),
          ease: gsapEase.inOut,
          onUpdate: place,
          onComplete: () => {
            ringAt(nodeIndex(to));
            gsap.to(g, { opacity: 0, duration: sec(dur.micro), ease: gsapEase.out });
          },
        });
      },
    });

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

      const stops: { top: number; x: number; y: number; id: string }[] = [];
      STOPS.forEach((id, i) => {
        const el = document.getElementById(id);
        if (!el) return;
        const top = el.getBoundingClientRect().top - mainRect.top;
        let y: number;
        if (id === "inicio") {
          // The hero copy sits in a sticky stage: measure the heading inside the stage, not the page.
          const stage = el.firstElementChild as HTMLElement | null;
          const head = el.querySelector("h1");
          y = top + (stage && head ? head.getBoundingClientRect().top - stage.getBoundingClientRect().top : 120) + DOT_OFFSET;
        } else {
          y = top + parseFloat(getComputedStyle(el).paddingTop) + DOT_OFFSET;
        }
        stops.push({ top, x: isWide && i % 2 === 1 ? xr : xl, y, id });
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
      const nodes = stops.map(({ x, y, id }) => ({ x, y, id }));
      nodesRef.current = nodes;
      setGeo({ w, h, d, total, nodes, end });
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
      registerThread(null);
      hintTween?.kill();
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
        <g ref={rings}>
          {geo.nodes.map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r={8} className="thread-ring" opacity={0} />
          ))}
        </g>
        <g ref={hintRef} className="thread-pulse" opacity={0}>
          <circle r={9} className="thread-halo" />
          <circle r={2.5} className="thread-core" />
        </g>
        <g ref={pulse} className="thread-pulse" opacity={0}>
          <circle r={10} className="thread-halo" />
          <circle r={3} className="thread-core" />
        </g>
      </svg>
    </div>
  );
}
