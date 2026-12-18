import { ArrowDown, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { copy, fmt, site } from "@/content";
import { LogoMark } from "@/components/brand/LogoMark";
import { BookingButton } from "@/components/booking/BookingButton";
import { Magnetic } from "@/components/ui/Magnetic";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { ChaosFragments } from "./ChaosFragments";
import { HeroStage } from "./HeroStage";

/**
 * Hero (docs/research 05 first-screen spec): what and for whom, the headline, what we build, one
 * primary action with its reply promise and the key points, all in the first screen; the client
 * logos follow right under it as their own band (founders, 2026-12-18). The copy is plain server-rendered HTML painted on the first frame (the LCP element, never
 * hidden); the particle field and the official S are a progressive enhancement behind it.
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
          className="hero-static-mark pointer-events-none absolute left-[76%] top-[46%] h-[min(50svh,33vw,540px)] -translate-x-1/2 -translate-y-1/2"
        >
          <LogoMark className="h-full w-auto" sizes="30vw" loading="lazy" />
        </div>
      }
    >
      <div className="container-page flex h-full flex-col pb-5 pt-[calc(var(--header-h)+1.1rem)] md:pb-7 md:pt-[calc(var(--header-h)+clamp(1.5rem,6svh,4.5rem))]">
        <div data-hero-copy className="hero-copy max-w-[40rem] md:max-w-[min(44rem,55%)]">
          {/* What and for whom on one line, where on the next (a long list never leaves a dangling "·"). */}
          <p className="text-step--2 font-medium text-muted">
            <span className="block text-fg">{h.eyebrow}</span>
            <span className="sr-only">, </span>
            <span className="mt-0.5 block">{h.location}</span>
          </p>
          <h1 id="hero-title" className="display-wide mt-3 text-step-hero font-[680] tracking-[-0.025em] md:mt-5">
            <span className="block">{h.titleLines[0]}</span>
            <span className="block text-subtle">{h.titleLines[1]}</span>
          </h1>
          <p className="mt-3.5 max-w-[34rem] text-step-1 text-muted md:mt-6">{h.subtitle}</p>
          <div className="mt-5 flex flex-col gap-2 md:mt-8 md:flex-row md:items-center md:gap-6">
            <Magnetic className="w-[calc(100%+1.5rem)] md:w-auto">
              <BookingButton icon="whatsapp" className="hero-cta w-full md:w-auto">
                {h.cta}
              </BookingButton>
            </Magnetic>
            <a href="#demo" className="link-quiet hidden min-h-11 items-center gap-1.5 text-step--1 font-medium md:inline-flex">
              {h.secondaryCta}
              <ArrowDown aria-hidden size={15} weight="bold" />
            </a>
          </div>
          <p className="mt-2.5 text-step--2 text-muted md:mt-3">{fmt(h.microcopy, { whatsappReply: site.whatsappReply })}</p>
        </div>

        <div data-hero-band className="hero-band mt-6 md:mt-auto">
          <ul aria-label={h.pointsLabel} className="hero-points">
            {h.points.map((point) => (
              <li key={point} data-hero-follow className="hero-point">
                <CheckCircle aria-hidden size={18} weight="fill" className="shrink-0 text-accent" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </HeroStage>
  );
}
