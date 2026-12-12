import { es, type Messages } from "./es";

/** Active locale. When English arrives, pick the dictionary per route segment here. */
export const copy: Messages = es;

/** Replace {key} placeholders in a copy string. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

export { site } from "./site";
export type { Messages } from "./es";
