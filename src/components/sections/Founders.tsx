import { copy } from "@/content";
import { FounderCards } from "./founders/FounderCards";

/** "Quiénes somos": the two founders as business cards that lift and turn over (see FounderCards). */
export function Founders() {
  const f = copy.founders;
  return (
    <section id="nosotros" aria-labelledby="nosotros-title" className="section border-t border-line">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <h2 id="nosotros-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {f.title}
          </h2>
          <p className="mt-5 max-w-[38rem] text-step-1 text-muted">{f.intro}</p>
        </div>
        <FounderCards />
      </div>
    </section>
  );
}
