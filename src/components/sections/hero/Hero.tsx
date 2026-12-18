import { copy } from "@/content";
import { LogoMark } from "@/components/brand/LogoMark";
import { BookingButton } from "@/components/booking/BookingButton";
import { Magnetic } from "@/components/ui/Magnetic";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { BusinessPicker } from "@/components/journey/BusinessPicker";
import { ChaosFragments } from "./ChaosFragments";
import { HeroStage } from "./HeroStage";

/**
 * Hero: "Del caos al sistema". The copy is plain server-rendered HTML (the LCP element), the particle
 * field is a progressive enhancement layered behind it.
 */
export function Hero() {
  const h = copy.hero;
  return (
    <HeroStage
      caption={h.ordered}
      canvasLabel={h.canvasLabel}
      fragments={<ChaosFragments />}
      controls={<MotionToggle pauseLabel={copy.a11y.pauseMotion} playLabel={copy.a11y.playMotion} />}
      staticMark={
        <div
          aria-hidden
          className="hero-static-mark pointer-events-none absolute bottom-[5%] left-1/2 h-[min(28svh,62vw)] -translate-x-1/2 md:bottom-auto md:left-[76%] md:top-[54%] md:h-[min(60svh,38vw,640px)] md:-translate-y-1/2"
        >
          <LogoMark className="h-full w-auto" sizes="(min-width: 48rem) 30vw, 48vw" loading="lazy" />
        </div>
      }
    >
      <div className="container-page flex h-full flex-col pt-[calc(var(--header-h)+2rem)] md:justify-center md:pt-[var(--header-h)]">
        <div data-hero-copy className="max-w-[52rem] md:max-w-[min(52rem,62%)]">
          <h1
            id="hero-title"
            data-hero-reveal
            className="display-wide text-step-hero font-[680] tracking-[-0.025em]"
          >
            <span className="block">{h.titleLines[0]}</span>
            <span className="block text-subtle">{h.titleLines[1]}</span>
          </h1>
          <p data-hero-follow className="mt-5 max-w-[36rem] text-step-1 text-muted md:mt-7">
            {h.subtitle}
          </p>
          <div data-hero-follow className="mt-7 flex flex-col gap-3 xs:flex-row xs:items-center md:mt-9">
            <Magnetic>
              <BookingButton className="min-h-12 flex-1" />
            </Magnetic>
            <a href="#demo" className="btn btn-secondary">
              {h.secondaryCta}
            </a>
          </div>
          <div data-hero-follow className="relative z-[var(--z-content)] mt-8 md:mt-10">
            <BusinessPicker />
          </div>
          <p data-hero-follow className="mt-6 hidden items-center gap-2.5 text-step--2 text-subtle md:flex">
            <span aria-hidden className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_2px_rgb(0_209_255/0.35)]" />
            {copy.journey.thread}
          </p>
        </div>
      </div>
    </HeroStage>
  );
}
