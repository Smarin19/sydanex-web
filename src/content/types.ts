/**
 * Language-independent identifiers. Copy for each id lives in the locale files (es.ts, later en.ts).
 */
export type ModuleId =
  | "whatsapp"
  | "leads"
  | "crm"
  | "inventario"
  | "finanzas"
  | "automatizaciones"
  | "reportes";

/** "all" = no specific pain picked: show the whole connected system. */
export type PainId = "all" | "whatsapp" | "inventario" | "excel" | "manual";

export type StageId = "nuevo" | "contactado" | "demo" | "cerrado";

export type EdgeId = `${ModuleId}>${ModuleId}`;

/** Preferred time of day for the booking call. */
export type TimeSlot = "manana" | "tarde";
