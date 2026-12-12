"use client";

import { useSyncExternalStore } from "react";
import type { PainId } from "@/content/types";

/**
 * Tiny external stores (no provider needed) shared by distant sections:
 * - pain: picked in "Sistema vivo", reused to prefill the WhatsApp message in the contact section.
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
