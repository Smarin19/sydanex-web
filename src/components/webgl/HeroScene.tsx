"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Vector2, Vector3, Vector4, type Points, type ShaderMaterial } from "three";
import { MARK_PX } from "@/components/brand/mark-assets";
import { withBase } from "@/lib/base-path";
import { motionEase } from "@/lib/motion";
import { fragmentShader, vertexShader } from "./shaders";
import type { HeroSignals } from "./types";

/**
 * The single WebGL piece of the site (lazy-loaded, hero only): ~6k to 16k instanced points.
 * At rest they drift as chaos and the cursor pushes them; scroll progress pulls them into the S.
 * The S is the OFFICIAL isotype: targets and colours are sampled from its pixels (opaque pixels,
 * their own RGB), and once the cloud has converged it crossfades to the real image in the same box,
 * so what rests on screen is the official raster pixel for pixel (reversed when scrolling back).
 */

/** Deterministic PRNG so the formed mark looks identical on every visit. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type MarkSample = { targets: Float32Array; colors: Float32Array };
const SAMPLE_SRC = "/brand/isotipo-s-256.webp";
const MARK_ASPECT = MARK_PX.width / MARK_PX.height;
/** Damped scroll-progress window of the crossfade: scroll-linked, reversible, eased with the shared curve. */
const REST_FROM = 0.93;
const REST_TO = 1;

/** Uniform samples over the official mark's opaque pixels: xy normalized by its height, y up, centered. */
function sampleOfficial(img: HTMLImageElement, count: number, seed = 7): MarkSample {
  const H = 256;
  const W = Math.round(H * MARK_ASPECT);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, W, H);
  const data = g.getImageData(0, 0, W, H).data;
  const opaque: number[] = [];
  for (let i = 0; i < W * H; i++) if (data[i * 4 + 3] >= 160) opaque.push(i);
  const rand = mulberry32(seed);
  const targets = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let k = 0; k < count; k++) {
    const i = opaque[Math.floor(rand() * opaque.length)] ?? 0;
    const x = (i % W) + rand();
    const y = Math.floor(i / W) + rand();
    const [r, gr, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
    targets[k * 3] = (x - W / 2) / H;
    targets[k * 3 + 1] = -(y - H / 2) / H;
    targets[k * 3 + 2] = 0.3 * r + 0.59 * gr + 0.11 * b < 70 ? 1 : 0;
    colors[k * 3] = r / 255;
    colors[k * 3 + 1] = gr / 255;
    colors[k * 3 + 2] = b / 255;
  }
  return { targets, colors };
}

/** cubic-bezier(x1, y1, x2, y2) evaluated at x (the site's shared curves, for the rest crossfade). */
function bezier([x1, y1, x2, y2]: readonly number[], x: number) {
  const f = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid, x1, x2) < x) lo = mid;
    else hi = mid;
  }
  return f((lo + hi) / 2, y1, y2);
}

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

