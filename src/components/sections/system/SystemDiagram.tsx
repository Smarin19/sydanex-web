"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { dur, ease, prefersReducedMotion } from "@/lib/motion";
import { Check, X } from "@phosphor-icons/react";
import { copy } from "@/content";
import { edges, modules } from "@/content/system";
import type { EdgeId, ModuleId } from "@/content/types";
import { haptic, motionPausedStore, useDemoModules, useScenario } from "@/lib/stores";
import { moduleIcons as icons } from "./module-icons";
import { cn } from "@/lib/cn";

type Layout = {
  w: number;
  h: number;
  nodes: Record<ModuleId, [number, number]>;
  /** Tangent direction per edge: horizontal or vertical. */
  bend: Record<EdgeId, "h" | "v">;
  /** Approximate half size of a node button, in viewBox units (times a pulse enters a node). */
  hit: [number, number];
};

/** Desktop: data flows left to right, with Automatizaciones feeding the system from below. */
const wide: Layout = {
  w: 1000,
  h: 600,
  nodes: {
    whatsapp: [80, 170],
    leads: [338, 170],
    crm: [500, 290],
    inventario: [705, 170],
    finanzas: [705, 410],
    reportes: [905, 290],
    automatizaciones: [500, 515],
  },
  bend: {
    "whatsapp>leads": "h",
    "leads>crm": "h",
    "crm>inventario": "h",
    "crm>finanzas": "h",
    "inventario>reportes": "h",
    "finanzas>reportes": "h",
    "automatizaciones>whatsapp": "v",
    "automatizaciones>crm": "v",
    "automatizaciones>inventario": "v",
    "automatizaciones>finanzas": "h",
  } as Record<EdgeId, "h" | "v">,
  hit: [110, 34],
};

/** Mobile: the same system folded into two columns, flowing downward. */
const narrow: Layout = {
  w: 360,
  h: 540,
  nodes: {
    whatsapp: [88, 46],
    leads: [272, 46],
    automatizaciones: [88, 186],
    crm: [272, 186],
    inventario: [88, 332],
    finanzas: [272, 332],
    reportes: [180, 492],
  },
  bend: {
    "whatsapp>leads": "h",
    "leads>crm": "v",
    "crm>inventario": "v",
    "crm>finanzas": "v",
    "inventario>reportes": "v",
    "finanzas>reportes": "v",
    "automatizaciones>whatsapp": "v",
    "automatizaciones>crm": "h",
    "automatizaciones>inventario": "v",
    "automatizaciones>finanzas": "v",
  } as Record<EdgeId, "h" | "v">,
  hit: [58, 22],
};

type Pt = [number, number];

/** The cubic of an edge: start, two control points, end. */
function edgeCurve(layout: Layout, id: EdgeId): [Pt, Pt, Pt, Pt] {
  const [from, to] = id.split(">") as [ModuleId, ModuleId];
  const [x1, y1] = layout.nodes[from];
  const [x2, y2] = layout.nodes[to];
  if (layout.bend[id] === "h") {
    const mx = (x1 + x2) / 2;
    return [[x1, y1], [mx, y1], [mx, y2], [x2, y2]];
  }
  const my = (y1 + y2) / 2;
  return [[x1, y1], [x1, my], [x2, my], [x2, y2]];
}

function edgePath(layout: Layout, id: EdgeId): string {
  const [a, b, c, d] = edgeCurve(layout, id);
  return `M${a[0]} ${a[1]}C${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`;
}

/**
 * Where the cable meets a node, as a fraction of the edge's length: where it enters the end node,
 * or (`atStart`) where it leaves the start node. Times the spark to the moment a pulse reaches it.
 */
function nodeContact(layout: Layout, id: EdgeId, atStart: boolean): number {
  const [p0, p1, p2, p3] = edgeCurve(layout, id);
  const [hw, hh] = layout.hit;
  const box = atStart ? p0 : p3;
  const N = 48;
  const pts: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const u = 1 - t;
    const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    pts.push([k[0] * p0[0] + k[1] * p1[0] + k[2] * p2[0] + k[3] * p3[0], k[0] * p0[1] + k[1] * p1[1] + k[2] * p2[1] + k[3] * p3[1]]);
  }
  const len = [0];
  for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const inside = (q: Pt) => Math.abs(q[0] - box[0]) <= hw && Math.abs(q[1] - box[1]) <= hh;
  let at = atStart ? 0 : N;
  if (atStart) while (at < N && inside(pts[at + 1])) at++;
  else while (at > 0 && inside(pts[at - 1])) at--;
  return len[at] / len[N];
}

