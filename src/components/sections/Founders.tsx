import { copy } from "@/content";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { FounderCards } from "./founders/FounderCards";

/** "Equipo": the two founders, centred as business cards that lift and turn over (see FounderCards). */
export function Founders() {
  const f = copy.founders;
  return (
    <section id="nosotros" aria-labelledby="nosotros-title" className="section border-t border-line">
      <div className="container-page">
        <div className="mx-auto max-w-[46rem] text-center">
          <RevealHeading id="nosotros-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {f.title}
          </RevealHeading>
          <p className="mx-auto mt-4 max-w-[38rem] text-step-1 text-muted">{f.intro}</p>
        </div>
        <FounderCards />
      </div>
    </section>
  );
}
