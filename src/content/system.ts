import type { ModuleId, PainId, StageId } from "./types";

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

/** Which modules each pain touches (listed for screen readers in the picker). */
export const painMap: Record<PainId, { modules: ModuleId[] }> = {
  all: { modules },
  whatsapp: { modules: ["whatsapp", "leads", "crm", "automatizaciones"] },
  inventario: { modules: ["inventario", "crm", "reportes", "automatizaciones"] },
  excel: { modules: ["finanzas", "reportes", "crm"] },
  manual: { modules: ["automatizaciones", "whatsapp", "crm", "finanzas"] },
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
