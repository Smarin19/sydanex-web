import type { ModuleId, ScenarioId } from "./types";

/**
 * "Mira el cambio": one illustrative business day, told twice. Numbers are invented for the example
 * and the UI labels them "Ejemplo ilustrativo". Copy for each event lives in es.ts (demo.events).
 */
export type SimEventId = "pedido" | "stock" | "agotado" | "cierre";

/** Modules shown in the "Con SYDANEX" world, in flow order (every event path is a contiguous run). */
export const simNodes = ["whatsapp", "crm", "inventario", "finanzas", "reportes"] as const satisfies readonly ModuleId[];
export type SimNode = (typeof simNodes)[number];

export type SimDelta = {
  /** Minutes until the customer gets an answer (chat events only). */
  response?: number;
  /** Orders lost that day. */
  lost: number;
  /** Hours spent copying data into Excel or a notebook. */
  hours: number;
  /** Sales that end up recorded somewhere useful, in COP. */
  sales: number;
};

export type SimEvent = {
  id: SimEventId;
  /** Modules the event flows through in the "Con SYDANEX" world, in order. */
  path: readonly SimNode[];
  before: SimDelta;
  after: SimDelta;
};

export const simEvents: readonly SimEvent[] = [
  {
    id: "pedido",
    path: ["whatsapp", "crm", "inventario", "finanzas"],
    before: { response: 47, lost: 0, hours: 0.5, sales: 0 },
    after: { response: 1, lost: 0, hours: 0, sales: 480000 },
  },
  {
    id: "stock",
    path: ["whatsapp", "crm", "inventario"],
    before: { response: 95, lost: 1, hours: 0, sales: 0 },
    after: { response: 1, lost: 0, hours: 0, sales: 320000 },
  },
  {
    id: "agotado",
    path: ["inventario", "finanzas", "reportes"],
    before: { lost: 1, hours: 0.5, sales: 0 },
    after: { lost: 0, hours: 0, sales: 0 },
  },
  {
    id: "cierre",
    path: ["finanzas", "reportes"],
    before: { lost: 0, hours: 2, sales: 480000 },
    after: { lost: 0, hours: 0, sales: 0 },
  },
];

export type SimTotals = { response: number | null; lost: number; hours: number; sales: number };

/**
 * Example sales per scenario: [order of the morning, sale saved by answering on time]. The morning
 * order is the only sale "sin sistema" still records (in the notebook, at closing time).
 */
export const scenarioSales: Record<ScenarioId, readonly [number, number]> = {
  distribuidora: [480000, 320000],
  tienda: [189000, 142000],
  restaurante: [72000, 180000],
  servicios: [150000, 450000],
  fabrica: [1200000, 880000],
};

function salesFor(e: SimEvent, world: "before" | "after", scenario: ScenarioId): number {
  const [order, saved] = scenarioSales[scenario];
  if (world === "after") return e.id === "pedido" ? order : e.id === "stock" ? saved : 0;
  return e.id === "cierre" ? order : 0;
}

export function simTotals(
  fired: readonly SimEventId[],
  world: "before" | "after",
  scenario: ScenarioId = "distribuidora",
): SimTotals {
  const deltas = simEvents
    .filter((e) => fired.includes(e.id))
    .map((e) => ({ ...e[world], sales: salesFor(e, world, scenario) }));
  const responses = deltas.flatMap((d) => (d.response === undefined ? [] : [d.response]));
  return {
    response: responses.length ? Math.round(responses.reduce((a, b) => a + b, 0) / responses.length) : null,
    lost: deltas.reduce((a, d) => a + d.lost, 0),
    hours: deltas.reduce((a, d) => a + d.hours, 0),
    sales: deltas.reduce((a, d) => a + d.sales, 0),
  };
}

/** Every module the simulated day used: offered to the booking flow from the summary card. */
export const simModules: readonly ModuleId[] = simNodes;

/** Order a "Probar mi sistema" test order flows through the visitor's selected modules. */
export const testOrder: readonly ModuleId[] = [
  "whatsapp",
  "leads",
  "crm",
  "inventario",
  "finanzas",
  "automatizaciones",
  "reportes",
];
