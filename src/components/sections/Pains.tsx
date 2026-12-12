import { copy } from "@/content";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { NucleoAnchor } from "@/components/ui/NucleoAnchor";
import { PainRows } from "./PainRows";

/**
 * "¿Te suena?" (03 §5.9 Pains): dark. The Núcleo shrinks to columns 9-12 and goes back toward chaos:
 * the plate that fixes the pain in view slips out of register. Rows are static; the H2 is the
 * section's one entrance (T1).
 */
export function Pains() {
  const p = copy.pains;
  return (
    <section id="dolores" aria-labelledby="dolores-title" className="section">
      <div className="page">
        <SectionIndex id="dolores" />
        <div className="grid-page mt-12 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-7">
            <RevealHeading id="dolores-title" className="t-h2">
              {p.title}
            </RevealHeading>
            <p className="t-body-l mt-8 max-w-[44ch] text-muted">{p.intro}</p>
            <PainRows />
            <p className="t-h3 mt-16 max-w-[30ch]">
              <span className="text-muted">{p.closing[0]}</span> {p.closing[1]}
            </p>
          </div>
          <div className="relative hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div className="sticky top-[calc(var(--header-h)+12svh)] h-[64svh]">
              <NucleoAnchor kind="pains" className="h-full w-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
