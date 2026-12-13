"use client";

import { useRef, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { DOT_OFFSET, PULSE_LINE, dur, gsapEase, prefersReducedMotion, sec, stagger } from "@/lib/motion";

type Props = {
  id?: string;
  as?: "h2" | "h3";
  className?: string;
  /**
   * "lines": masked line-by-line reveal (static text only). "block": one clip reveal of the whole
   * heading, safe for text React re-renders (scenario copy that changes with the business type).
   */
  mode?: "lines" | "block";
  children: ReactNode;
};

/**
 * Chapter heading entrance, fired by the thread: the reveal starts when the heading's top crosses
 * the same viewport line where "el pedido" travels (PULSE_LINE), i.e. exactly when the pulse reaches
 * the chapter's dot. Scroll-linked and reversible: scrolling back above the dot plays it in reverse.
 * The text is visible by default; JS hides it only when the heading is still below the pulse line.
 */
export function RevealHeading({ id, as: Tag = "h2", className, mode = "lines", children }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      if (el.getBoundingClientRect().top < window.innerHeight * PULSE_LINE) return;
      const scrollTrigger = {
        trigger: el,
        start: `top+=${DOT_OFFSET} ${PULSE_LINE * 100}%`,
        toggleActions: "play none none reverse",
      };
      if (mode === "block") {
        gsap.fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)", yPercent: 18 },
          {
            clipPath: "inset(0% 0% -10% 0%)",
            yPercent: 0,
            duration: sec(dur.reveal),
            ease: gsapEase.expo,
            scrollTrigger,
          },
        );
        return;
      }
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 110,
            duration: sec(dur.reveal),
            ease: gsapEase.expo,
            stagger: sec(stagger.strong),
            scrollTrigger,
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
