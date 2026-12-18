"use client";

import type { ReactNode } from "react";
import { CalendarCheck, WhatsappLogo } from "@phosphor-icons/react";
import { copy } from "@/content";
import { openBooking } from "@/lib/stores";
import { cn } from "@/lib/cn";

type Props = {
  className?: string;
  /** Defaults to the shared label, copy.cta ("Agendar cita"). */
  children?: ReactNode;
  /** Calendar glyph by default; "whatsapp" names the channel the flow ends in (hero CTA). */
  icon?: boolean | "whatsapp";
  onClick?: () => void;
};

/** Every "Agendar cita" on the page: opens the booking sheet (phones) or dialog (desktop). */
export function BookingButton({ className, children, icon = true, onClick }: Props) {
  const Icon = icon === "whatsapp" ? WhatsappLogo : CalendarCheck;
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
      {icon && <Icon aria-hidden size={icon === "whatsapp" ? 20 : 18} weight="bold" />}
      {children ?? copy.cta}
    </button>
  );
}
