"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { onIntroDone, signalHeroReady } from "@/lib/intro";
import { useMotionPaused } from "@/lib/stores";
import { heroLayout } from "@/components/webgl/hero-layout";
import { createHeroSignals } from "@/components/webgl/types";
import { cn } from "@/lib/cn";
import { dur, gsapEase, sec, stagger } from "@/lib/motion";

// three.js only downloads on the client, only for this section.
const HeroScene = dynamic(() => import("@/components/webgl/HeroScene"), { ssr: false });

type Mode = "pending" | "webgl" | "static";

const PHONE = "(max-width: 47.99rem)";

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
 * feeds the pointer to the particles and pulls the chaos fragments into the S.
 * - The headline is never hidden or JS-revealed (it is the LCP element); only the key points and
 *   the logos rise in once, after the preloader hands off.
 * - Phones: the copy steps aside on scroll (scroll-linked) so the S assembles in the middle of the
 *   screen with its caption below it.
 * - Exit: the assembled S fades, settles back and softens as the hero scrolls away, and comes back
 *   the same way on the way up (scrubbed, so it follows the scroll exactly in both directions).
 */
export function HeroStage({ children, staticMark, fragments, caption, canvasLabel, controls }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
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

  // 2. Layout: where the S forms, where the copy sits (particles fade behind it), where the caption goes.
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
      const layout = heroLayout(s.width, s.height, bottom);
      signalsRef.current.layout.current = layout;
      signalsRef.current.layout.textRect = [c.left - s.left, c.right - s.left, top, bottom];
      // The caption sits under the assembled S, never on it.
      const cap = captionRef.current;
      if (cap) {
        cap.style.left = `${layout.markX}px`;
        cap.style.top = `${Math.min(s.height - 28, layout.markY + layout.markH / 2 + 18)}px`;
      }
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

  // 5. Scroll: chaos -> S, fragments pulled in, caption appears; phones move the copy aside; the S
  //    fades out as the hero leaves and back in on the way up.
  useGSAP(
    () => {
      if (mode !== "webgl") return;
      const section = sectionRef.current;
      const stage = stageRef.current;
      const visual = visualRef.current;
      const content = contentRef.current;
      if (!section || !stage || !visual || !content) return;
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
        tl.fromTo(captionRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.16, ease: "none" }, 0.7);
      }
      tl.to({}, { duration: 0.12 });

      const mm = gsap.matchMedia();
      // Phones: the copy (already read) steps up and out so the S can assemble mid-screen.
      mm.add(PHONE, () => {
        gsap.fromTo(
          content,
          { opacity: 1, y: 0 },
          {
            opacity: 0,
            y: -36,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top top-=4%", end: "top top-=34%", scrub: 0.4 },
          },
        );
      });
      // Everywhere: as the hero scrolls away, the S (and its caption) fades and softens; reversible.
      mm.add("(min-width: 0px)", () => {
        const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        gsap.fromTo(
          visual,
          { opacity: 1, scale: 1, filter: fine ? "blur(0px)" : "none" },
          {
            opacity: 0,
            scale: 0.94,
            filter: fine ? "blur(6px)" : "none",
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: section, start: "bottom bottom", end: "bottom 42%", scrub: 0.4 },
          },
        );
      });
      return () => mm.revert();
    },
    { dependencies: [mode], scope: sectionRef },
  );

  // 6. Key points and logos rise in once when the preloader hands off (never the headline).
  useEffect(() => {
    const root = contentRef.current;
    if (!root || document.documentElement.dataset.preloader === "skip") return;
    const items = root.querySelectorAll("[data-hero-follow]");
    gsap.set(items, { opacity: 0, y: 8 });
    const off = onIntroDone(() => {
      gsap.to(items, {
        opacity: 1,
        y: 0,
        duration: sec(dur.panel),
        ease: gsapEase.out,
        stagger: sec(stagger.base),
        delay: sec(dur.micro),
        clearProps: "opacity,transform",
      });
    });
    return () => {
      off();
      gsap.set(items, { clearProps: "opacity,transform" });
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
      <div ref={stageRef} className="sticky top-0 h-svh min-h-[40rem] overflow-hidden">
        <div ref={visualRef} className="hero-visual absolute inset-0">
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
          <p
            ref={captionRef}
            aria-hidden
            className="hero-caption pointer-events-none absolute -translate-x-1/2 whitespace-nowrap font-mono text-step--2 uppercase tracking-[0.14em] text-accent-text opacity-0"
          >
            {caption}
          </p>
        </div>
        <div ref={contentRef} className="relative z-[var(--z-content)] h-full">
          {/* Calm zone: a soft scrim behind the copy keeps every line at full contrast (moves with it). */}
          <div aria-hidden className="hero-calm pointer-events-none absolute inset-0 -z-10" />
          {children}
        </div>
        <div className="absolute right-[var(--gutter)] top-[calc(var(--header-h)+0.75rem)] z-[var(--z-content)] hidden md:block">{controls}</div>
      </div>
    </section>
  );
}
