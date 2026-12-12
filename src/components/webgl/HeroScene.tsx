"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Vector2, Vector3, Vector4, type Points, type ShaderMaterial } from "three";
import { mulberry32, sampleMark } from "@/components/brand/mark-geometry";
import { fragmentShader, vertexShader } from "./shaders";
import type { HeroSignals } from "./types";

/**
 * The single WebGL piece of the site (lazy-loaded, hero only): ~6k to 16k instanced points.
 * At rest they drift as chaos and the cursor pushes them; scroll progress pulls them into the S.
 */

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

function buildGeometry(count: number): BufferGeometry {
  const targets = sampleMark(count, 7);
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
  return geometry;
}

type FieldProps = { signalsRef: RefObject<HeroSignals>; count: number; onReady: () => void };

function ParticleField({ signalsRef, count, onReady }: FieldProps) {
  const setDpr = useThree((s) => s.setDpr);
  const geometry = useMemo(() => buildGeometry(count), [count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uMarkCenter: { value: new Vector2() },
      uMarkScale: { value: 400 },
      uChaosCenter: { value: new Vector2() },
      uChaosHalf: { value: new Vector2(300, 300) },
      uPointer: { value: new Vector3(-9999, -9999, 0) },
      uTextRect: { value: new Vector4() },
      uPixelRatio: { value: 1 },
      uSize: { value: count > 9000 ? 2.4 : 2.1 },
      uBlue: { value: hex("#1E5BFF") },
      uViolet: { value: hex("#7A27FF") },
      uChaos: { value: hex("#6E7483") },
    }),
    [count],
  );
  // Uniforms are created once per count and then driven through the material ref every frame.
  const pointsRef = useRef<Points>(null);
  const materialRef = useRef<ShaderMaterial>(null);
  const smooth = useRef({ progress: 0, px: -9999, py: -9999, active: 0 });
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
  const [count, maxDpr] = useMemo(() => {
    const w = window.innerWidth;
    if (w >= 1280) return [16000, 1.75];
    if (w >= 768) return [11000, 1.75];
    return [4500, 1.5];
  }, []);

  return (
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
      <ParticleField signalsRef={signalsRef} count={count} onReady={onReady} />
    </Canvas>
  );
}
