import type { CSSProperties } from "react";
import type { Icon } from "@phosphor-icons/react";
import {
  AddressBook,
  ChartBar,
  Funnel,
  Lightning,
  Package,
  Wallet,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { copy } from "@/content";
import { edges, modules } from "@/content/system";
import type { EdgeId, ModuleId } from "@/content/types";
import { cn } from "@/lib/cn";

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

function Variant({ layout, compact, activeModules, activeEdges, all, className }: Props & {
  layout: Layout;
  compact?: boolean;
  className?: string;
}) {
  const mods = copy.system.modules;
  return (
    <div
      aria-hidden
      className={cn("relative w-full", className)}
      style={{ aspectRatio: `${layout.w} / ${layout.h}` }}
    >
      <svg viewBox={`0 0 ${layout.w} ${layout.h}`} className="absolute inset-0 h-full w-full overflow-visible">
        {edges.map((id) => {
          const d = edgePath(layout, id);
          const on = activeEdges.includes(id);
          return (
            <path
              key={`b-${id}`}
              d={d}
              pathLength={100}
              data-active={on}
              className={cn("beam-base beam-draw", !on && !all && "opacity-40")}
            />
          );
        })}
        {edges.map((id, i) => {
          const on = activeEdges.includes(id);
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
      {modules.map((id) => {
        const [x, y] = layout.nodes[id];
        const on = activeModules.includes(id);
        const IconCmp = icons[id];
        return (
          <div
            key={id}
            className={cn(
              "absolute flex -translate-x-1/2 -translate-y-1/2 items-center rounded-[var(--radius-panel)] border bg-raised transition-[opacity,border-color,background-color] duration-300",
              compact ? "gap-1.5 px-2.5 py-2" : "gap-2.5 px-3.5 py-2.5",
              on ? "border-accent/70 opacity-100" : "border-line-strong opacity-45",
              all && "border-n-8 opacity-100",
            )}
            style={{ left: `${(x / layout.w) * 100}%`, top: `${(y / layout.h) * 100}%` }}
          >
            <IconCmp
              size={compact ? 15 : 18}
              weight="regular"
              className={cn("shrink-0 transition-colors duration-300", on && !all ? "text-accent" : "text-subtle")}
            />
            <span className="whitespace-nowrap">
              <span className={cn("block font-medium text-fg", compact ? "text-[0.78rem]" : "text-step--1")}>
                {mods[id].label}
              </span>
              {!compact && (
                <span className="hidden text-[0.75rem] leading-tight text-subtle xl:block">{mods[id].detail}</span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Two layouts toggled with CSS (no hydration switch). Decorative: the panel carries the same info as text. */
export function SystemDiagram(props: Props) {
  return (
    <div className="relative">
      <Variant {...props} layout={wide} className="hidden sm:block" />
      <Variant {...props} layout={narrow} compact className="sm:hidden" />
    </div>
  );
}
