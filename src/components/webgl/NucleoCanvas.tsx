"use client";

/* eslint-disable react-hooks/immutability -- the three.js scene graph, renderer and canvas are
   imperative objects mutated every frame inside useFrame/effects, outside React's render. */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AgXToneMapping, Color, Vector3 } from "three";
import { nucleo, reportStage, type Anchor } from "@/lib/nucleo-state";
import { motionPausedStore } from "@/lib/stores";
import {
  chaosPoses,
  clamp01,
  damp,
  pulseAt,
  restingTargets,
  sequenceTargets,
  smoothstep,
  type StackTargets,
} from "./nucleo/choreography";
import { studioEnvironment } from "./nucleo/environment";
import { buildNucleo, CYAN, EXPLODE_GAP, type Tier } from "./nucleo/model";

/**
 * The single persistent canvas (satus-style): fixed behind the content, one object, one material
 * story. Only the hero and the pinned sequence expose DOM anchors (nucleo-state.ts). The object is
 * locked to the active anchor's box (it scrolls with the page, no trailing) and only glides during a
 * handoff between anchors. Rendering is on demand and gated: scroll, pointer and wake events are
 * ignored unless an anchor is near the viewport, so once the sequence has scrolled away the canvas
 * is hidden and draws nothing. It also sleeps when the tab is hidden or motion is paused and settled.
 */

const FOV = 20;
const CAM_Z = 60;
const WORLD_H = 2 * CAM_Z * Math.tan(((FOV / 2) * Math.PI) / 180);
const CHANNEL_OFF = new Color("#0c1826");
const PULSE_MS = 1300;
/** World units the object needs inside its anchor box (Ø12 plates plus loose-part margin). */
const FRAME_W = 15;
const FRAME_H = 12;
/** An anchor this close to the viewport (in viewport heights) keeps the render loop awake. */
const WAKE_MARGIN = 0.25;

/** Is any registered anchor on screen or about to be? Cheap: two rects at most. */
function anchorNearViewport(): boolean {
  const vh = window.innerHeight;
  const m = vh * WAKE_MARGIN;
  for (const a of nucleo.anchors) {
    const r = a.el.getBoundingClientRect();
    if (r.width >= 8 && r.height >= 8 && r.bottom > -m && r.top < vh + m) return true;
  }
  return false;
}

type Props = { tier: Tier; onReady: () => void; onFail: () => void };

export default function NucleoCanvas({ tier, onReady, onFail }: Props) {
  const maxDpr = Math.min(tier === "high" ? 1.75 : 1.5, typeof window === "undefined" ? 1 : window.devicePixelRatio || 1);
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, maxDpr]}
      camera={{ fov: FOV, near: 1, far: 200, position: [0, 0, CAM_Z] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = AgXToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.style.opacity = "0";
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onFail();
        });
      }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <Director tier={tier} onReady={onReady} />
    </Canvas>
  );
}

