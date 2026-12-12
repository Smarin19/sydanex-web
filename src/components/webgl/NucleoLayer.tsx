"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { signalHeroReady } from "@/lib/intro";
import { canUseWebGL, reportStage, setNucleoMode, skipSceneStages } from "@/lib/nucleo-state";
import type { Tier } from "./nucleo/model";

// three.js + the scene only download on the client, after the capability check, in their own chunk.
const NucleoCanvas = dynamic(
  () =>
    import("./NucleoCanvas").then((m) => {
      reportStage("chunk");
      return m.default;
    }),
  { ssr: false },
);

function pickTier(): Tier {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 8;
  return coarse || small || cores <= 4 ? "mid" : "high";
}

/**
 * Mounts the one fixed canvas (03 T2). Reduced motion, no WebGL 2 or a lost context → static
 * engineering drawings instead (html[data-nucleo="static"]). Fonts are awaited first because the
 * engraved rim markings are drawn in Martian Mono.
 */
export function NucleoLayer({ label }: { label: string }) {
  const [state, setState] = useState<{ on: boolean; tier: Tier }>({ on: false, tier: "high" });

  useEffect(() => {
    const html = document.documentElement;
    const family = getComputedStyle(html).getPropertyValue("--font-martian").trim();
    const fonts = Promise.all([
      family ? document.fonts.load(`400 32px ${family}`).catch(() => undefined) : Promise.resolve(),
      document.fonts.ready,
    ]).then(() => reportStage("fonts"));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !canUseWebGL()) {
      setNucleoMode("static");
      skipSceneStages();
      signalHeroReady();
      return;
    }
    setNucleoMode("webgl");
    let alive = true;
    fonts.then(() => {
      if (alive) setState({ on: true, tier: pickTier() });
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!state.on) return null;
  return (
    <div className="nucleo-layer" role="img" aria-label={label}>
      <NucleoCanvas
        tier={state.tier}
        onReady={() => signalHeroReady()}
        onFail={() => {
          setNucleoMode("static");
          setState((s) => ({ ...s, on: false }));
          signalHeroReady();
        }}
      />
    </div>
  );
}
