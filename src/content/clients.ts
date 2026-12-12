/**
 * Client logo slots shown under the hero.
 *
 * How to add a real client:
 *   1. Get WRITTEN permission to show their logo.
 *   2. Put a monochrome SVG in /public/clients/ (e.g. /public/clients/ferreteria-x.svg),
 *      drawn in a single light color (#E8EBF4) so it reads on the dark background.
 *   3. Replace one placeholder below with { name, logo: "/clients/ferreteria-x.svg", url, permission: true }.
 *
 * Entries with permission: false are never rendered. Placeholders render as "Tu empresa aquí" slots;
 * delete them as real logos arrive (or set `showPlaceholders` to false to hide every empty slot).
 */
export type ClientLogo = {
  name: string;
  /** Path inside /public, starting with "/". Leave empty for placeholders. */
  logo: string;
  /** Optional link to the client's site or to their case study. */
  url?: string;
  /** Written permission to display the logo. Never set true without it. */
  permission: boolean;
  placeholder?: boolean;
};

export const showPlaceholders = true;

export const clients: ClientLogo[] = [
  { name: "Espacio para cliente 1", logo: "", permission: true, placeholder: true },
  { name: "Espacio para cliente 2", logo: "", permission: true, placeholder: true },
  { name: "Espacio para cliente 3", logo: "", permission: true, placeholder: true },
  { name: "Espacio para cliente 4", logo: "", permission: true, placeholder: true },
  { name: "Espacio para cliente 5", logo: "", permission: true, placeholder: true },
  { name: "Espacio para cliente 6", logo: "", permission: true, placeholder: true },
];

export function visibleClients(): ClientLogo[] {
  return clients.filter((c) => c.permission && (showPlaceholders || !c.placeholder));
}
