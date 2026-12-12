import { copy, site } from "@/content";

/** A genuine sequence, so numbering carries information here. Each step: time and deliverable. */
export function Process() {
  const p = copy.process;
  return (
    <section id="proceso" aria-labelledby="proceso-title" className="section">
      <div className="container-page">
        <h2 id="proceso-title" className="display-wide max-w-[46rem] text-step-4 font-[680] tracking-[-0.02em]">
          {p.title}
        </h2>
        <ol className="mt-14 grid gap-0 md:mt-20 md:grid-cols-4 md:gap-8">
          {p.steps.map((step, i) => (
            <li key={step.key} className="relative border-l border-line-strong pb-12 pl-7 last:pb-0 md:border-l-0 md:border-t md:pb-0 md:pl-0 md:pt-8">
              <span
                aria-hidden
                className="absolute -left-[0.3125rem] top-1 size-2.5 rounded-full bg-accent md:-top-[0.3125rem] md:left-0"
              />
              <p className="font-mono text-step--2 text-accent-text">
                <span className="sr-only">Paso </span>
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-step-2 font-semibold tracking-[-0.01em]">{step.title}</h3>
              <p className="mt-3 text-step-0 text-muted">{step.body}</p>
              <dl className="mt-6 space-y-3 text-step--1">
                <div>
                  <dt className="text-subtle">{p.timeLabel}</dt>
                  <dd className="mt-0.5 font-medium text-fg">{site.timings[step.key]}</dd>
                </div>
                <div>
                  <dt className="text-subtle">{p.deliverableLabel}</dt>
                  <dd className="mt-0.5 text-text">{step.deliverable}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
