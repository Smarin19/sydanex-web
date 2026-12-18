"use client";

import { useState } from "react";
import { Buildings, Pause, Play } from "@phosphor-icons/react";
import { copy } from "@/content";
import { visibleClients, type ClientLogo } from "@/content/clients";
import { withBase } from "@/lib/base-path";
import { useMotionPaused } from "@/lib/stores";
import { cn } from "@/lib/cn";

function Slot({ client }: { client: ClientLogo }) {
  if (client.placeholder) {
    return (
      <div className="flex h-20 w-56 shrink-0 items-center justify-center gap-3 rounded-[var(--radius-panel)] border border-dashed border-n-8 text-subtle">
        <Buildings size={22} weight="light" aria-hidden />
        <span className="text-step--1">{copy.clients.placeholder}</span>
      </div>
    );
  }
  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- static export, monochrome SVG logos
    <img src={withBase(client.logo)} alt={`Logo de ${client.name}`} className="h-8 w-auto max-w-40 object-contain" />
  );
  return (
    <div className="flex h-20 w-56 shrink-0 items-center justify-center">
      {client.url ? (
        <a href={client.url} target="_blank" rel="noopener noreferrer" className="opacity-80 transition-opacity hover:opacity-100">
          {img}
        </a>
      ) : (
        img
      )}
    </div>
  );
}

/** Config-driven logo row (src/content/clients.ts). The only marquee on the page; pausable. */
export function Clients() {
  const items = visibleClients();
  const [localPause, setLocalPause] = useState(false);
  const [globalPause] = useMotionPaused();
  if (items.length === 0) return null;
  const paused = localPause || globalPause;

  return (
    <section aria-labelledby="clientes-title" className="relative border-y border-line bg-bg/55 py-12 md:py-16">
      <div className="container-page mb-8 flex items-center justify-between gap-6">
        <h2 id="clientes-title" className="font-sans text-step-0 font-medium text-muted">
          {copy.clients.title}
        </h2>
        <button
          type="button"
          aria-pressed={localPause}
          onClick={() => setLocalPause((v) => !v)}
          className="hidden h-11 shrink-0 items-center md:h-9 gap-2 rounded-[var(--radius-control)] px-3 text-step--2 text-muted transition-colors hover:bg-raised hover:text-fg motion-safe:inline-flex"
        >
          {localPause ? <Play size={14} weight="fill" aria-hidden /> : <Pause size={14} weight="fill" aria-hidden />}
          {localPause ? copy.clients.play : copy.clients.pause}
        </button>
      </div>
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <ul
          className={cn("marquee-track flex w-max motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-5")}
          style={{ animationPlayState: paused ? "paused" : undefined }}
        >
          {items.map((c) => (
            <li key={c.name} className="pr-5">
              <Slot client={c} />
            </li>
          ))}
          {items.map((c) => (
            <li key={`${c.name}-dup`} aria-hidden inert className="pr-5 motion-reduce:hidden">
              <Slot client={c} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
