"use client";

import { useSyncExternalStore } from "react";
import type { ModuleId, PainId } from "@/content/types";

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

export const openBooking = () => bookingOpenStore.set(true);

export const setDemoModules = (ids: readonly ModuleId[]) => demoModulesStore.set([...ids]);
export const addDemoModules = (ids: readonly ModuleId[]) => {
  const cur = demoModulesStore.get();
  const next = [...cur, ...ids.filter((id) => !cur.includes(id))];
  if (next.length !== cur.length) demoModulesStore.set(next);
};

let activityTimer: ReturnType<typeof setTimeout> | undefined;
/** Shows `text` in the header pill for `ms`, then returns to the resting status. */
export function flashActivity(text: string, ms: number) {
  clearTimeout(activityTimer);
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
