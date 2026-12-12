"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/content";
import { plateIndex, plates } from "@/content/nucleo";
import { nucleo } from "@/lib/nucleo-state";
import { cn } from "@/lib/cn";

/** Pain rows; the one crossing the middle of the viewport (or hovered) misregisters its plate. */
export function PainRows() {
  const items = copy.pains.items;
  const list = useRef<HTMLOListElement>(null);
  const [inView, setInView] = useState(-1);
  const [hover, setHover] = useState(-1);
  const active = hover >= 0 ? hover : inView;

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-row]"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setInView(Number((e.target as HTMLElement).dataset.row));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    rows.forEach((r) => io.observe(r));
    const outer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) setInView(-1);
    });
    outer.observe(el);
    return () => {
      io.disconnect();
      outer.disconnect();
    };
  }, []);

  useEffect(() => {
    nucleo.misregister = active >= 0 ? plateIndex(items[active].plate) : -1;
    window.dispatchEvent(new Event("nucleo:wake"));
  }, [active, items]);

  return (
    <ol ref={list} className="mt-14 border-b border-line">
      {items.map((item, i) => {
        const plate = plates[plateIndex(item.plate)];
        return (
          <li
            key={item.title}
            data-row={i}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
            onPointerLeave={() => setHover(-1)}
            className="grid gap-x-[var(--gutter)] gap-y-3 border-t border-line py-8 sm:grid-cols-[1fr_auto]"
          >
            <div>
              <h3 className="t-h3">{item.title}</h3>
              <p className="mt-2 text-muted">{item.detail}</p>
            </div>
            <p
              className={cn(
                "flex items-center gap-3 self-start t-micro transition-colors duration-[180ms] sm:pt-2",
                active === i ? "text-fg" : "text-subtle",
              )}
            >
              <span>{copy.pains.fixedBy}</span>
              <span className="t-mono">{plate.code}</span>
              <span>{copy.nucleo.plates[plate.id].name}</span>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
