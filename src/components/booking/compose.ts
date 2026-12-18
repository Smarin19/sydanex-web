import { copy, fmt, site } from "@/content";
import { businessCopy } from "@/content/business";
import { simEvents, simTotals, type SimEventId } from "@/content/simulator";
import type { BusinessId, ModuleId, PainId, ScenarioId, TimeSlot } from "@/content/types";
import { whatsappUrl } from "@/lib/whatsapp";

export type BookingRequest = {
  name: string;
  phone: string;
  company: string;
  time: TimeSlot;
  pain: PainId;
  modules: readonly ModuleId[];
  /** Business type picked with BusinessSwitch (null = unanswered). */
  business?: BusinessId | null;
  /** What the visitor saw in the page's simulated day, already phrased (see daySummary). */
  day?: string | null;
};

/** "2 pedidos salvados y 2,5 horas fuera del Excel" (whole day) or "2 de 4 momentos del día". */
export function daySummary(day: readonly SimEventId[], scenario: ScenarioId): string | null {
  if (day.length === 0) return null;
  const p = copy.journey.payoff;
  if (day.length < simEvents.length) return fmt(p.dayPartial, { n: day.length });
  const before = simTotals(day, "before", scenario);
  const after = simTotals(day, "after", scenario);
  return fmt(p.dayFull, {
    saved: before.lost - after.lost,
    hours: (before.hours - after.hours).toLocaleString("es-CO"),
  });
}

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
    r.business ? `• ${m.business}: ${businessCopy.items[r.business].label}` : null,
    `• ${m.pain}: ${copy.system.pains[r.pain].label}`,
    mods ? `• ${m.modules}: ${mods}` : null,
    r.day ? `• ${m.day}: ${r.day}` : null,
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
      business: r.business ? businessCopy.items[r.business].label : "",
      modules: r.modules.map((id) => copy.system.modules[id].label).join(", "),
    };
    for (const [k, v] of Object.entries(params)) if (v) url.searchParams.set(k, v);
    return { kind: "booking", url: url.toString() };
  }
  return { kind: "whatsapp", url: whatsappUrl(bookingSummary(r)) };
}
