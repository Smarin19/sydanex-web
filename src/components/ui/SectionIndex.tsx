import { copy } from "@/content";
import { sectionCode, sectionTotal, type SectionId } from "@/content/sections";
import { cn } from "@/lib/cn";

/**
 * Mono section index on the section's top hairline, like a drawing-sheet number: "06 / 13 — PROCESO"
 * (03 §4 #12). No container, 11px, tertiary contrast. Decorative: the heading carries the meaning.
 */
export function SectionIndex({ id, className }: { id: SectionId; className?: string }) {
  return (
    <div aria-hidden className={cn("relative flex items-center gap-3 border-t border-line pt-4 t-micro text-subtle", className)}>
      <span className="cross absolute -left-[5px] -top-[5px]" />
      <span className="t-mono">
        {sectionCode(id)} / {sectionTotal}
      </span>
      <span>—</span>
      <span>{copy.sections[id]}</span>
    </div>
  );
}
