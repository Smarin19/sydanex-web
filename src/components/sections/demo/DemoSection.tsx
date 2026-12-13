import { copy } from "@/content";
import { BusinessSwitch } from "@/components/journey/BusinessPicker";
import { ScenarioText } from "@/components/journey/ScenarioText";
import { ScenarioDay } from "./DaySimulator";

export function DemoSection() {
  const d = copy.demo;
  return (
    <section id="demo" aria-labelledby="demo-title" className="section border-t border-line bg-surface/40">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <h2 id="demo-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            <ScenarioText template="demoTitle" fallback={d.title} />
          </h2>
          <p className="mt-5 max-w-[40rem] text-step-1 text-muted">
            <ScenarioText template="demoIntro" fallback={d.intro} />
          </p>
          <BusinessSwitch className="mt-4" />
        </div>
        <div className="mt-10 md:mt-14">
          <ScenarioDay />
        </div>
      </div>
    </section>
  );
}
