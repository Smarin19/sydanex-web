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

export const openBooking = () => bookingOpenStore.set(true);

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
