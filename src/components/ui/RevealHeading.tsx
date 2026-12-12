"use client";

import { useRef, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

type Props = {
  id?: string;
  as?: "h2" | "h3";
  className?: string;
  children: ReactNode;
};

/**
 * T1 masked line reveal, baseline-clipped: 0.9s expo-out, 80ms between lines, once, when the top of
 * the heading reaches 85% of the viewport. The section's one designed entrance. Text is visible by
 * default; JS hides it only when the heading is known to be below the fold.
 */
export function RevealHeading({ id, as: Tag = "h2", className, children }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 105,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        },
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
