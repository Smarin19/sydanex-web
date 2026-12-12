import { copy } from "@/content";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { PipelineDemo } from "./PipelineDemo";

/** Mini-demo (03 §5.9): a working pipeline with example data, then the primary CTA repeats (C6). */
export function DemoSection() {
  const d = copy.demo;
  return (
    <section id="demo" aria-labelledby="demo-title" className="section bg-bg">
      <div className="page">
        <SectionIndex id="demo" />
        <div className="grid-page mt-12 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-8">
            <h2 id="demo-title" className="t-h2 max-w-[18ch]">
              {d.title}
            </h2>
            <p className="t-body-l mt-8 max-w-[52ch] text-muted">{d.intro}</p>
          </div>
        </div>
        <div className="mt-14">
          <PipelineDemo />
        </div>
        <div className="mt-12 flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="t-h3 max-w-[32ch]">{d.after}</p>
          <a href="#contacto" className="btn btn-primary self-start sm:self-auto">
            {copy.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
