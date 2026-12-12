/**
 * GitHub Pages serves the site under /sydanex-web. next/link and next/font add the prefix on their own;
 * raw <img src> / <a href> to files in /public must go through withBase().
 */
export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

export function withBase(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${basePath}${path}`;
}
