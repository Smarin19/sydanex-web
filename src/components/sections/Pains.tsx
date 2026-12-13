import { copy } from "@/content";
import { ScenarioText } from "@/components/journey/ScenarioText";
import { RevealHeading } from "@/components/ui/RevealHeading";

/**
 * "¿Te suena?": the one light section. Squared notebook paper, because this is where the chaos lives
 * (the notebook, the Excel, the WhatsApp). Each pain is a line on an owner's to-do list.
 */
export function Pains() {
  const p = copy.pains;
  return (
    <section
      id="dolores"
      aria-labelledby="dolores-title"
      data-theme="paper"
      className="paper-grid section relative overflow-hidden text-ink"
    >
      <div className="container-page grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-[calc(var(--header-h)+3rem)]">
            <RevealHeading id="dolores-title" className="display-wide text-step-5 font-[700] tracking-[-0.03em] text-ink">
              {p.title}
            </RevealHeading>
            <p className="mt-5 max-w-[24rem] text-step-1 text-ink-muted">
              <ScenarioText field="painsIntro" fallback={p.intro} />
            </p>
          </div>
        </div>
        <ul className="md:col-span-7 md:pt-3">
          {p.items.map((item) => (
            <li key={item.title} className="flex gap-4 py-6 first:pt-0 md:gap-6 md:py-8">
              <span
                aria-hidden
                className="mt-[0.42em] block size-[1.05rem] shrink-0 rounded-[2px] border-[1.5px] border-ink-blue md:size-5"
              />
              <div>
                <h3 className="font-display text-step-3 font-[620] leading-[1.1] tracking-[-0.015em] text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-step-0 text-ink-muted">{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="font-display text-step-3 font-[620] leading-[1.15] tracking-[-0.015em] md:col-span-10 md:col-start-1 md:mt-10">
          <span className="text-ink-muted">{p.closing[0]}</span>{" "}
          <span className="text-ink-blue">{p.closing[1]}</span>
        </p>
      </div>
    </section>
  );
}
