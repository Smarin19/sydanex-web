"use client";

import { useEffect } from "react";
import { copy } from "@/content";
import { painPlate, plateIndex, plates } from "@/content/nucleo";
import { painMap, painOrder } from "@/content/system";
import type { PainId } from "@/content/types";
import { nucleo } from "@/lib/nucleo-state";
import { usePain } from "@/lib/stores";
import { NucleoAnchor } from "@/components/ui/NucleoAnchor";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { NucleoDrawing } from "@/components/sections/nucleo/NucleoDrawing";

/**
 * Pain picker (03 §5.9 "Live system"): one tap on a pain and the plate that solves it slides out of
 * the Núcleo like a drawer, its channel lit. The panel swaps with a blur-masked crossfade (T10). The
 * choice carries over to the demo header and the contact form (shared store).
 */
export function LiveSystem() {
  const s = copy.system;
  const [pain, setPain] = usePain();
  const detail = s.pains[pain];
  const plateId = painPlate[pain];
  const index = plateIndex(plateId);
  const plate = index >= 0 ? plates[index] : null;

  useEffect(() => {
    nucleo.drawer = index;
    window.dispatchEvent(new Event("nucleo:wake"));
  }, [index]);

  return (
    <section id="por-donde" aria-labelledby="picker-title" className="section">
      <div className="page">
        <SectionIndex id="picker" />
        <div className="grid-page mt-12 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-6">
            <h2 id="picker-title" className="t-h2 max-w-[16ch]">
              {s.title}
            </h2>
            <p className="t-body-l mt-8 max-w-[44ch] text-muted">{s.intro}</p>

            <fieldset className="mt-12">
              <legend className="t-micro text-subtle">{s.legend}</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {painOrder.map((id: PainId) => (
                  <label key={id} className="chip">
                    <input
                      type="radio"
                      name="dolor"
                      value={id}
                      checked={pain === id}
                      onChange={() => setPain(id)}
                      className="sr-only"
                    />
                    {s.pains[id].label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div aria-live="polite" className="mt-10 border-t border-line pt-8">
              <div key={pain} className="swap-in">
                <p className="t-micro text-subtle">
                  {plate ? (
                    <>
                      {s.plateTitle} <span className="t-mono text-cyan-text">{plate.code}</span> ·{" "}
                      {copy.nucleo.plates[plate.id].name}
                    </>
                  ) : (
                    <>
                      {s.modulesTitle} · SDX-01 → SDX-06
                    </>
                  )}
                </p>
                <p className="mt-4 max-w-[52ch] text-text">{detail.summary}</p>
                <h3 className="mt-8 t-micro text-subtle">{s.demoTitle}</h3>
                <ol className="mt-3 border-t border-line">
                  {detail.demo.map((line, i) => (
                    <li key={line} className="grid grid-cols-[40px_1fr] border-b border-line py-3 t-small text-muted">
                      <span className="t-mono text-subtle">{String(i + 1).padStart(2, "0")}</span>
                      {line}
                    </li>
                  ))}
                </ol>
                <p className="sr-only">
                  {s.modulesTitle}: {painMap[pain].modules.map((m) => s.modules[m].label).join(", ")}.
                </p>
              </div>
            </div>
            <a href="#demo" className="link-text mt-6">
              {copy.hero.secondaryCta}
            </a>
          </div>

          <div className="relative hidden lg:col-span-5 lg:col-start-8 lg:block">
            <div className="sticky top-[calc(var(--header-h)+10svh)] h-[70svh]">
              <NucleoAnchor kind="system" className="h-full w-full" />
              <div className="nucleo-static pt-10">
                <NucleoDrawing variant="exploded" selected={index} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
