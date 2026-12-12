"use client";

import { useEffect } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";

/**
 * T1 on the hero headline, only as the preloader hands off (first visit). Repeat visits and reduced
 * motion paint it immediately (it is the LCP element). Subtitle and CTA never animate (03 §0 rule 3).
 */
export function HeroReveal({ targetId }: { targetId: string }) {
  useEffect(() => {
    const h1 = document.getElementById(targetId);
    if (!h1) return;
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
          return gsap.from(self.lines, { yPercent: 105, duration: 0.9, ease: "expo.out", stagger: 0.08 });
        },
      });
      h1.setAttribute("data-revealed", "");
    });
    return () => {
      off();
      split?.revert();
    };
  }, [targetId]);
  return null;
}
