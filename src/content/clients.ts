/**
 * Client logos shown under the Núcleo sequence. The row renders nothing until a real entry exists:
 * empty "your logo here" slots read as "no clients yet" (03 §4 #17), so they are not rendered.
 *
 * How to add a real client:
 *   1. Get WRITTEN permission to show their logo.
 *   2. Put a monochrome SVG in /public/clients/ (e.g. /public/clients/ferreteria-x.svg),
 *      drawn in a single light color (#E8EBF4) so it reads on the dark background.
 *   3. Add { name, logo: "/clients/ferreteria-x.svg", url, permission: true } below.
 *
 * Entries with permission: false are never rendered.
 */
export type ClientLogo = {
  name: string;
  /** Path inside /public, starting with "/". */
  logo: string;
  /** Optional link to the client's site or to their case study. */
  url?: string;
  /** Written permission to display the logo. Never set true without it. */
  permission: boolean;
};

// TODO(founders): add real client logos with written permission.
export const clients: ClientLogo[] = [];

export function visibleClients(): ClientLogo[] {
  return clients.filter((c) => c.permission && c.logo);
}