/** A pulse's dash length, in pathLength units (matches .beam-pulse). */
const DASH = 7;
/** The stretch where a spark shows, so it peaks right as its pulse arrives (matches @keyframes spark-ring). */
const SPARK_LEAD = 0.03;

/** A test order running through the visitor's system: modules in flow order, restarted per run. */
export type TestRun = { id: number; path: readonly ModuleId[]; /** ms between modules (default TEST_STEP_MS) */ step?: number };

/** Delay between modules while the test order flows. */
export const TEST_STEP_MS = 480;

type Props = {
  selected: readonly ModuleId[];
  run: TestRun | null;
  /** The module that solves the pain the visitor picked: ringed in cyan. */
  focus?: ModuleId | null;
  /** A pick to explain: the camera pushes in on this module, holds, and pulls back (new id = new push). */
  zoom?: { id: number; module: ModuleId } | null;
};

type VariantProps = Props & {
  layout: Layout;
  compact?: boolean;
  className?: string;
  openId: ModuleId | null;
  onTap: (id: ModuleId) => void;
};

/** Spark particle offsets (px): three glints flying off the node. */
const GLINTS = [
  { x: "18%", y: "0%", dx: "-10px", dy: "-12px" },
  { x: "100%", y: "40%", dx: "14px", dy: "-6px" },
  { x: "62%", y: "100%", dx: "6px", dy: "13px" },
] as const;

