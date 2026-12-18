"use client";

import { useState, type CSSProperties } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { copy } from "@/content";
import { clients, logoHeight, type ClientLogo } from "@/content/clients";
import { withBase } from "@/lib/base-path";
import { useMotionPaused } from "@/lib/stores";

/** Base optical height of a logo (px, desktop); phones scale it down in CSS. */
const BASE = 46;
/**
 * Copies of the logo set on the track. One set is ~1,330px wide on desktop (~930px on phones), so four
 * cover more than twice the widest viewport; the track moves by exactly one set (-25%) per loop, so
 * the end joins the start with no gap.
 */
const SETS = 4;

function Logo({ client }: { client: ClientLogo }) {
  const h = logoHeight(client.aspect, BASE);
  return (
    <picture>
      <source
        srcSet={withBase(`/clients/${client.slug}.webp`)}
        type="image/webp"
      />
      <img
        src={withBase(`/clients/${client.slug}.png`)}
        alt={client.name}
        width={Math.round(h * client.aspect)}
        height={h}
        decoding="async"
        draggable={false}
        className="client-logo"
        style={{ "--logo-h": `${h}px` } as CSSProperties}
      />
    </picture>
  );
}

/**
 * "Han confiado en nuestro equipo": the real client logos as a band right under the hero, at the
 * content width with soft fades on both edges: a breathing space before "¿Te suena?". One slow,
 * seamless marquee (the only one on the page) that pauses on hover, keyboard focus, touch, its own
 * pause button and the global motion toggle. Reduced motion: one static, wrapped row.
 */
export function Clients() {
  const [localPause, setLocalPause] = useState(false);
  const [held, setHeld] = useState(false);
  const [globalPause] = useMotionPaused();
  const paused = localPause || globalPause || held;

  return (
    <section aria-labelledby="clientes-title" className="clients-band relative">
      <div className="container-page">
        <div className="clients-panel">
          <div className="flex items-center justify-center gap-3 px-4">
            <h2
              id="clientes-title"
              className="font-sans text-step--1 font-medium text-muted"
            >
              {copy.clients.title}
            </h2>
            <button
              type="button"
              aria-pressed={localPause}
              aria-label={localPause ? copy.clients.play : copy.clients.pause}
              onClick={() => setLocalPause((v) => !v)}
              className="-my-2 hidden size-11 shrink-0 place-items-center rounded-[var(--radius-control)] text-subtle transition-colors duration-[var(--dur-hover)] hover:bg-raised hover:text-fg motion-safe:grid md:size-9"
            >
              {localPause ? (
                <Play size={14} weight="fill" aria-hidden />
              ) : (
                <Pause size={14} weight="fill" aria-hidden />
              )}
            </button>
          </div>
          <div
            className="clients-viewport mt-6 md:mt-9"
            onPointerDown={(e) => e.pointerType === "touch" && setHeld(true)}
            onPointerUp={() => setHeld(false)}
            onPointerCancel={() => setHeld(false)}
            onPointerLeave={() => setHeld(false)}
          >
            <ul
              className="marquee-track clients-track"
              data-paused={paused || undefined}
            >
              {clients.map((c) => (
                <li key={c.slug} className="clients-item">
                  <Logo client={c} />
                </li>
              ))}
              {Array.from({ length: SETS - 1 }, (_, k) =>
                clients.map((c) => (
                  <li
                    key={`${c.slug}-loop-${k}`}
                    aria-hidden
                    inert
                    className="clients-item clients-loop"
                  >
                    <Logo client={c} />
                  </li>
                )),
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
