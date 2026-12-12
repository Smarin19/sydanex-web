import type { EdgeId, ModuleId, PainId } from "./types";

/** Order used for the accessible module list and the diagrams. */
export const modules: ModuleId[] = [
  "whatsapp",
  "leads",
  "crm",
  "inventario",
  "finanzas",
  "automatizaciones",
  "reportes",
];

/** Data paths between modules (source > target). */
export const edges: EdgeId[] = [
  "whatsapp>leads",
  "leads>crm",
  "crm>inventario",
  "crm>finanzas",
  "inventario>reportes",
  "finanzas>reportes",
  "automatizaciones>whatsapp",
  "automatizaciones>crm",
  "automatizaciones>inventario",
  "automatizaciones>finanzas",
];

/** Which modules and data paths light up for each pain. */
export const painMap: Record<PainId, { modules: ModuleId[]; edges: EdgeId[] }> = {
  all: { modules, edges },
  whatsapp: {
    modules: ["whatsapp", "leads", "crm", "automatizaciones"],
    edges: ["whatsapp>leads", "leads>crm", "automatizaciones>whatsapp", "automatizaciones>crm"],
  },
  inventario: {
    modules: ["inventario", "crm", "reportes", "automatizaciones"],
    edges: ["crm>inventario", "inventario>reportes", "automatizaciones>inventario"],
  },
  excel: {
    modules: ["finanzas", "reportes", "crm"],
    edges: ["crm>finanzas", "finanzas>reportes"],
  },
  manual: {
    modules: ["automatizaciones", "whatsapp", "crm", "finanzas"],
    edges: ["automatizaciones>whatsapp", "automatizaciones>crm", "automatizaciones>finanzas"],
  },
};

export const painOrder: PainId[] = ["all", "whatsapp", "inventario", "excel", "manual"];
