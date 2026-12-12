"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Icon } from "@phosphor-icons/react";
import {
  AddressBook,
  ChartBar,
  Funnel,
  Lightning,
  Package,
  Check,
  Wallet,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import { copy } from "@/content";
import { edges, modules } from "@/content/system";
import type { EdgeId, ModuleId } from "@/content/types";
import { useDemoModules } from "@/lib/stores";
import { cn } from "@/lib/cn";
import { BookingButton } from "@/components/booking/BookingButton";

const icons: Record<ModuleId, Icon> = {
  whatsapp: WhatsappLogo,
  leads: Funnel,
  crm: AddressBook,
  inventario: Package,
  finanzas: Wallet,
  automatizaciones: Lightning,
  reportes: ChartBar,
};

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
    whatsapp: [95, 170],
    leads: [300, 170],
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
  h: 600,
  nodes: {
    whatsapp: [88, 50],
    leads: [272, 50],
    automatizaciones: [88, 205],
    crm: [272, 205],
    inventario: [88, 365],
    finanzas: [272, 365],
    reportes: [180, 540],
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

type Props = { activeModules: ModuleId[]; activeEdges: EdgeId[]; all: boolean };

type VariantProps = Props & {
  layout: Layout;
  name: "wide" | "narrow";
  compact?: boolean;
  className?: string;
  openId: ModuleId | null;
  onToggle: (id: ModuleId) => void;
  onClose: (returnFocus: boolean) => void;
};

const PANEL_W = "min(18rem, 100%)";

function Variant({ layout, name, compact, activeModules, activeEdges, all, className, openId, onToggle, onClose }: VariantProps) {
  const s = copy.system;
  const [included, toggleIncluded] = useDemoModules();
  const panelId = `modulo-${name}`;
  const open = openId ? { id: openId, x: layout.nodes[openId][0] / layout.w, y: layout.nodes[openId][1] / layout.h } : null;
  const below = open ? open.y < 0.55 : true;

  return (
    <div className={cn("relative w-full", className)} style={{ aspectRatio: `${layout.w} / ${layout.h}` }}>
      <svg aria-hidden viewBox={`0 0 ${layout.w} ${layout.h}`} className="absolute inset-0 h-full w-full overflow-visible">
        {edges.map((id) => {
          const d = edgePath(layout, id);
          const on = activeEdges.includes(id);
          const touchesOpen = openId !== null && id.split(">").includes(openId);
          return (
            <path
              key={`b-${id}`}
              d={d}
              pathLength={100}
              data-active={on || touchesOpen}
              className={cn("beam-base beam-draw", !on && !all && !touchesOpen && "opacity-40")}
            />
          );
        })}
        {edges.map((id, i) => {
          const on = activeEdges.includes(id) || (openId !== null && id.split(">").includes(openId));
          return (
            <path
              key={`p-${id}`}
              d={edgePath(layout, id)}
              pathLength={100}
              data-active={on}
              className="beam-pulse"
              style={
                {
                  "--beam-delay": `${-(i * 0.53) % 2.6}s`,
                  "--beam-dur": all ? "3.4s" : "2.2s",
                } as CSSProperties
              }
            />
          );
        })}
      </svg>
      <ul aria-label={s.diagramLabel}>
        {modules.map((id) => {
          const [x, y] = layout.nodes[id];
          const on = activeModules.includes(id) || openId === id;
          const isOpen = openId === id;
          const IconCmp = icons[id];
          return (
            <li
              key={id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(x / layout.w) * 100}%`, top: `${(y / layout.h) * 100}%` }}
            >
              <button
                type="button"
                data-node={id}
                aria-expanded={isOpen}
                aria-controls={isOpen ? panelId : undefined}
                onClick={() => onToggle(id)}
                className={cn(
                  "relative flex min-h-11 items-center rounded-[var(--radius-panel)] border bg-raised text-left transition-[opacity,border-color,background-color,transform] duration-300 active:scale-[0.97]",
                  "hover:border-accent/80 hover:opacity-100",
                  compact ? "gap-1.5 px-2.5 py-2" : "gap-2.5 px-3.5 py-2.5",
                  on ? "border-accent/70 opacity-100" : "border-line-strong opacity-60",
                  all && "border-n-8 opacity-100",
                  isOpen && "border-accent bg-hover",
                )}
              >
                <IconCmp
                  aria-hidden
                  size={compact ? 15 : 18}
                  weight="regular"
                  className={cn("shrink-0 transition-colors duration-300", (on && !all) || isOpen ? "text-accent" : "text-subtle")}
                />
                <span className="whitespace-nowrap">
                  <span className={cn("block font-medium text-fg", compact ? "text-[0.8rem]" : "text-step--1")}>
                    {s.modules[id].label}
                  </span>
                  {!compact && (
                    <span className="hidden text-[0.75rem] leading-tight text-subtle xl:block">{s.modules[id].detail}</span>
                  )}
                </span>
                {included.includes(id) && (
                  <span className="absolute -right-1.5 -top-1.5 grid size-4 place-items-center rounded-full bg-accent text-bg">
                    <Check aria-hidden size={10} weight="bold" />
                    <span className="sr-only">{s.panel.include}</span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {open && (
        <div
          key={open.id}
          id={panelId}
          role="region"
          aria-label={s.modules[open.id].label}
          onKeyDown={(e) => e.key === "Escape" && onClose(true)}
          className="node-panel absolute z-[var(--z-content)] rounded-[var(--radius-panel)] border border-accent/60 bg-raised p-5 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.7)]"
          style={
            {
              width: PANEL_W,
              left: `clamp(0px, calc(${open.x * 100}% - ${PANEL_W} / 2), calc(100% - ${PANEL_W}))`,
              ...(below ? { top: `calc(${open.y * 100}% + 30px)` } : { bottom: `calc(${(1 - open.y) * 100}% + 30px)` }),
              ["--panel-origin" as string]: below ? "top center" : "bottom center",
            } as CSSProperties
          }
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-display text-step-1 font-semibold text-fg">{s.modules[open.id].label}</p>
            <button
              type="button"
              onClick={() => onClose(true)}
              aria-label={s.panel.close}
              className="-mr-3 -mt-3 grid size-11 shrink-0 place-items-center rounded-[var(--radius-control)] text-muted hover:text-fg"
            >
              <X aria-hidden size={18} />
            </button>
          </div>
          <p className="mt-3 text-step--2 font-semibold uppercase tracking-[0.08em] text-subtle">{s.panel.does}</p>
          <p className="mt-1 text-step--1 text-text">{s.modules[open.id].does}</p>
          <p className="mt-4 text-step--2 font-semibold uppercase tracking-[0.08em] text-subtle">{s.panel.example}</p>
          <p className="mt-1 text-step--1 text-muted">{s.modules[open.id].example}</p>
          <button
            type="button"
            role="switch"
            aria-checked={included.includes(open.id)}
            onClick={() => toggleIncluded(open.id)}
            className="mt-5 flex min-h-11 w-full items-center justify-between gap-3 rounded-[var(--radius-control)] border border-line-strong px-3.5 py-2 text-step--1 font-medium text-fg transition-colors hover:border-accent/70"
          >
            {s.panel.include}
            <span
              aria-hidden
              className={cn(
                "relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200",
                included.includes(open.id) ? "bg-action" : "bg-n-6",
              )}
            >
              <span
                className={cn(
                  "absolute top-1 size-4 rounded-full bg-fg transition-[left] duration-200 ease-[var(--ease-out-strong)]",
                  included.includes(open.id) ? "left-5" : "left-1",
                )}
              />
            </span>
          </button>
          {included.includes(open.id) && (
            <BookingButton className="mt-3 w-full starting:opacity-0 transition-opacity duration-200" />
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Two layouts toggled with CSS (no hydration switch). Each module is a button that opens a small
 * panel: what it does, an example and an "Incluir en mi demo" switch that feeds the booking flow.
 */
export function SystemDiagram(props: Props) {
  const [openId, setOpenId] = useState<ModuleId | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // Tap or click outside the diagram closes the panel.
  useEffect(() => {
    if (!openId) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [openId]);

  const onClose = (returnFocus: boolean) => {
    const id = openId;
    setOpenId(null);
    if (returnFocus && id) {
      requestAnimationFrame(() => {
        const btns = root.current?.querySelectorAll<HTMLElement>(`[data-node="${id}"]`);
        btns?.forEach((b) => b.offsetParent !== null && b.focus());
      });
    }
  };

  const shared = { ...props, openId, onToggle: (id: ModuleId) => setOpenId((cur) => (cur === id ? null : id)), onClose };
  return (
    <div ref={root} className="relative">
      <Variant {...shared} name="wide" layout={wide} className="hidden sm:block" />
      <Variant {...shared} name="narrow" layout={narrow} compact className="sm:hidden" />
    </div>
  );
}
