"use client";

import { useEffect, useState } from "react";
import { copy } from "@/content";
import { useBookingOpen } from "@/lib/stores";
import { cn } from "@/lib/cn";
import { BookingButton } from "./BookingButton";

/**
 * Phones only: a bottom "Agendar cita" bar once the hero has scrolled away. Hidden again over the
 * final booking section (it is right there) and while the sheet is open.
 */
export function StickyBookingBar() {
  const [pastHero, setPastHero] = useState(false);
  const [atContact, setAtContact] = useState(false);
  const [open] = useBookingOpen();

  useEffect(() => {
    const hero = document.getElementById("inicio");
    const contact = document.getElementById("contacto");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0);
        if (e.target === contact) setAtContact(e.isIntersecting);
      }
    });
    if (hero) io.observe(hero);
    if (contact) io.observe(contact);
    return () => io.disconnect();
  }, []);

  const show = pastHero && !atContact && !open;

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-[var(--z-sticky)] border-t border-line bg-bg/92 px-[var(--gutter)] pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-[translate,opacity] duration-300 ease-[var(--ease-out-strong)] md:hidden",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
      )}
    >
      <div className="flex items-center gap-4">
        <p className="min-w-0 flex-1 text-step--2 leading-tight text-muted">{copy.booking.stickyNote}</p>
        <BookingButton className="min-h-12 flex-1" />
      </div>
    </div>
  );
}