function Variant({ layout, compact, selected, run, focus, className, openId, onTap }: VariantProps) {
  const s = copy.system;
  const gid = `g${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const lit = (id: EdgeId) => {
    const [a, b] = id.split(">") as [ModuleId, ModuleId];
    return selected.includes(a) && selected.includes(b);
  };
  const inRun = (id: EdgeId) => {
    if (!run) return false;
    const [a, b] = id.split(">") as [ModuleId, ModuleId];
    return run.path.includes(a) && run.path.includes(b);
  };

  /**
   * Every edge always carries a travelling light (cyan to blue to violet across the map), staggered
   * so the system never looks idle. Edges of the focused module run faster and flow out of it toward
   * its connections; a test order runs its path fastest. Each pulse sparks the node it reaches.
   */
  const flows = edges.map((id, i) => {
    const [a, b] = id.split(">") as [ModuleId, ModuleId];
    const running = inRun(id);
    const hot = !running && focus != null && (a === focus || b === focus);
    const on = lit(id) || selected.length === 0;
    const dur = running ? 1.1 : hot ? 1.4 : selected.length === 0 ? 3.4 : 2.2;
    const delay = running ? 0 : -((i * 0.53) % dur);
    const reverse = hot && b === focus;
    // The moment (fraction of a cycle) the pulse's leading edge reaches the node it travels to.
    const arrive = reverse ? 1 - nodeContact(layout, id, true) : nodeContact(layout, id, false) - DASH / 100;
    return {
      id,
      key: `${id}-${running ? run?.id : 0}-${hot ? "h" : reverse ? "r" : "n"}`,
      to: reverse ? a : b,
      running,
      hot,
      on,
      dim: !on && !hot && !running,
      reverse,
      dur,
      delay,
      sparkDelay: delay + (arrive - SPARK_LEAD) * dur,
    };
  });
  const timing = (dur: number, delay: number) =>
    ({ "--beam-dur": `${dur}s`, "--beam-delay": `${delay.toFixed(3)}s` }) as CSSProperties;

  return (
    <div className={cn("map-plane relative w-full", className)} style={{ aspectRatio: `${layout.w} / ${layout.h}` }}>
      <svg aria-hidden viewBox={`0 0 ${layout.w} ${layout.h}`} className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`${gid}-glow`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={layout.w} y2={layout.h}>
            <stop offset="0" stopColor="#00d1ff" />
            <stop offset="0.55" stopColor="#1e5bff" />
            <stop offset="1" stopColor="#7a27ff" />
          </linearGradient>
          <linearGradient id={`${gid}-pulse`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={layout.w} y2={layout.h}>
            <stop offset="0" stopColor="#8ff0ff" />
            <stop offset="0.55" stopColor="#6f9bff" />
            <stop offset="1" stopColor="#b98cff" />
          </linearGradient>
        </defs>
        {/* The cable: a soft brand-gradient glow under a thin line. Static, also with reduced motion. */}
        {edges.map((id) => (
          <path
            key={`g-${id}`}
            d={edgePath(layout, id)}
            pathLength={100}
            data-active={lit(id) || selected.length === 0}
            stroke={`url(#${gid}-glow)`}
            className="beam-glow beam-draw"
          />
        ))}
        {edges.map((id) => (
          <path
            key={`b-${id}`}
            d={edgePath(layout, id)}
            pathLength={100}
            data-active={lit(id)}
            className={cn("beam-base beam-draw", !lit(id) && selected.length > 0 && "opacity-40")}
          />
        ))}
        {flows.map((f) => (
          <g
            key={`p-${f.key}`}
            className="beam-flow"
            data-active={f.on || f.hot || f.running}
            data-dim={f.dim || undefined}
            data-hot={f.hot || f.running || undefined}
            data-reverse={f.reverse || undefined}
            style={timing(f.dur, f.delay)}
          >
            <path d={edgePath(layout, f.id)} pathLength={100} stroke={`url(#${gid}-pulse)`} className="beam-pulse beam-tail" />
            <path d={edgePath(layout, f.id)} pathLength={100} stroke={`url(#${gid}-pulse)`} className="beam-pulse beam-halo" />
            <path d={edgePath(layout, f.id)} pathLength={100} stroke={`url(#${gid}-pulse)`} className="beam-pulse" />
          </g>
        ))}
      </svg>
      <ul aria-label={s.diagramLabel} className="map-nodes">
        {modules.map((id) => {
          const [x, y] = layout.nodes[id];
          const on = selected.includes(id);
          const isOpen = openId === id;
          const IconCmp = icons[id];
          const step = run ? run.path.indexOf(id) : -1;
          // Spark colour follows the cable's gradient at this node.
          const mix = Math.round(((x / layout.w + y / layout.h) / 2) * 100);
          return (
            <li
              key={id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={
                {
                  left: `${(x / layout.w) * 100}%`,
                  top: `${(y / layout.h) * 100}%`,
                  "--spark": `color-mix(in oklab, #00d1ff, #9a5bff ${mix}%)`,
                } as CSSProperties
              }
            >
              <button
                type="button"
                data-node={id}
                data-focus={focus === id || undefined}
                aria-pressed={on}
                onClick={() => onTap(id)}
                className={cn(
                  "node-tile relative flex min-h-11 items-center rounded-[var(--radius-panel)] border bg-raised text-left transition-[opacity,border-color,background-color,transform] duration-[var(--dur-micro)] ease-out active:scale-[0.97]",
                  "hover:border-n-9 hover:opacity-100",
                  compact ? "gap-1.5 px-2.5 py-2" : "gap-2.5 px-3.5 py-2.5",
                  on ? "border-touch/80 opacity-100" : selected.length > 0 ? "border-line-strong opacity-65" : "border-n-8",
                  isOpen && "bg-hover",
                )}
              >
                <IconCmp
                  aria-hidden
                  size={compact ? 15 : 18}
                  weight={on ? "fill" : "regular"}
                  className={cn("shrink-0 transition-colors duration-[var(--dur-panel)]", on ? "text-touch" : "text-subtle")}
                />
                <span>
                  <span className={cn("block whitespace-nowrap font-medium text-fg", compact ? "text-[0.8rem]" : "text-step--1")}>
                    {s.modules[id].label}
                  </span>
                  {/* The plain meaning (wide maps only; smaller maps show it in the panel below). */}
                  {!compact && (
                    <span className="hidden w-max max-w-[8rem] text-[0.75rem] leading-tight text-subtle xl:block">{s.modules[id].detail}</span>
                  )}
                </span>
                {on && (
                  <span aria-hidden className="absolute -right-1.5 -top-1.5 grid size-4 place-items-center rounded-full bg-touch text-bg">
                    <Check size={10} weight="bold" />
                  </span>
                )}
                {flows
                  .filter((f) => f.to === id && !f.dim)
                  .map((f) => (
                    <span key={`s-${f.key}`} aria-hidden className="node-spark" data-hot={f.hot || f.running || undefined} style={timing(f.dur, f.sparkDelay)}>
                      <span className="node-spark-ring" />
                      {GLINTS.map((g) => (
                        <span
                          key={g.x}
                          className="node-spark-glint"
                          style={{ left: g.x, top: g.y, "--gx": g.dx, "--gy": g.dy } as CSSProperties}
                        />
                      ))}
                    </span>
                  ))}
                {step >= 0 && (
                  <span
                    key={run?.id}
                    aria-hidden
                    className="node-hit"
                    style={{ "--hit-delay": `${step * (run?.step ?? TEST_STEP_MS)}ms` } as CSSProperties}
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {/* The camera starts close on WhatsApp with a message arriving (decorative, scroll-linked). */}
      <span
        aria-hidden
        className="map-cam-msg"
        style={{ left: `${(layout.nodes.whatsapp[0] / layout.w) * 100}%`, top: `${(layout.nodes.whatsapp[1] / layout.h) * 100}%` }}
      >
        {s.cameraMessage}
      </span>
    </div>
  );
}

/**
 * "Arma tu sistema": every module is a toggle button. Tapping adds it to (or removes it from) the
 * visitor's system, highlighted in amber, and shows what it does. The detail panel never covers a
 * node: on wide screens it docks in the empty lower-left corner of the map, on phones it expands
 * inline right below the map (never over it). Two layouts toggled with CSS (no hydration switch).
 */
export function SystemDiagram({ selected, run, focus = null, zoom = null }: Props) {
  const s = copy.system;
  const [, toggle] = useDemoModules();
  const [openId, setOpenId] = useState<ModuleId | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const push = useRef<Animation | null>(null);

  /*
   * Explain a pick like a person with a screen: push in on the module that solves the pain, hold while
   * it rings, then pull back so its connections show. WAAPI on one wrapper (transform only), on the
   * shared curves. Interruptible: a new pick starts from wherever the camera is. Skipped when the map
   * is mostly off screen, with reduced motion and with "Pausar movimiento".
   */
  useEffect(() => {
    const el = lens.current;
    if (!zoom || !el || prefersReducedMotion() || motionPausedStore.get()) return;
    const r = el.getBoundingClientRect();
    const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    if (visible < r.height * 0.6) return;
    const layout = window.matchMedia("(min-width: 40rem)").matches ? wide : narrow;
    const [x, y] = layout.nodes[zoom.module];
    const px = x / layout.w;
    const py = y / layout.h;
    // Bring the module most of the way to the centre while scaling around it.
    const close = `translate(${((0.5 - px) * 55).toFixed(2)}%, ${((0.5 - py) * 55).toFixed(2)}%) scale(1.42)`;
    const from = getComputedStyle(el).transform;
    push.current?.cancel();
    el.style.transformOrigin = `${(px * 100).toFixed(2)}% ${(py * 100).toFixed(2)}%`;
    const inMs = dur.flight;
    const hold = 900;
    const outMs = dur.reveal;
    const total = inMs + hold + outMs;
    push.current = el.animate(
      [
        { transform: from === "none" ? "none" : from, easing: ease.inOut },
        { transform: close, offset: inMs / total },
        { transform: close, offset: (inMs + hold) / total, easing: ease.inOut },
        { transform: "none" },
      ],
      { duration: total },
    );
  }, [zoom]);
  useEffect(() => () => push.current?.cancel(), []);
  const { scenario } = useScenario();

  /** The visible button for a module (one per layout; only one layout is displayed). */
  const nodeButton = (id: ModuleId) =>
    [...(root.current?.querySelectorAll<HTMLElement>(`[data-node="${id}"]`) ?? [])].find((b) => b.offsetParent !== null);

  // The panel grows out of the node that opened it (transform-origin at the node, in panel space).
  useLayoutEffect(() => {
    const p = panel.current;
    const b = openId ? nodeButton(openId) : undefined;
    if (!p || !b) return;
    const pr = p.getBoundingClientRect();
    const br = b.getBoundingClientRect();
    p.style.setProperty("--panel-origin", `${br.left + br.width / 2 - pr.left}px ${br.top + br.height / 2 - pr.top}px`);
  }, [openId]);

  // Tap or click outside the diagram closes the panel; Escape too.
  useEffect(() => {
    if (!openId) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) close(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close(true);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  });

  /** Closes back into its node (faster than it opened); a tap on another node mid-close wins. */
  function close(returnFocus: boolean) {
    const id = openId;
    if (!id) return;
    const finish = () => {
      setOpenId((cur) => (cur === id ? null : cur));
      if (returnFocus) requestAnimationFrame(() => nodeButton(id)?.focus());
    };
    const p = panel.current;
    if (!p || prefersReducedMotion()) return finish();
    p.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: "scale(0.94)" },
      ],
      { duration: dur.exit, easing: ease.out, fill: "forwards" },
    ).finished.then(finish, finish);
  }

  const onTap = (id: ModuleId) => {
    haptic();
    toggle(id);
    setOpenId(id);
  };

  // Draw the cable in on first sight; run the pulses only while the map is on screen.
  const [seen, setSeen] = useState(false);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setLive(e.isIntersecting);
      if (e.isIntersecting) setSeen(true);
    }, { threshold: 0.12 });
    io.observe(el);

    // Depth: the module tiles float above the cable plane, and the plane leans gently toward a fine
    // pointer (lerped in rAF, transform only). Off with reduced motion or "Pausar movimiento".
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let raf = 0;
    const cur = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const tick = () => {
      cur.x += (target.x - cur.x) * 0.1;
      cur.y += (target.y - cur.y) * 0.1;
      el.style.setProperty("--map-rx", `${cur.y.toFixed(3)}deg`);
      el.style.setProperty("--map-ry", `${cur.x.toFixed(3)}deg`);
      raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.01 ? requestAnimationFrame(tick) : 0;
    };
    const aim = (x: number, y: number) => {
      target.x = x;
      target.y = y;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (motionPausedStore.get() || prefersReducedMotion()) return aim(0, 0);
      const r = el.getBoundingClientRect();
      aim(((e.clientX - r.left) / r.width - 0.5) * 6, -((e.clientY - r.top) / r.height - 0.5) * 5);
    };
    const onLeave = () => aim(0, 0);
    if (fine) {
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
    }
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const shared = { selected, run, focus, openId, onTap };
  const included = openId ? selected.includes(openId) : false;
  return (
    <div ref={root} className="system-map relative" data-visible={seen} data-live={live || undefined}>
      {/* Camera: clip > scroll pull-back (CSS view timeline) > pick push-in (WAAPI) > the map. */}
      <div className="map-camera-clip">
        <div className="map-camera">
          <div ref={lens} className="map-lens">
            <Variant {...shared} layout={wide} className="hidden sm:block" />
            <Variant {...shared} layout={narrow} compact className="sm:hidden" />
          </div>
        </div>
      </div>

      {openId && (
        <div
          key={openId}
          ref={panel}
          id="modulo-detalle"
          role="region"
          aria-label={s.modules[openId].label}
          aria-live="polite"
          className={cn(
            "node-panel z-[var(--z-menu)] rounded-[var(--radius-panel)] border border-touch/50 bg-raised p-4 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.75)] sm:p-5",
            "relative mt-4 sm:absolute sm:mt-0 sm:left-0 sm:top-[58%] sm:w-[min(18rem,36%)]",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-step-1 font-semibold text-fg">{s.modules[openId].label}</p>
              <p className="mt-0.5 text-step--1 font-medium text-text">{s.modules[openId].detail}</p>
            </div>
            <button
              type="button"
              onClick={() => close(true)}
              aria-label={s.panel.close}
              className="-mr-3 -mt-3 grid size-11 shrink-0 place-items-center rounded-[var(--radius-control)] text-muted hover:text-fg"
            >
              <X aria-hidden size={18} />
            </button>
          </div>
          <p className="mt-1.5 text-step--1 text-text">{s.modules[openId].does}</p>
          <p className="mt-2 text-step--1 text-muted">
            <span className="font-semibold text-subtle">{s.panel.example}: </span>
            {scenario.examples[openId] ?? s.modules[openId].example}
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={included}
            onClick={() => {
              haptic();
              toggle(openId);
            }}
            className="mt-4 flex min-h-11 w-full items-center justify-between gap-3 rounded-[var(--radius-control)] border border-line-strong px-3.5 py-2 text-step--1 font-medium text-fg transition-colors hover:border-touch/70"
          >
            {s.panel.include}
            <span
              aria-hidden
              className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors duration-[var(--dur-micro)]", included ? "bg-touch" : "bg-n-6")}
            >
              <span
                className={cn(
                  "absolute top-1 size-4 rounded-full transition-[left] duration-[var(--dur-micro)] ease-out",
                  included ? "left-5 bg-bg" : "left-1 bg-fg",
                )}
              />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