function Director({ tier, onReady }: { tier: Tier; onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const setDpr = useThree((s) => s.setDpr);

  const model = useMemo(() => buildNucleo(tier, gl.capabilities.getMaxAnisotropy()), [tier, gl]);
  const chaos = useMemo(() => chaosPoses(model.rigs.length, model.rigs.map((r) => r.alignedY)), [model]);
  const count = model.rigs.length;

  const st = useRef({
    active: null as Anchor | null,
    init: false,
    /** 1 right after the object changes anchor, decays to 0: glide during handoff, locked after. */
    handoff: 0,
    pos: new Vector3(),
    scale: 1,
    vis: 0,
    align: new Array<number>(count).fill(0),
    drawer: new Array<number>(count).fill(0),
    mis: new Array<number>(count).fill(0),
    glow: new Array<number>(count).fill(0),
    seamGlow: 0,
    explode: 0,
    elev: 0.38,
    az: -0.35,
    seqP: 0,
    px: 0,
    py: 0,
    time: 0,
    compiled: false,
    framed: false,
    calloutsShown: true,
    perf: { frames: 0, time: 0, dropped: false },
  });

  // Studio environment + shader warm-up (real readiness for the preloader).
  useEffect(() => {
    const env = studioEnvironment(gl);
    scene.environment = env.texture;
    reportStage("scene");
    let alive = true;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        st.current.compiled = true;
        reportStage("compile");
        invalidate();
      });
    return () => {
      alive = false;
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene, camera, invalidate]);

  useEffect(() => () => model.dispose(), [model]);

  // Wake the render loop on anything that can change the picture, but only while an anchor is near
  // the viewport: past the sequence, scrolling and pointer moves cost nothing.
  useEffect(() => {
    const wake = () => {
      if (anchorNearViewport()) invalidate();
    };
    const wakeAlways = () => invalidate();
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const move = (e: PointerEvent) => {
      if (!fine.matches || e.pointerType === "touch") return;
      nucleo.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      nucleo.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      nucleo.pointer.active = true;
      wake();
    };
    const leave = () => {
      nucleo.pointer.active = false;
      wake();
    };
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wakeAlways);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("nucleo:wake", wake);
    const offPause = motionPausedStore.subscribe(wake);
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wakeAlways);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("nucleo:wake", wake);
      offPause();
    };
  }, [invalidate]);

  const tmp = useMemo(() => ({ v: new Vector3(), c: new Vector3() }), []);

  useFrame((state, rawDelta) => {
    const s = st.current;
    const dt = Math.min(rawDelta, 1 / 20);
    const paused = motionPausedStore.get();
    if (!paused) s.time += dt;
    const t = s.time;
    const vw = state.size.width;
    const vh = state.size.height;
    const wpp = WORLD_H / vh;

    // 1. Which section owns the object: the anchor with the most of its box on screen.
    let best: Anchor | null = null;
    let bestScore = 0;
    let bestRect: DOMRect | null = null;
    let bestVis = 0;
    for (const a of nucleo.anchors) {
      const r = a.el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      const ix = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
      const iy = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      const vis = (ix * iy) / (r.width * r.height);
      const score = vis + (a === s.active && vis > 0 ? 0.12 : 0);
      if (score > bestScore || (!best && a === s.active)) {
        best = a;
        bestScore = score;
        bestRect = r;
        bestVis = vis;
      }
    }
    if (!best && s.active && s.active.el.isConnected) {
      best = s.active;
      bestRect = best.el.getBoundingClientRect();
    }

    let unsettled = false;
    const visibleNow = bestVis > 0;

    if (best && bestRect) {
      const r = bestRect;
      const tx = (r.left + r.width / 2 - vw / 2) * wpp;
      const ty = -(r.top + r.height / 2 - vh / 2) * wpp;
      const ts = Math.min((r.width * wpp) / FRAME_W, (r.height * wpp) / FRAME_H);
      const far = Math.hypot(tx - s.pos.x, ty - s.pos.y) > WORLD_H * 0.9;
      if (!s.init || (best !== s.active && far)) {
        // Jump (first frame, or arriving from a parked section): appear in place, fade in.
        s.pos.set(tx, ty, 0);
        s.scale = ts;
        if (s.init) s.vis = 0;
        s.init = true;
        s.handoff = 0;
      } else {
        // Same anchor: locked to the box, so the object scrolls with the page instead of trailing
        // behind it. New anchor: glide (0.45 s), then lock again as the handoff decays.
        if (best !== s.active) s.handoff = 1;
        const smooth = 0.02 + 0.43 * s.handoff;
        s.pos.x = damp(s.pos.x, tx, smooth, dt);
        s.pos.y = damp(s.pos.y, ty, smooth, dt);
        s.scale = damp(s.scale, ts, 0.04 + 0.26 * s.handoff, dt);
      }
      s.handoff = s.handoff > 0.01 ? damp(s.handoff, 0, 0.5, dt) : 0;
      if (s.handoff > 0) unsettled = true;
      if (Math.abs(tx - s.pos.x) + Math.abs(ty - s.pos.y) > 0.002 || Math.abs(ts - s.scale) > 0.0005) unsettled = true;
      s.active = best;
    }

    const kind = s.active?.kind ?? "hero";

    // 2. Section state → targets.
    let T: StackTargets;
    if (kind === "sequence") {
      s.seqP = damp(s.seqP, nucleo.sequence.progress, 0.08, dt);
      if (Math.abs(s.seqP - nucleo.sequence.progress) > 1e-4) unsettled = true;
      T = sequenceTargets(s.seqP, count);
    } else {
      T = restingTargets(kind === "hero" ? "hero" : "aligned", count);
    }
    const smooth = kind === "sequence" ? 0.08 : 0.42;

    // Pointer parallax: desktop only, only while the parts are loose, off when motion is paused.
    const loose = 1 - T.align.reduce((a, b) => a + b, 0) / count;
    const pTarget = nucleo.pointer.active && !paused ? 1 : 0;
    s.px = damp(s.px, nucleo.pointer.x * pTarget * loose, 0.6, dt);
    s.py = damp(s.py, nucleo.pointer.y * pTarget * loose, 0.6, dt);

    s.explode = damp(s.explode, T.explode, smooth, dt);
    s.elev = damp(s.elev, T.elev, 0.35, dt);
    s.az = damp(s.az, T.az, 0.35, dt);
    if (Math.abs(s.explode - T.explode) + Math.abs(s.elev - T.elev) + Math.abs(s.az - T.az) > 1e-4) unsettled = true;

    const now = performance.now();
    const pulseT = (now - nucleo.pulseAt) / PULSE_MS;
    const contactPulse = kind === "contact" && pulseT >= 0 && pulseT <= 1 ? -1 + pulseT * (count + 1) : -9;
    if (contactPulse > -9) unsettled = true;

    let regSum = 0;
    model.rigs.forEach((rig, i) => {
      const ch = chaos[i];
      s.align[i] = damp(s.align[i], T.align[i], smooth, dt);
      const drawerT =
        (kind === "system" && nucleo.drawer === i) || (kind === "sequence" && nucleo.selected === i && s.explode > 0.5)
          ? 1
          : 0;
      s.drawer[i] = damp(s.drawer[i], drawerT, 0.32, dt);
      s.mis[i] = damp(s.mis[i], kind === "pains" && nucleo.misregister === i ? 1 : 0, 0.4, dt);
      if (Math.abs(s.align[i] - T.align[i]) + Math.abs(s.drawer[i] - drawerT) > 1e-4) unsettled = true;
      if (Math.abs(s.mis[i] - (kind === "pains" && nucleo.misregister === i ? 1 : 0)) > 1e-4) unsettled = true;

      const a = s.align[i];
      const inv = 1 - a;
      const wob = inv * (paused ? 0 : 1);
      const dx = Math.sin(t * 0.5 + ch.phase) * 0.14 * wob + s.px * 0.5 * inv * (i % 2 ? 1 : -0.7);
      const dy = Math.cos(t * 0.41 + ch.phase) * 0.09 * wob - s.py * 0.25 * inv;
      const dr = Math.sin(t * 0.45 + ch.phase * 1.3) * 0.03 * wob;
      const D = s.drawer[i] * 2.4;
      const m = s.mis[i];
      rig.group.position.set(
        ch.x * inv + dx + D * Math.cos(s.az) + m * 0.85,
        ch.y * inv + rig.alignedY * a + dy + s.explode * rig.slot * EXPLODE_GAP + m * 0.18,
        ch.z * inv + D * Math.sin(s.az) + m * 0.5,
      );
      rig.group.rotation.set(ch.rx * inv + dr + m * 0.06, ch.ry * inv + m * 0.22, ch.rz * inv - dr + m * 0.05);

      const reg = smoothstep(0.86, 1, a);
      regSum += reg;
      let g = reg * T.glow;
      if (kind === "sequence" && nucleo.selected >= 0 && s.explode > 0.3) g = reg * (i === nucleo.selected ? 1 : 0.2);
      if (kind === "system" && nucleo.drawer >= 0) g = reg * (i === nucleo.drawer ? 1 : 0.35);
      if (kind === "pains") g = reg * (i === nucleo.misregister ? 0.05 : 0.7);
      const j = count - 1 - i;
      g += 1.1 * pulseAt(T.pulse, j) + 1.1 * pulseAt(contactPulse, j);
      s.glow[i] = damp(s.glow[i], g, 0.14, dt);
      if (Math.abs(s.glow[i] - g) > 1e-3) unsettled = true;
      const gl1 = Math.min(1, s.glow[i]);
      rig.channel.color.copy(CHANNEL_OFF).lerp(CYAN, gl1);
      rig.halo.uniforms.uIntensity.value = 0.34 * Math.min(1.4, s.glow[i]);
    });

    // The S seam lights last, when the whole stack is in register.
    const allReg = regSum / count;
    const seamT =
      smoothstep(0.92, 1, allReg) * (1 - 0.6 * s.explode) +
      1.1 * pulseAt(T.pulse, count) +
      1.1 * pulseAt(contactPulse, count);
    s.seamGlow = damp(s.seamGlow, seamT, 0.18, dt);
    model.seam.color.copy(CHANNEL_OFF).lerp(CYAN, Math.min(1, s.seamGlow));
    model.seamHalo.uniforms.uIntensity.value = 0.45 * Math.min(1.4, s.seamGlow);

    // 3. Object transform: anchored box, long-lens "camera" expressed as object rotation.
    const float = paused ? 0 : Math.sin((t * Math.PI * 2) / 7) * 0.035;
    model.root.position.set(s.pos.x, s.pos.y + float * s.scale, 0);
    model.root.scale.setScalar(s.scale);
    model.tilt.rotation.x = s.elev - s.py * 0.05;
    model.spin.rotation.y = s.az + s.px * 0.12;

    // Contact shadow on the bench.
    const bottom = model.rigs[count - 1].alignedY - model.rigs[count - 1].thickness / 2;
    model.shadowMesh.position.y = bottom - 0.55 - s.explode * EXPLODE_GAP * 2.6 - (1 - allReg) * 1.2;
    model.shadow.opacity = 0.16 + 0.22 * allReg * (1 - 0.5 * s.explode);

    // Idle: a highlight sweeps across the chamfers every ~7.5 s; the object itself stays still.
    scene.environmentRotation.set(0.06 * Math.sin(t * 0.31), -0.35 + 0.42 * Math.sin((t * Math.PI * 2) / 7.5), 0);

    // 4. Visibility (fade on jumps and when parked).
    const visT = visibleNow ? 1 : 0;
    s.vis = damp(s.vis, visT, visT ? 0.35 : 0.2, dt);
    if (Math.abs(s.vis - visT) > 0.003) unsettled = true;
    model.root.visible = s.vis > 0.004;
    gl.domElement.style.opacity = s.vis.toFixed(3);
    gl.domElement.style.visibility = model.root.visible ? "visible" : "hidden";

    // 5. Exploded-view callouts (DOM): leader lines attached to projected rim points.
    updateCallouts(kind === "sequence" ? clamp01((s.explode - 0.55) / 0.35) : 0);

    // 6. Readiness and adaptive quality.
    if (!s.framed && s.compiled) {
      s.framed = true;
      reportStage("frame");
      requestAnimationFrame(() => onReady());
    }
    if (rawDelta < 0.1) {
      const p = s.perf;
      p.frames++;
      p.time += rawDelta;
      if (p.time > 2) {
        const fps = p.frames / p.time;
        p.frames = 0;
        p.time = 0;
        const dpr = state.viewport.dpr;
        if (fps < 42 && dpr > 1) setDpr(Math.max(1, dpr - 0.25));
        else if (fps < 30 && !p.dropped && tier === "high") {
          p.dropped = true;
          model.dropTransmission();
        }
      }
    } else {
      s.perf.frames = 0;
      s.perf.time = 0;
    }

    // 7. Keep going while something moves on screen; otherwise sleep until the next event.
    const idleMotion = !paused && visibleNow;
    if (s.vis > 0.004 && (idleMotion || unsettled)) invalidate();
    else if (unsettled) invalidate();

    function updateCallouts(o: number) {
      const stage = nucleo.calloutStage;
      if (!stage) return;
      if (o <= 0.001) {
        if (s.calloutsShown) {
          stage.style.setProperty("--callout-o", "0");
          s.calloutsShown = false;
        }
        return;
      }
      s.calloutsShown = true;
      stage.style.setProperty("--callout-o", o.toFixed(3));
      const sr = stage.getBoundingClientRect();
      const pts = model.rigs.map((rig) => {
        rig.group.getWorldPosition(tmp.c);
        tmp.v.copy(tmp.c);
        tmp.v.x += rig.radius * s.scale;
        tmp.v.project(state.camera);
        return { x: (tmp.v.x * 0.5 + 0.5) * vw - sr.left, y: (-tmp.v.y * 0.5 + 0.5) * vh - sr.top };
      });
      const rimMax = Math.max(...pts.map((p) => p.x));
      const labelX = Math.min(rimMax + 72, sr.width - 236);
      let prevY = -1e9;
      pts.forEach((p, i) => {
        const el = nucleo.callouts[i];
        if (!el?.label || !el.line || !el.dot) return;
        const y = Math.max(p.y, prevY + 46);
        prevY = y;
        el.label.style.transform = `translate3d(${labelX.toFixed(1)}px, ${(y - 10).toFixed(1)}px, 0)`;
        el.line.setAttribute("x1", (p.x + 4).toFixed(1));
        el.line.setAttribute("y1", p.y.toFixed(1));
        el.line.setAttribute("x2", (labelX - 9).toFixed(1));
        el.line.setAttribute("y2", y.toFixed(1));
        el.dot.setAttribute("x", (p.x - 1.5).toFixed(1));
        el.dot.setAttribute("y", (p.y - 1.5).toFixed(1));
      });
    }
  });

  return <primitive object={model.root} />;
}
