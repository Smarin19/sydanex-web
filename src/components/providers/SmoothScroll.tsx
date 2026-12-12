"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { isIntroDone, onIntroDone } from "@/lib/intro";

/**
 * Lenis smooth scroll driven by GSAP's ticker, so ScrollTrigger and Lenis share one rAF.
 * Off for prefers-reduced-motion (native scroll). Anchor links get the header offset.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.11,
      anchors: { offset: -72 },
      stopInertiaOnNavigate: true,
    });
    // Hold scrolling while the preloader is on screen (max 1.5s).
    if (!isIntroDone()) lenis.stop();
    const offIntro = onIntroDone(() => lenis.start());
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      offIntro();
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);
  return null;
}
