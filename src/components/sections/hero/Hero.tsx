import { copy } from "@/content";
import { GridLines } from "@/components/ui/GridLines";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { NucleoAnchor } from "@/components/ui/NucleoAnchor";
import { NucleoDrawing } from "@/components/sections/nucleo/NucleoDrawing";
import { HeroReveal } from "./HeroReveal";

/**
 * Hero (03 §4 #5, §5.9): the copy owns columns 1-6, top-aligned to the grid; the Núcleo owns the right
 * half and bleeds off the edge, scattered (CHAOS) over a giant SYDANEX set behind it. The copy is
 * server-rendered HTML; the CTA is static at 0ms. The object is the fixed canvas, placed here through
 * the anchor box; without WebGL the drawing stands in.
 */
export function Hero() {
  const h = copy.hero;
  return (
    <section id="inicio" aria-labelledby="hero-title" className="hero relative flex min-h-[100svh] flex-col overflow-hidden">
      <GridLines draw spotlight className="z-0" />
      <p
        aria-hidden
        className="hero-giant pointer-events-none absolute bottom-[-0.04em] left-1/2 z-0 -translate-x-1/2"
      >
        {h.giant}
      </p>

      <div className="page relative z-[var(--z-content)] pt-[calc(var(--header-h)+40px)] lg:pb-[13svh] lg:pt-[calc(var(--header-h)+56px)]">
        <div className="grid-page">
          <div className="col-span-4 sm:col-span-7 lg:col-span-6">
            <h1 id="hero-title" data-hero-reveal className="t-hero lg:w-[118%]">
              <span className="block">{h.titleLines[0]}</span>
              <span className="block text-muted">{h.titleLines[1]}</span>
            </h1>
            <p className="t-body-l mt-8 max-w-[40ch] text-muted lg:mt-10">{h.subtitle}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2 lg:mt-10">
              <a href="#contacto" className="btn btn-primary">
                {copy.cta}
              </a>
              <a href="#sistema" className="link-text">
                {h.secondaryCta}
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-1 t-micro text-subtle lg:mt-8">
              {h.proof.map((item, i) => (
                <li key={item} className="flex items-center gap-3">
                  {i > 0 && <span aria-hidden>·</span>}
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Where the object sits: the right half, bleeding off the edge. Below the copy on mobile. */}
      <NucleoAnchor
        kind="hero"
        className="relative mt-2 h-[min(48svh,100vw)] w-full flex-1 lg:absolute lg:bottom-[11svh] lg:left-[50%] lg:right-[-2%] lg:top-[calc(var(--header-h)+3svh)] lg:mt-0 lg:h-auto lg:w-auto lg:flex-none"
      />
      <div className="nucleo-static page pointer-events-none relative z-[var(--z-content)] mt-10 mb-[16vw] lg:absolute lg:right-[5%] lg:top-[20%] lg:m-0 lg:w-[min(34vw,500px)] lg:p-0">
        <NucleoDrawing variant="stacked" />
      </div>

      <div className="absolute bottom-4 left-[var(--margin)] z-[var(--z-content)] hidden lg:block">
        <MotionToggle pauseLabel={copy.a11y.pauseMotion} playLabel={copy.a11y.playMotion} />
      </div>
      <HeroReveal targetId="hero-title" />
    </section>
  );
}
