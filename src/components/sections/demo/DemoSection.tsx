import { copy } from "@/content";
import { PipelineDemo } from "./PipelineDemo";

export function DemoSection() {
  const d = copy.demo;
  return (
    <section id="demo" aria-labelledby="demo-title" className="section border-t border-line bg-surface/40">
      <div className="container-page">
        <div className="max-w-[44rem]">
          <h2 id="demo-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {d.title}
          </h2>
          <p className="mt-5 max-w-[38rem] text-step-1 text-muted">{d.intro}</p>
        </div>
        <div className="mt-12 md:mt-14">
          <PipelineDemo />
        </div>
      </div>
    </section>
  );
}
