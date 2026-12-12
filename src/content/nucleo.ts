import type { ModuleId, PainId } from "./types";

/**
 * "El Núcleo SYDANEX": the one 3D object on the site. Six machined plates, one per module, stacked
 * like a camera lens barrel. The same numbers drive the WebGL model, the static engineering drawing
 * (reduced motion / no WebGL) and the module picker, so they always agree.
 *
 * Plate names and order are placeholders. TODO(founders): confirm the six modules and their order.
 * Copy (name, one line) lives in es.ts under `nucleo.plates`, keyed by id.
 *
 * Units: millimetres, at an object scale of about 120 mm across (03 §5.8).
 */
export type PlateId = "ventas" | "crm" | "inventario" | "finanzas" | "automatizaciones" | "reportes";

/** One material family (MeshPhysicalMaterial). Only one glass plate and one blue plate, by design. */
export type PlateMaterial = "titanium" | "graphite" | "aluminium" | "anodised" | "glass";

/** The machined feature that makes each plate distinct in the exploded view. */
export type PlateFeature = "mark" | "raised-ring" | "turned" | "clear" | "grooves" | "knurl";

export type Plate = {
  id: PlateId;
  /** Model number engraved on the plate and used in labels: TE-style codes (03 §1 #1). */
  code: string;
  /** Radius in mm. Neighbouring plates alternate in/out so the stacked silhouette reads as machined. */
  radius: number;
  /** Thickness in mm (3-8 mm per 03 §5.8). */
  thickness: number;
  material: PlateMaterial;
  feature: PlateFeature;
  /** Modules of the live system this plate stands for (pain picker, contact copy). */
  modules: ModuleId[];
};

/** Top to bottom. The top plate carries the S mark; the base is the thickest. */
export const plates: Plate[] = [
  { id: "ventas", code: "SDX-01", radius: 50, thickness: 5, material: "titanium", feature: "mark", modules: ["whatsapp", "leads"] },
  { id: "crm", code: "SDX-02", radius: 56, thickness: 5.5, material: "anodised", feature: "raised-ring", modules: ["crm"] },
  { id: "inventario", code: "SDX-03", radius: 53, thickness: 4.5, material: "aluminium", feature: "turned", modules: ["inventario"] },
  { id: "finanzas", code: "SDX-04", radius: 57.5, thickness: 6.5, material: "glass", feature: "clear", modules: ["finanzas"] },
  { id: "automatizaciones", code: "SDX-05", radius: 54.5, thickness: 5, material: "graphite", feature: "grooves", modules: ["automatizaciones"] },
  { id: "reportes", code: "SDX-06", radius: 60, thickness: 8.5, material: "titanium", feature: "knurl", modules: ["reportes"] },
];

/** Overall diameter of the object, for dimension lines in the drawing. */
export const nucleoDiameter = Math.max(...plates.map((p) => p.radius)) * 2;

/** The plate that "slides out like a drawer" for each pain in the picker (03 §5.9). */
export const painPlate: Record<PainId, PlateId | null> = {
  all: null,
  whatsapp: "ventas",
  inventario: "inventario",
  excel: "finanzas",
  manual: "automatizaciones",
};

export const plateIndex = (id: PlateId | null): number => (id ? plates.findIndex((p) => p.id === id) : -1);
