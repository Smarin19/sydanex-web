/**
 * Client logos in the first screen ("Han confiado en nuestro equipo").
 *
 * The files in /public/clients/ are light monochrome versions (#E8EBF4 on transparent) built from
 * the originals in references/clients/ by `node scripts/generate-client-logos.mjs`. The originals
 * are never edited.
 *
 * To add a client: put the raw logo in references/clients/, add it to the script, run it, and add an
 * entry here with the aspect ratio the script prints. Only companies the team actually worked for.
 */
export type ClientLogo = {
  /** Company name, also the image alt text. */
  name: string;
  /** File name in /public/clients/ without extension (.webp + .png fallback). */
  slug: string;
  /** Width / height of the trimmed logo, so every logo gets the same optical size. */
  aspect: number;
};

export const clients: ClientLogo[] = [
  { name: "Pickkon", slug: "pickkon", aspect: 3.494 },
  { name: "Seguros Venezuela", slug: "seguros-venezuela", aspect: 1.95 },
  { name: "Spatium", slug: "spatium", aspect: 2.913 },
  { name: "Adonai Gourmet", slug: "adonai-gourmet", aspect: 3.075 },
  { name: "Vivero Marinela", slug: "vivero-marinela", aspect: 2.163 },
  { name: "Marinela Colonial Restaurante", slug: "marinela-colonial", aspect: 0.944 },
  { name: "SIV Soluciones Industriales del Valle", slug: "siv", aspect: 2.506 },
];

/**
 * Display height (px) for a logo at a given base height: equal ink area for every logo (wide
 * wordmarks shorter, compact marks taller), clamped so none dominates.
 */
export function logoHeight(aspect: number, base: number): number {
  const h = base * Math.sqrt(2.5 / aspect);
  return Math.round(Math.min(base * 1.35, Math.max(base * 0.78, h)));
}
