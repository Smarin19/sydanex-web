import type { EdgeId, ModuleId, PainId, StageId } from "./types";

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

export const stages: StageId[] = ["nuevo", "contactado", "demo", "cerrado"];

/** Example leads for the mini CRM. Fictional businesses, labeled "Datos de ejemplo" in the UI. */
export type DemoLead = {
  id: string;
  company: string;
  contact: string;
  source: string;
  /** Example deal value in COP. */
  value: number;
  stage: StageId;
};

export const demoLeads: DemoLead[] = [
  { id: "l1", company: "Ferretería San Judas", contact: "Luz Marina Ospina", source: "WhatsApp", value: 2400000, stage: "nuevo" },
  { id: "l2", company: "Panadería La Espiga Dorada", contact: "Rosa Elvira Mina", source: "Instagram", value: 1750000, stage: "nuevo" },
  { id: "l3", company: "Distribuidora El Cañaduzal", contact: "Hernán Caicedo", source: "Referido", value: 8900000, stage: "contactado" },
  { id: "l4", company: "Veterinaria Patitas del Valle", contact: "Carolina Ríos", source: "Google", value: 5600000, stage: "contactado" },
  { id: "l5", company: "Taller Moto Express", contact: "Jhon Jairo Lasso", source: "WhatsApp", value: 3200000, stage: "demo" },
  { id: "l6", company: "Agroinsumos La Herradura", contact: "Fabio Andrés Muñoz", source: "Feria", value: 12500000, stage: "cerrado" },
];
