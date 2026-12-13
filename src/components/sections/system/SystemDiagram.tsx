"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { dur, ease, prefersReducedMotion } from "@/lib/motion";
import { Check, X } from "@phosphor-icons/react";
import { copy } from "@/content";
import { edges, modules } from "@/content/system";
import type { EdgeId, ModuleId } from "@/content/types";
import { haptic, useDemoModules, useScenario } from "@/lib/stores";
import { moduleIcons as icons } from "./module-icons";
import { cn } from "@/lib/cn";

type Layout = {
  w: number;
  h: number;
  nodes: Record<ModuleId, [number, number]>;
  /** Tangent direction per edge: horizontal or vertical. */
  bend: Record<EdgeId, "h" | "v">;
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
};

function edgePath(layout: Layout, id: EdgeId): string {
  const [from, to] = id.split(">") as [ModuleId, ModuleId];
  const [x1, y1] = layout.nodes[from];
  const [x2, y2] = layout.nodes[to];
  if (layout.bend[id] === "h") {
    const mx = (x1 + x2) / 2;
    return `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  }
  const my = (y1 + y2) / 2;
  return `M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
}

/** A test order running through the visitor's system: modules in flow order, restarted per run. */
export type TestRun = { id: number; path: readonly ModuleId[]; /** ms between modules (default TEST_STEP_MS) */ step?: number };

/** Delay between modules while the test order flows. */
export const TEST_STEP_MS = 480;

type Props = { selected: readonly ModuleId[]; run: TestRun | null };

type VariantProps = Props & {
  layout: Layout;
  compact?: boolean;
  className?: string;
  openId: ModuleId | null;
  onTap: (id: ModuleId) => void;
};

function Variant({ layout, compact, selected, run, className, openId, onTap }: VariantProps) {
  const s = copy.system;
  const lit = (id: EdgeId) => {
    const [a, b] = id.split(">") as [ModuleId, ModuleId];
    return selected.includes(a) && selected.includes(b);
  };
  const inRun = (id: EdgeId) => {
    if (!run) return false;
    const [a, b] = id.split(">") as [ModuleId, ModuleId];
    return run.path.includes(a) && run.path.includes(b);
  };

  return (
    <div className={cn("relative w-full", className)} style={{ aspectRatio: `${layout.w} / ${layout.h}` }}>
      <svg aria-hidden viewBox={`0 0 ${layout.w} ${layout.h}`} className="absolute inset-0 h-full w-full overflow-visible">
        {edges.map((id) => (
          <path
            key={`b-${id}`}
            d={edgePath(layout, id)}
            pathLength={100}
            data-active={lit(id)}
            className={cn("beam-base beam-draw", !lit(id) && selected.length > 0 && "opacity-40")}
          />
        ))}
        {edges.map((id, i) => (
          <path
            key={`p-${id}-${inRun(id) ? run?.id : 0}`}
            d={edgePath(layout, id)}
            pathLength={100}
            data-active={lit(id) || selected.length === 0}
            className="beam-pulse"
            style={
              {
                "--beam-delay": inRun(id) ? "0s" : `${-(i * 0.53) % 2.6}s`,
                "--beam-dur": inRun(id) ? "1.1s" : selected.length === 0 ? "3.4s" : "2.2s",
              } as CSSProperties
            }
          />
        ))}
      </svg>
      <ul aria-label={s.diagramLabel}>
        {modules.map((id) => {
          const [x, y] = layout.nodes[id];
          const on = selected.includes(id);
          const isOpen = openId === id;
          const IconCmp = icons[id];
          const step = run ? run.path.indexOf(id) : -1;
          return (
            <li
              key={id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(x / layout.w) * 100}%`, top: `${(y / layout.h) * 100}%` }}
            >
              <button
                type="button"
                data-node={id}
                aria-pressed={on}
                onClick={() => onTap(id)}
                className={cn(
                  "relative flex min-h-11 items-center rounded-[var(--radius-panel)] border bg-raised text-left transition-[opacity,border-color,background-color,transform] duration-[var(--dur-micro)] ease-out active:scale-[0.97]",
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
                <span className="whitespace-nowrap">
                  <span className={cn("block font-medium text-fg", compact ? "text-[0.8rem]" : "text-step--1")}>
                    {s.modules[id].label}
                  </span>
                  {!compact && (
                    <span className="hidden text-[0.75rem] leading-tight text-subtle xl:block">{s.modules[id].detail}</span>
                  )}
                </span>
                {on && (
                  <span aria-hidden className="absolute -right-1.5 -top-1.5 grid size-4 place-items-center rounded-full bg-touch text-bg">
                    <Check size={10} weight="bold" />
                  </span>
                )}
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
    </div>
  );
}

/**
 * "Arma tu sistema": every module is a toggle button. Tapping adds it to (or removes it from) the
 * visitor's system, highlighted in amber, and shows what it does. The detail panel never covers a
 * node: on wide screens it docks in the empty lower-left corner of the map, on phones it expands
 * inline right below the map (never over it). Two layouts toggled with CSS (no hydration switch).
 */
export function SystemDiagram({ selected, run }: Props) {
  const s = copy.system;
  const [, toggle] = useDemoModules();
  const [openId, setOpenId] = useState<ModuleId | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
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

  const shared = { selected, run, openId, onTap };
  const included = openId ? selected.includes(openId) : false;
  return (
    <div ref={root} className="relative">
      <Variant {...shared} layout={wide} className="hidden sm:block" />
      <Variant {...shared} layout={narrow} compact className="sm:hidden" />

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
            <p className="font-display text-step-1 font-semibold text-fg">{s.modules[openId].label}</p>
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
