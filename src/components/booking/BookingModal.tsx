"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Drawer } from "vaul";
import { useMediaQuery } from "@/lib/use-media";
import { BookingFlow } from "./BookingFlow";
import { handBackToPill, takeHandBack } from "@/lib/choreo";
import { dur, ease, prefersReducedMotion } from "@/lib/motion";
import { takeBookingOrigin } from "@/lib/stores";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

/**
 * Desktop: a centered native <dialog> (showModal gives the focus trap, Esc and the inert page).
 * Phones: Emil Kowalski's vaul bottom sheet (drag to dismiss, Radix focus trap, keyboard-aware).
 */
export default function BookingModal({ open, onOpenChange }: Props) {
  const desktop = useMediaQuery("(min-width: 48rem)");

  // Phones: when the virtual keyboard opens (the visual viewport shrinks), keep the focused field
  // visible inside the sheet's own scroller instead of leaving it under the keyboard.
  useEffect(() => {
    if (desktop || !open) return;
    const vv = window.visualViewport;
    const target = vv ?? window;
    const onResize = () => {
      const el = document.activeElement;
      if (!(el instanceof HTMLElement) || !el.closest("[data-vaul-drawer]")) return;
      if (!el.matches("input, textarea, select")) return;
      requestAnimationFrame(() => el.scrollIntoView({ block: "center", behavior: "instant" }));
    };
    target.addEventListener("resize", onResize);
    return () => target.removeEventListener("resize", onResize);
  }, [desktop, open]);

  return desktop ? (
    <CenterDialog open={open} onOpenChange={onOpenChange} />
  ) : (
    <Drawer.Root
      open={open}
      onOpenChange={onOpenChange}
      onAnimationEnd={(isOpen) => {
        // The sheet is down: the confirmation rises from where it was to the header pill.
        if (!isOpen && takeHandBack()) handBackToPill({ x: window.innerWidth / 2, y: window.innerHeight - 80 });
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[var(--z-dialog)] bg-[rgb(5_8_18/0.72)]" />
        <Drawer.Content
          aria-describedby={undefined}
          data-lenis-prevent
          className="fixed inset-x-0 bottom-0 z-[var(--z-dialog)] flex max-h-[94svh] flex-col rounded-t-[18px] border-t border-line-strong bg-surface outline-none"
        >
          <Drawer.Handle className="mt-3 !h-1.5 !w-11 !bg-n-7" />
          <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-4">
            <BookingFlow TitleAs={Drawer.Title} onClose={() => onOpenChange(false)} />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function CenterDialog({ open, onOpenChange }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Content stays mounted while the dialog animates out.
  const [rendered, setRendered] = useState(open);
  if (open && !rendered) setRendered(true);
  const anim = useRef<Animation | null>(null);

  // Opens out of the tapped "Agendar cita" (origin-aware scale) and closes back into it, faster.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const reduce = prefersReducedMotion();
    if (open && !d.open) {
      anim.current?.cancel();
      d.removeAttribute("data-closing");
      d.showModal();
      const o = takeBookingOrigin();
      const r = d.getBoundingClientRect();
      const ox = o ? o.left + o.width / 2 - r.left : r.width / 2;
      const oy = o ? o.top + o.height / 2 - r.top : r.height / 2;
      d.style.setProperty("--dialog-origin", `${ox.toFixed(0)}px ${oy.toFixed(0)}px`);
      anim.current = d.animate(
        reduce
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: "scale(0.9)" },
              { opacity: 1, transform: "scale(1)" },
            ],
        { duration: reduce ? 150 : dur.panel + 40, easing: ease.out },
      );
    }
    if (!open && d.open) {
      d.setAttribute("data-closing", "");
      const out = d.animate(
        reduce
          ? [{ opacity: 1 }, { opacity: 0 }]
          : [
              { opacity: 1, transform: "scale(1)" },
              { opacity: 0, transform: "scale(0.94)" },
            ],
        { duration: reduce ? 120 : dur.exit, easing: ease.out, fill: "forwards" },
      );
      anim.current = out;
      out.finished.then(
        () => {
          const r = d.getBoundingClientRect();
          d.close();
          d.removeAttribute("data-closing");
          out.cancel();
          setRendered(false);
          if (takeHandBack()) handBackToPill({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
        },
        () => {},
      );
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-lenis-prevent
      onClose={() => onOpenChange(false)}
      // Esc: animate out instead of the native instant close.
      onCancel={(e) => {
        e.preventDefault();
        onOpenChange(false);
      }}
      // A click on the dialog box itself (not its content) is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && onOpenChange(false)}
      className="booking-dialog m-auto max-h-[min(90svh,52rem)] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto rounded-[14px] border border-line-strong bg-surface p-0 text-text"
    >
      {rendered && (
        <div className="p-8">
          <BookingFlow titleId={titleId} onClose={() => onOpenChange(false)} />
        </div>
      )}
    </dialog>
  );
}
