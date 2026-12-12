"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useBookingOpen } from "@/lib/stores";

const loadModal = () => import("./BookingModal");
// vaul and the flow stay out of the first paint: fetched when the browser is idle or on first open.
const BookingModal = dynamic(loadModal, { ssr: false });

/** Mounted once in the root layout; every "Agendar cita" button opens it through the shared store. */
export function BookingRoot() {
  const [open, setOpen] = useBookingOpen();
  // Mount on first open, then keep it mounted so the sheet can animate out.
  const [mounted, setMounted] = useState(false);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 2500));
    idle(() => void loadModal());
  }, []);

  return mounted ? <BookingModal open={open} onOpenChange={setOpen} /> : null;
}
