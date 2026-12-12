"use client";

/**
 * Mutable state shared by the DOM sections and the Núcleo scene. Plain objects, no React state:
 * the scene reads them every frame, the DOM writes them on scroll/pointer/clicks. No three.js here,
 * so sections can import it without pulling the 3D chunk.
 */

/** Where the object sits and how it behaves (03 §5.9: hero → sequence → pains → picker → contact). */
export type AnchorKind = "hero" | "sequence" | "pains" | "system" | "contact";

export type Anchor = { el: HTMLElement; kind: AnchorKind };

/** DOM overlay for one exploded-view callout: endpoint square, leader line, cross + label. */
export type CalloutEls = {
  label: HTMLElement;
  line: SVGLineElement;
  dot: SVGRectElement;
};

export const nucleo = {
  anchors: new Set<Anchor>(),
  /** 0..1 progress through the pinned sequence track (written by the sequence section). */
  sequence: { progress: 0 },
  /** Module picker: plate index opened in the exploded view, -1 for none. */
  selected: -1,
  /** Pain picker: plate index that slides out like a drawer, -1 for none (whole system). */
  drawer: -1,
  /** Pains section: plate index slipping out of register, -1 for none. */
  misregister: -1,
  /** performance.now() of the last "integrated" pulse request (contact form valid / submitted). */
  pulseAt: -1e9,
  /** Pointer in -1..1 (fine pointers only). */
  pointer: { x: 0, y: 0, active: false },
  callouts: [] as (CalloutEls | null)[],
  /** Element the callouts are positioned in (the sticky sequence stage). */
  calloutStage: null as HTMLElement | null,
};

export function registerAnchor(el: HTMLElement, kind: AnchorKind): () => void {
  const anchor = { el, kind };
  nucleo.anchors.add(anchor);
  return () => {
    nucleo.anchors.delete(anchor);
  };
}

/** Ask the scene to redraw (it renders on demand). Sections call this after writing to `nucleo`. */
export function wakeNucleo() {
  window.dispatchEvent(new Event("nucleo:wake"));
}

export function requestPulse() {
  nucleo.pulseAt = performance.now();
  wakeNucleo();
}

// --- render mode -------------------------------------------------------------------------------
// "webgl" draws the 3D object; "static" shows the engineering drawings (reduced motion, no WebGL,
// failed context). The inline boot script sets "static" before first paint for reduced motion.

export type NucleoMode = "pending" | "webgl" | "static";

export function setNucleoMode(mode: NucleoMode) {
  document.documentElement.setAttribute("data-nucleo", mode);
}

export function canUseWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    return Boolean(gl);
  } catch {
    return false;
  }
}

// --- load progress for the preloader -------------------------------------------------------------
// Real stages, weighted: fonts, the 3D chunk, scene build, shader compile, first frame.

const weights = { fonts: 0.2, chunk: 0.3, scene: 0.2, compile: 0.2, frame: 0.1 } as const;
export type LoadStage = keyof typeof weights;
const done = new Set<LoadStage>();
const progressListeners = new Set<(p: number) => void>();

export function reportStage(stage: LoadStage) {
  if (done.has(stage)) return;
  done.add(stage);
  const p = loadProgress();
  progressListeners.forEach((l) => l(p));
}

/** In static mode only the fonts matter: mark the 3D stages as done. */
export function skipSceneStages() {
  (["chunk", "scene", "compile", "frame"] as const).forEach(reportStage);
}

export function loadProgress(): number {
  let p = 0;
  done.forEach((s) => (p += weights[s]));
  return Math.min(1, p);
}

export function onLoadProgress(cb: (p: number) => void): () => void {
  progressListeners.add(cb);
  cb(loadProgress());
  return () => progressListeners.delete(cb);
}
