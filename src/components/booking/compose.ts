import { copy, site } from "@/content";
import type { ModuleId, PainId, TimeSlot } from "@/content/types";
import { whatsappUrl } from "@/lib/whatsapp";

export type BookingRequest = {
  name: string;
  phone: string;
  company: string;
  time: TimeSlot;
  pain: PainId;
  modules: readonly ModuleId[];
};

/** Plain-text summary, one fact per line, used for the WhatsApp message and the booking notes. */
export function bookingSummary(r: BookingRequest): string {
  const m = copy.booking.message;
  const mods = r.modules.map((id) => copy.system.modules[id].label).join(", ");
  return [
    m.greeting,
    "",
    `• ${m.name}: ${r.name}`,
    r.company ? `• ${m.company}: ${r.company}` : null,
    `• ${m.phone}: ${r.phone}`,
    `• ${m.pain}: ${copy.system.pains[r.pain].label}`,
    mods ? `• ${m.modules}: ${mods}` : null,
    `• ${m.time}: ${copy.booking.times[r.time]}`,
    "",
    m.consent,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

/** Where "Agendar cita" sends the visitor: the booking page when configured, otherwise WhatsApp. */
export function bookingTarget(r: BookingRequest): { kind: "booking" | "whatsapp"; url: string } {
  if (site.bookingUrl) {
    const url = new URL(site.bookingUrl);
    const params: Record<string, string> = {
      name: r.name,
      notes: bookingSummary(r),
      phone: r.phone,
      company: r.company,
      time: copy.booking.times[r.time],
      pain: copy.system.pains[r.pain].label,
      modules: r.modules.map((id) => copy.system.modules[id].label).join(", "),
    };
    for (const [k, v] of Object.entries(params)) if (v) url.searchParams.set(k, v);
    return { kind: "booking", url: url.toString() };
  }
  return { kind: "whatsapp", url: whatsappUrl(bookingSummary(r)) };
}
