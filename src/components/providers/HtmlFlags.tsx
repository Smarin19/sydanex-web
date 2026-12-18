"use client";

import { useLayoutEffect } from "react";

/**
 * Re-applies the flags the inline boot script puts on <html> before hydration (`data-js`, and
 * `data-preloader="skip"` on repeat visits or reduced motion).
 *
 * Why: when hydration of the document fails, React client-renders it and resets <html>'s
 * attributes. Netlify triggers exactly that by injecting an HTML comment into <head> ("This site is
 * hosted on Netlify..."), which made production lose `data-js`: the hero fell back to its no-JS
 * look (static S at full opacity, no scroll-driven assembly, no load-in fade). With a normal
 * hydration this is a no-op. Rendered first in <body>, so it runs before every other layout effect.
 */
export function HtmlFlags() {
  useLayoutEffect(() => {
    const d = document.documentElement;
    if (d.hasAttribute("data-js")) return;
    d.setAttribute("data-js", "");
    try {
      if (sessionStorage.getItem("sx-intro") || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        d.setAttribute("data-preloader", "skip");
      }
    } catch {
      d.setAttribute("data-preloader", "skip");
    }
  }, []);
  return null;
}
