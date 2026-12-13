"use client";

import { useSyncExternalStore } from "react";
import type { BusinessId, ModuleId, PainId, ScenarioId } from "@/content/types";
import { businessCopy, businessOrder, scenarios } from "@/content/business";
import type { SimEventId } from "@/content/simulator";

/**
 * Tiny external stores (no provider needed) shared by distant sections:
 * - pain: picked in "Sistema vivo" or in the booking flow (one shared choice).
 * - demoModules: modules added with "Incluir en mi demo" in the module panels, sent with the booking.
 * - bookingOpen: the booking sheet/dialog, opened from any "Agendar cita" button.
 * - motionPaused: the in-page "Pausar movimiento" control (WCAG 2.2.2), honored by every looping animation.
 */
function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next: T) => {
      if (Object.is(next, value)) return;
      value = next;
      listeners.forEach((l) => l());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const painStore = createStore<PainId>("all");
export const motionPausedStore = createStore<boolean>(false);
export const demoModulesStore = createStore<readonly ModuleId[]>([]);
export const bookingOpenStore = createStore<boolean>(false);

/** Live status for the header pill: a short message while something flows through the system. */
export const activityStore = createStore<string | null>(null);

let bookingOrigin: DOMRect | null = null;
/** Opens the booking sheet/dialog; `from` is the tapped button, so the dialog can grow out of it. */
export const openBooking = (from?: Element) => {
  bookingOrigin = from?.getBoundingClientRect() ?? null;
  bookingOpenStore.set(true);
};
/** The rect of the button that opened booking (read once by the dialog). */
export const takeBookingOrigin = () => {
  const r = bookingOrigin;
  bookingOrigin = null;
  return r;
};

export const setDemoModules = (ids: readonly ModuleId[]) => demoModulesStore.set([...ids]);
export const addDemoModules = (ids: readonly ModuleId[]) => {
  const cur = demoModulesStore.get();
  const next = [...cur, ...ids.filter((id) => !cur.includes(id))];
  if (next.length !== cur.length) demoModulesStore.set(next);
};

let activityTimer: ReturnType<typeof setTimeout> | undefined;
let sequenceTimers: ReturnType<typeof setTimeout>[] = [];
const clearSequence = () => {
  sequenceTimers.forEach(clearTimeout);
  sequenceTimers = [];
};
/**
 * Plays timed pill messages in sync with an on-page animation, then rests. A new call (or a
 * flashActivity) cancels the running one, so re-runs retarget instead of queueing.
 */
export function sequenceActivity(steps: readonly { at: number; text: string }[], endMs: number) {
  clearTimeout(activityTimer);
  clearSequence();
  steps.forEach(({ at, text }) => sequenceTimers.push(setTimeout(() => activityStore.set(text), at)));
  sequenceTimers.push(setTimeout(() => activityStore.set(null), endMs));
}

/** Shows `text` in the header pill for `ms`, then returns to the resting status. */
export function flashActivity(text: string, ms: number) {
  clearTimeout(activityTimer);
  clearSequence();
  activityStore.set(text);
  activityTimer = setTimeout(() => activityStore.set(null), ms);
}

export function useActivity(): string | null {
  return useSyncExternalStore(activityStore.subscribe, activityStore.get, activityStore.get);
}

export function useDemoModules(): [readonly ModuleId[], (id: ModuleId) => void] {
  const value = useSyncExternalStore(demoModulesStore.subscribe, demoModulesStore.get, demoModulesStore.get);
  const toggle = (id: ModuleId) => {
    const cur = demoModulesStore.get();
    demoModulesStore.set(cur.includes(id) ? cur.filter((m) => m !== id) : [...cur, id]);
  };
  return [value, toggle];
}

export function useBookingOpen(): [boolean, (v: boolean) => void] {
  const value = useSyncExternalStore(bookingOpenStore.subscribe, bookingOpenStore.get, bookingOpenStore.get);
  return [value, bookingOpenStore.set];
}

export function usePain(): [PainId, (p: PainId) => void] {
  const value = useSyncExternalStore(painStore.subscribe, painStore.get, painStore.get);
  return [value, painStore.set];
}

export function useMotionPaused(): [boolean, (v: boolean) => void] {
  const value = useSyncExternalStore(
    motionPausedStore.subscribe,
    motionPausedStore.get,
    motionPausedStore.get,
  );
  return [value, motionPausedStore.set];
}

/* ── Journey ("recorrido"): business type, chapter and the meaningful things the visitor did ── */

const BUSINESS_KEY = "sx-business";

function readBusiness(): BusinessId | null {
  if (typeof window === "undefined") return null;
  try {
    const v = sessionStorage.getItem(BUSINESS_KEY);
    return v && (businessOrder as readonly string[]).includes(v) ? (v as BusinessId) : null;
  } catch {
    return null;
  }
}

/** Answer to "¿Qué tipo de negocio tienes?". Null = unanswered (default distribuidora example). */
export const businessStore = createStore<BusinessId | null>(readBusiness());

export function setBusiness(id: BusinessId | null) {
  businessStore.set(id);
  try {
    if (id) sessionStorage.setItem(BUSINESS_KEY, id);
    else sessionStorage.removeItem(BUSINESS_KEY);
  } catch {
    /* private mode: React state is enough */
  }
}

const serverNull = () => null;
export function useBusiness(): BusinessId | null {
  return useSyncExternalStore(businessStore.subscribe, businessStore.get, serverNull);
}

/** Scenario copy for the current answer (the distribuidora example while unanswered). */
export function useScenario() {
  const business = useBusiness();
  const scenarioId: ScenarioId = business ? businessCopy.items[business].scenario : "distribuidora";
  return { business, scenarioId, scenario: scenarios[scenarioId] };
}

export type Journey = {
  /** The visitor picked a pain chip (in "Arma tu sistema" or the booking flow). */
  painPicked: boolean;
  /** "Probar mi sistema" ran at least once. */
  tested: boolean;
  /** Moments of the simulated day the visitor watched. */
  day: readonly SimEventId[];
  /** The booking was sent: the header pill rests on "Cita lista". */
  booked?: boolean;
};

export const journeyStore = createStore<Journey>({ painPicked: false, tested: false, day: [] });

export function noteJourney(patch: Partial<Journey>) {
  const cur = journeyStore.get();
  const day = patch.day ? [...new Set([...cur.day, ...patch.day])] : cur.day;
  const next = { ...cur, ...patch, day };
  if (
    next.painPicked !== cur.painPicked ||
    next.tested !== cur.tested ||
    next.booked !== cur.booked ||
    day.length !== cur.day.length
  ) {
    journeyStore.set(next);
  }
}

export function useJourney(): Journey {
  return useSyncExternalStore(journeyStore.subscribe, journeyStore.get, journeyStore.get);
}

/** Index of the chapter currently on screen (0-based), written by the thread. */
export const chapterStore = createStore<number>(0);

export function useChapter(): number {
  return useSyncExternalStore(chapterStore.subscribe, chapterStore.get, chapterStore.get);
}

/** A light tap on supporting phones only (coarse pointer); never on desktop. */
export function haptic() {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator && window.matchMedia("(pointer: coarse)").matches) {
      navigator.vibrate(8);
    }
  } catch {
    /* unsupported */
  }
}
