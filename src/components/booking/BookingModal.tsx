"use client";

import { useEffect, useId, useRef } from "react";
import { Drawer } from "vaul";
import { useMediaQuery } from "@/lib/use-media";
import { BookingFlow } from "./BookingFlow";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

/**
 * Desktop: a centered native <dialog> (showModal gives the focus trap, Esc and the inert page).
 * Phones: Emil Kowalski's vaul bottom sheet (drag to dismiss, Radix focus trap, keyboard-aware).
 */
export default function BookingModal({ open, onOpenChange }: Props) {
  const desktop = useMediaQuery("(min-width: 48rem)");
  return desktop ? (
    <CenterDialog open={open} onOpenChange={onOpenChange} />
  ) : (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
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

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-lenis-prevent
      onClose={() => onOpenChange(false)}
      // A click on the dialog box itself (not its content) is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && onOpenChange(false)}
      className="booking-dialog m-auto max-h-[min(90svh,52rem)] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto rounded-[14px] border border-line-strong bg-surface p-0 text-text"
    >
      {open && (
        <div className="p-8">
          <BookingFlow titleId={titleId} onClose={() => onOpenChange(false)} />
        </div>
      )}
    </dialog>
  );
}
