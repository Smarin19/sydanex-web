import { copy } from "@/content";
import { DaySimulator } from "./DaySimulator";

export function DemoSection() {
  const d = copy.demo;
  return (
    <section id="demo" aria-labelledby="demo-title" className="section border-t border-line bg-surface/40">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <h2 id="demo-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {d.title}
          </h2>
          <p className="mt-5 max-w-[40rem] text-step-1 text-muted">{d.intro}</p>
        </div>
        <div className="mt-10 md:mt-14">
          <DaySimulator />
        </div>
      </div>
    </section>
  );
}
