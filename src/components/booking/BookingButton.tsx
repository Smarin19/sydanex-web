"use client";

import type { ReactNode } from "react";
import { CalendarCheck } from "@phosphor-icons/react";
import { copy } from "@/content";
import { openBooking } from "@/lib/stores";
import { cn } from "@/lib/cn";

type Props = {
  className?: string;
  /** Defaults to the shared label, copy.cta ("Agendar cita"). */
  children?: ReactNode;
  icon?: boolean;
  onClick?: () => void;
};

/** Every "Agendar cita" on the page: opens the booking sheet (phones) or dialog (desktop). */
export function BookingButton({ className, children, icon = true, onClick }: Props) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(e) => {
        onClick?.();
        openBooking(e.currentTarget);
      }}
      className={cn("btn btn-primary", className)}
    >
      {icon && <CalendarCheck aria-hidden size={18} weight="bold" />}
      {children ?? copy.cta}
    </button>
  );
}
