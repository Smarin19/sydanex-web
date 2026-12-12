"use client";

/**
 * Handshake between the preloader and the hero:
 * - the hero signals when its first frame is on screen (or when it falls back to the static mark);
 * - the preloader signals when it has handed off, so the headline reveal can play.
 */
type Flag = { done: boolean; listeners: Set<() => void> };
const heroReady: Flag = { done: false, listeners: new Set() };
const introDone: Flag = { done: false, listeners: new Set() };

function fire(flag: Flag) {
  if (flag.done) return;
  flag.done = true;
  flag.listeners.forEach((l) => l());
  flag.listeners.clear();
}
function on(flag: Flag, cb: () => void): () => void {
  if (flag.done) {
    cb();
    return () => {};
  }
  flag.listeners.add(cb);
  return () => flag.listeners.delete(cb);
}

export const signalHeroReady = () => fire(heroReady);
export const onHeroReady = (cb: () => void) => on(heroReady, cb);
export const signalIntroDone = () => fire(introDone);
export const onIntroDone = (cb: () => void) => on(introDone, cb);
export const isIntroDone = () => introDone.done;
