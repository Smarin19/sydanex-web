/**
 * Page order, used for the mono section indices ("06 / 13 — PROCESO") and the nav codes, so both
 * always agree. Labels live in es.ts under `sections`. Reorder here if sections move.
 */
export const sectionOrder = [
  "sistema",
  "dolores",
  "picker",
  "demo",
  "proyectos",
  "proceso",
  "equipo",
  "compromisos",
  "stack",
  "precios",
  "comparacion",
  "preguntas",
  "contacto",
] as const;

export type SectionId = (typeof sectionOrder)[number];

export const sectionCode = (id: SectionId) => String(sectionOrder.indexOf(id) + 1).padStart(2, "0");
export const sectionTotal = String(sectionOrder.length).padStart(2, "0");