function buildGeometry(count: number, { targets, colors }: MarkSample): BufferGeometry {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  const rand = mulberry32(42);
  // A few dense piles (the notebook, the spreadsheet, the chat) inside a loose cloud.
  const piles = Array.from({ length: 6 }, () => [rand() * 1.5 - 0.75, rand() * 1.5 - 0.75]);
  for (let i = 0; i < count; i++) {
    let x: number;
    let y: number;
    if (rand() < 0.4) {
      const [cx, cy] = piles[i % piles.length];
      const r = Math.sqrt(-2 * Math.log(Math.max(rand(), 1e-6))) * 0.17;
      const a = rand() * Math.PI * 2;
      x = cx + Math.cos(a) * r;
      y = cy + Math.sin(a) * r * 0.8;
    } else {
      x = rand() * 2 - 1;
      y = rand() * 2 - 1;
    }
    positions[i * 3] = Math.max(-1.15, Math.min(1.15, x));
    positions[i * 3 + 1] = Math.max(-1.15, Math.min(1.15, y));
    positions[i * 3 + 2] = 0;
    seeds[i * 4] = rand();
    seeds[i * 4 + 1] = rand();
    seeds[i * 4 + 2] = rand();
    seeds[i * 4 + 3] = rand();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aTarget", new BufferAttribute(targets, 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seeds, 4));
  geometry.setAttribute("aColor", new BufferAttribute(colors, 3));
  return geometry;
}

type FieldProps = {
  signalsRef: RefObject<HeroSignals>;
  count: number;
  sample: MarkSample;
  restRef: RefObject<HTMLImageElement | null>;
  onReady: () => void;
};

function ParticleField({ signalsRef, count, sample, restRef, onReady }: FieldProps) {
  const setDpr = useThree((s) => s.setDpr);
  const geometry = useMemo(() => buildGeometry(count, sample), [count, sample]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRest: { value: 0 },
      uProgress: { value: 0 },
      uMarkCenter: { value: new Vector2() },
      uMarkScale: { value: 400 },
      uChaosCenter: { value: new Vector2() },
      uChaosHalf: { value: new Vector2(300, 300) },
      uPointer: { value: new Vector3(-9999, -9999, 0) },
      uTextRect: { value: new Vector4() },
      uPixelRatio: { value: 1 },
      uSize: { value: count > 9000 ? 2.4 : 2.1 },
      uChaos: { value: hex("#6E7483") },
    }),
    [count],
  );
  // Uniforms are created once per count and then driven through the material ref every frame.
  const pointsRef = useRef<Points>(null);
  const materialRef = useRef<ShaderMaterial>(null);
  const smooth = useRef({ progress: 0, px: -9999, py: -9999, active: 0, box: "" });
  const perf = useRef({ frames: 0, time: 0, dpr: 0, sent: false, trimmed: false });

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    const material = materialRef.current;
    const signals = signalsRef.current;
    if (!material || !signals) return;
    const dt = Math.min(delta, 1 / 20);
    const u = material.uniforms;
    const s = smooth.current;
    const w = state.size.width;
    const h = state.size.height;

    if (!signals.paused.value) u.uTime.value += dt;

    // Frame-rate independent damping (Lenis-style damp) so motion never snaps.
    s.progress += (signals.progress.value - s.progress) * (1 - Math.exp(-dt * 6));
    u.uProgress.value = s.progress;

    const tx = signals.pointer.x - w / 2;
    const ty = h / 2 - signals.pointer.y;
    if (s.px < -9000) {
      s.px = tx;
      s.py = ty;
    }
    const kp = 1 - Math.exp(-dt * 9);
    s.px += (tx - s.px) * kp;
    s.py += (ty - s.py) * kp;
    s.active += (signals.pointer.active - s.active) * (1 - Math.exp(-dt * 3.5));
    u.uPointer.value.set(s.px, s.py, signals.paused.value ? 0 : s.active);

    const L = signals.layout.current;
    if (L) {
      u.uMarkCenter.value.set(L.markX - w / 2, h / 2 - L.markY);
      u.uMarkScale.value = L.markH;
      u.uChaosCenter.value.set(L.chaosX - w / 2, h / 2 - L.chaosY);
      u.uChaosHalf.value.set(L.chaosHalfW, L.chaosHalfH);
      const [left, right, top, bottom] = signals.layout.textRect;
      u.uTextRect.value.set(left - w / 2, right - w / 2, h / 2 - bottom, h / 2 - top);
    }
    u.uPixelRatio.value = state.viewport.dpr;

    // Rest: as the cloud converges, crossfade it to the official image (same box). Scroll-linked on the
    // damped progress, so it follows the scroll both ways with no jump (about 350ms at a normal scroll).
    const rest = bezier(motionEase.inOut, Math.max(0, Math.min(1, (s.progress - REST_FROM) / (REST_TO - REST_FROM))));
    u.uRest.value = rest;
    const img = restRef.current;
    if (img && L) {
      const box = `${L.markX.toFixed(1)},${L.markY.toFixed(1)},${L.markH.toFixed(1)}`;
      if (box !== s.box) {
        s.box = box;
        img.style.height = `${L.markH}px`;
        img.style.width = `${L.markH * MARK_ASPECT}px`;
        img.style.transform = `translate3d(${L.markX - (L.markH * MARK_ASPECT) / 2}px, ${L.markY - L.markH / 2}px, 0)`;
      }
      img.style.opacity = rest.toFixed(3);
    }

    // Adaptive quality: lower the pixel ratio, then the particle count, if frames drop.
    const p = perf.current;
    if (!p.sent) {
      p.sent = true;
      requestAnimationFrame(onReady);
    }
    p.frames++;
    p.time += delta;
    if (p.time > 1.5) {
      const fps = p.frames / p.time;
      p.frames = 0;
      p.time = 0;
      const dpr = state.viewport.dpr;
      if (fps < 45 && dpr > 1) {
        setDpr(Math.max(1, dpr - 0.35));
      } else if (fps < 32 && !p.trimmed) {
        p.trimmed = true;
        pointsRef.current?.geometry.setDrawRange(0, Math.floor(count * 0.55));
      }
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        args={[
          {
            uniforms,
            vertexShader,
            fragmentShader,
            transparent: true,
            depthWrite: false,
            depthTest: false,
          },
        ]}
      />
    </points>
  );
}

