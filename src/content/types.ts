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

export type EdgeId = `${ModuleId}>${ModuleId}`;

/** Preferred time of day for the booking call. */
export type TimeSlot = "manana" | "tarde";

/** "¿Qué tipo de negocio tienes?" answer at the hero. Null (unanswered) uses the distribuidora example. */
export type BusinessId = "tienda" | "distribuidora" | "restaurante" | "servicios" | "fabrica" | "otro";

/** Illustrative scenario a business type maps to (simulator day, test order, module examples). */
export type ScenarioId = "distribuidora" | "tienda" | "restaurante" | "servicios" | "fabrica";
