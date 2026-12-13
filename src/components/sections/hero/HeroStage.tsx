"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { onIntroDone, signalHeroReady } from "@/lib/intro";
import { useMotionPaused } from "@/lib/stores";
import { heroLayout } from "@/components/webgl/hero-layout";
import { createHeroSignals } from "@/components/webgl/types";
import { cn } from "@/lib/cn";
import { dur, gsapEase, sec, stagger } from "@/lib/motion";

// three.js only downloads on the client, only for this section.
const HeroScene = dynamic(() => import("@/components/webgl/HeroScene"), { ssr: false });

type Mode = "pending" | "webgl" | "static";

function canUseWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Props = {
  children: ReactNode;
  staticMark: ReactNode;
  fragments: ReactNode;
  caption: string;
  canvasLabel: string;
  controls: ReactNode;
};

/**
 * Owns the hero's behavior: picks WebGL or the static mark, maps scroll to convergence progress,
 * feeds the pointer to the particles, pulls the chaos fragments into the S and plays the headline
 * reveal when the preloader hands off.
 */
export function HeroStage({ children, staticMark, fragments, caption, canvasLabel, controls }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const signalsRef = useRef(createHeroSignals());
  const [mode, setMode] = useState<Mode>("pending");
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);
  const [paused] = useMotionPaused();

  useEffect(() => {
    signalsRef.current.paused.value = paused;
  }, [paused]);

  // 1. WebGL or static mark (reduced motion, no WebGL).
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next: Mode = !reduce && canUseWebGL() ? "webgl" : "static";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability detection needs the browser
    setMode(next);
    if (next === "static") signalHeroReady();
  }, []);

  // 2. Layout: where the S forms, where the copy sits (particles fade behind it).
  useEffect(() => {
    const stage = stageRef.current;
    const content = contentRef.current;
    if (!stage || !content) return;
    const measure = () => {
      const s = stage.getBoundingClientRect();
      const block = content.querySelector<HTMLElement>("[data-hero-copy]") ?? content;
      const c = block.getBoundingClientRect();
      const top = c.top - s.top;
      const bottom = c.bottom - s.top;
      signalsRef.current.layout.current = heroLayout(s.width, s.height, bottom);
      signalsRef.current.layout.textRect = [c.left - s.left, c.right - s.left, top, bottom];
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(content);
    return () => ro.disconnect();
  }, []);

  // 3. Pause rendering when the hero is off screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "100px 0px",
    });
    io.observe(stage);
    return () => io.disconnect();
  }, []);

  // 4. Cursor (mouse and pen only; touch is for scrolling).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || mode !== "webgl") return;
    const p = signalsRef.current.pointer;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = stage.getBoundingClientRect();
      p.x = e.clientX - r.left;
      p.y = e.clientY - r.top;
      p.active = 1;
    };
    const leave = () => {
      p.active = 0;
    };
    stage.addEventListener("pointermove", move, { passive: true });
    stage.addEventListener("pointerleave", leave);
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
    };
  }, [mode]);

  // 5. Scroll: chaos -> S, fragments pulled in, caption appears.
  useGSAP(
    () => {
      if (mode !== "webgl") return;
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;
      const signals = signalsRef.current;
      const span = { trigger: section, start: "top top", end: "bottom bottom" };

      ScrollTrigger.create({
        ...span,
        onUpdate: (self) => {
          signals.progress.value = Math.min(1, self.progress / 0.78);
        },
      });

      const layout = () =>
        signals.layout.current ?? heroLayout(stage.clientWidth, stage.clientHeight, stage.clientHeight * 0.6);
      const tl = gsap.timeline({ scrollTrigger: { ...span, scrub: 0.7, invalidateOnRefresh: true } });
      gsap.utils.toArray<HTMLElement>("[data-fragment]", stage).forEach((el, i) => {
        tl.to(
          el,
          {
            x: () => layout().markX - el.offsetLeft,
            y: () => layout().markY - el.offsetTop,
            scale: 0.12,
            rotate: i % 2 ? 14 : -14,
            opacity: 0,
            ease: "none",
            duration: 0.42,
          },
          0.02 + i * 0.06,
        );
      });
      if (captionRef.current) {
        tl.fromTo(
          captionRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.16, ease: "none" },
          0.7,
        );
      }
      tl.to({}, { duration: 0.12 });
    },
    { dependencies: [mode], scope: sectionRef },
  );

  // 6. Headline reveal: only when the preloader played (it is the handoff), never on repeat visits.
  useEffect(() => {
    const root = contentRef.current;
    const h1 = root?.querySelector<HTMLElement>("[data-hero-reveal]");
    if (!root || !h1) return;
    if (document.documentElement.dataset.preloader === "skip") {
      h1.setAttribute("data-revealed", "");
      return;
    }
    let split: SplitText | undefined;
    const off = onIntroDone(() => {
      split = SplitText.create(h1, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          // Lead: the headline lines rise out of their masks while the S is still landing in the header.
          return gsap.from(self.lines, {
            yPercent: 112,
            duration: sec(dur.reveal - 100),
            ease: gsapEase.expo,
            stagger: sec(stagger.strong),
          });
        },
      });
      h1.setAttribute("data-revealed", "");
      // Support: subtitle, CTAs, chips, hint follow with a shorter rise and a shrinking stagger.
      gsap.from(root.querySelectorAll("[data-hero-follow]"), {
        opacity: 0,
        y: 10,
        duration: sec(dur.reveal - 240),
        ease: gsapEase.out,
        stagger: { each: sec(stagger.base), ease: "power1.out" },
        delay: sec(dur.morph - 260),
        clearProps: "opacity,transform",
      });
    });
    return () => {
      off();
      split?.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="inicio"
      aria-labelledby="hero-title"
      data-hero-mode={mode}
      className="hero-track relative"
    >
      <div ref={stageRef} className="sticky top-0 h-svh min-h-[36rem] overflow-hidden">
        {mode === "webgl" && (
          <div
            role="img"
            aria-label={canvasLabel}
            className={cn(
              "absolute inset-0 transition-opacity duration-[var(--dur-reveal)] ease-out",
              ready ? "opacity-100" : "opacity-0",
            )}
          >
            <HeroScene
              signalsRef={signalsRef}
              active={inView}
              onReady={() => {
                setReady(true);
                signalHeroReady();
              }}
              onFail={() => {
                setMode("static");
                signalHeroReady();
              }}
            />
          </div>
        )}
        {staticMark}
        {fragments}
        <div ref={contentRef} className="relative z-[var(--z-content)] h-full">
          {children}
        </div>
        <p
          ref={captionRef}
          aria-hidden
          className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 font-mono text-step--2 uppercase tracking-[0.14em] text-accent-text opacity-0 md:bottom-[6%] md:left-[76%]"
        >
          {caption}
        </p>
        <div className="absolute bottom-4 left-[var(--gutter)] z-[var(--z-content)] hidden md:block">
          {controls}
        </div>
      </div>
    </section>
  );
}