type SceneProps = {
  signalsRef: RefObject<HeroSignals>;
  active: boolean;
  onReady: () => void;
  onFail: () => void;
};

export default function HeroScene({ signalsRef, active, onReady, onFail }: SceneProps) {
  // Lighter on phones: fewer particles and a lower pixel-ratio cap.
  const restRef = useRef<HTMLImageElement>(null);
  const [sample, setSample] = useState<MarkSample | null>(null);
  const [count, maxDpr] = useMemo(() => {
    const w = window.innerWidth;
    if (w >= 1280) return [16000, 1.75];
    if (w >= 768) return [11000, 1.75];
    // Small phones (most traffic from Instagram/WhatsApp): the S is smaller there, so fewer
    // particles keep the same density while cutting vertex work under CPU pressure.
    if (w < 480) return [3600, 1.35];
    return [4500, 1.5];
  }, []);

  const failRef = useRef(onFail);
  useEffect(() => {
    failRef.current = onFail;
  }, [onFail]);

  // The official isotype, decoded once; its pixels become the particle targets and colours.
  useEffect(() => {
    let live = true;
    const img = new Image();
    img.decoding = "async";
    img.src = withBase(SAMPLE_SRC);
    img
      .decode()
      .then(() => live && setSample(sampleOfficial(img, count)))
      .catch(() => live && failRef.current());
    return () => {
      live = false;
    };
  }, [count]);

  return (
    <>
    <Canvas
      orthographic
      camera={{ position: [0, 0, 10], zoom: 1, near: 0.1, far: 100 }}
      dpr={[1, maxDpr]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onFail();
        });
      }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {sample && <ParticleField signalsRef={signalsRef} count={count} sample={sample} restRef={restRef} onReady={onReady} />}
    </Canvas>
    {/* The resting state: the official raster, placed on the particle mark's box every frame it moves. */}
    {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized sources */}
    <img
      ref={restRef}
      data-hero-rest=""
      src={withBase("/brand/isotipo-s.png")}
      srcSet={`${withBase("/brand/isotipo-s.webp")} 380w, ${withBase("/brand/isotipo-s@2x.webp")} 759w`}
      sizes="(min-width: 48rem) 30vw, 60vw"
      alt=""
      aria-hidden
      decoding="async"
      draggable={false}
      style={{ position: "absolute", left: 0, top: 0, opacity: 0, pointerEvents: "none", willChange: "opacity, transform" }}
    />
    </>
  );
}
