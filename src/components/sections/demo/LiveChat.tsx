"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowCounterClockwise, Checks } from "@phosphor-icons/react";
import { copy } from "@/content";
import type { SimNode } from "@/content/simulator";
import type { SimEventCopy } from "@/content/business";
import { prefersReducedMotion, stagger } from "@/lib/motion";
import { motionPausedStore, useScenario } from "@/lib/stores";
import { moduleIcons } from "@/components/sections/system/module-icons";
import { TypedText } from "@/components/ui/TypedText";

/**
 * "Escribe en el instante" (research 07): the day's first moment as the customer sees it on their phone.
 * Their message arrives, the business shows "escribiendo…", the reply writes itself word by word, and
 * then the parts of the system that updated by themselves light up one by one. Same scenario data as
 * the day simulator, labelled as an illustrative example.
 *
 * Plays once, only after it is 45% on screen. Tap skips to the end; scrolling away, "Pausar movimiento"
 * and reduced motion show it complete. The full text is always in the DOM for screen readers, and every
 * element keeps its final size from the start, so nothing reflows while it plays.
 */
type Phase = "static" | "armed" | "in" | "typing" | "reply" | "done";

const TYPING_AT = 900;
const REPLY_AT = TYPING_AT + 1500;

export function LiveChat() {
  const c = copy.demo.chat;
  const { scenario, scenarioId } = useScenario();
  const ev: SimEventCopy = (scenario.events ?? copy.demo.events).pedido;
  const incoming = ev.before.find((a) => a.kind === "chat");
  const updates = (Object.entries(ev.after) as [SimNode, string][]).filter(([m]) => m !== "whatsapp");
  const [phase, setPhase] = useState<Phase>("static");
  const [canPlay, setCanPlay] = useState(false);
  const root = useRef<HTMLElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  });

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const finish = useCallback(() => {
    clear();
    setPhase((p) => (p === "static" ? p : "done"));
  }, []);
  const run = useCallback(() => {
    clear();
    setPhase("in");
    timers.current.push(setTimeout(() => setPhase("typing"), TYPING_AT));
    timers.current.push(setTimeout(() => setPhase("reply"), REPLY_AT));
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion() || motionPausedStore.get()) return;
    setCanPlay(true);
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        const p = phaseRef.current;
        if (first) {
          first = false;
          // Already on screen when it mounts: keep it complete rather than blanking text being read.
          if (!e.isIntersecting) setPhase("armed");
          return;
        }
        if (p === "armed" && e.intersectionRatio >= 0.45) run();
        else if (!e.isIntersecting && p !== "armed" && p !== "static") finish();
      },
      { threshold: [0, 0.45] },
    );
    io.observe(el);
    const unsub = motionPausedStore.subscribe(() => {
      if (motionPausedStore.get()) {
        setCanPlay(false);
        finish();
      } else setCanPlay(true);
    });
    return () => {
      io.disconnect();
      unsub();
      clear();
    };
  }, [run, finish]);

  const live = phase === "in" || phase === "typing" || phase === "reply";
  const showIn = phase !== "armed";
  const showReply = phase === "reply" || phase === "done" || phase === "static";
  const showUpdates = phase === "done" || phase === "static";
  const animated = phase !== "static";

  return (
    <figure
      ref={root}
      className="live-chat"
      data-phase={phase}
      onClick={live ? finish : undefined}
      aria-label={c.caption}
    >
      <figcaption className="flex items-center justify-between gap-3">
        <span className="shrink-0 whitespace-nowrap rounded-full border border-touch/50 px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-touch">
          {copy.demo.badge}
        </span>
        <span className="text-right text-step--2 text-muted">{c.caption}</span>
      </figcaption>

      <div className="live-chat-phone mt-3">
        <div className="flex items-center gap-2.5 border-b border-line px-3.5 py-2.5">
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/15 font-display text-[0.8rem] font-semibold text-accent-text">
            {c.business.slice(0, 1)}
          </span>
          <span className="min-w-0">
            <span className="block text-step--1 font-semibold leading-tight text-fg">{c.business}</span>
            <span aria-hidden className="live-chat-status block text-[0.75rem] leading-tight">
              {phase === "typing" || phase === "reply" ? c.typing : c.online}
            </span>
          </span>
        </div>

        <ol className="flex flex-col gap-2 px-3.5 py-3.5">
          <li className="chat-msg chat-out" data-on={showIn || undefined}>
            <span className="sr-only">{c.customer}: </span>
            {incoming?.text}
            <span className="chat-meta">
              {ev.time} <Checks aria-hidden size={13} weight="bold" className="text-touch" />
            </span>
          </li>
          <li className="chat-slot">
            <span aria-hidden className="chat-dots" data-on={phase === "typing" || undefined}>
              <i />
              <i />
              <i />
            </span>
            <span className="chat-msg chat-in" data-on={showReply || undefined}>
              <span className="sr-only">{c.business}: </span>
              <TypedText text={c.replies[scenarioId]} play={phase === "reply"} complete={!animated || phase === "done"} onDone={() => phaseRef.current === "reply" && finish()} />
              <span className="chat-meta">{c.replyMeta}</span>
            </span>
          </li>
        </ol>
      </div>

      <div className="mt-3">
        <p className="text-step--2 font-medium text-muted">{c.inside}</p>
        <ul className="mt-1.5 flex flex-col gap-1.5">
          {updates.map(([m, text], i) => {
            const IconCmp = moduleIcons[m];
            return (
              <li
                key={m}
                className="chat-update"
                data-on={showUpdates || undefined}
                style={{ "--d": `${animated ? 120 + i * stagger.flow * 2 : 0}ms` } as CSSProperties}
              >
                <IconCmp aria-hidden size={15} weight="fill" className="shrink-0 text-touch" />
                <span>
                  <span className="font-semibold text-fg">{copy.system.modules[m].label}:</span> {text}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-2 flex min-h-11 items-center">
        {live ? (
          <span className="text-step--2 text-subtle">{c.skip}</span>
        ) : (
          canPlay &&
          phase === "done" && (
            <button type="button" onClick={run} className="link-quiet inline-flex min-h-11 items-center gap-1.5 text-step--2 font-medium">
              <ArrowCounterClockwise aria-hidden size={14} weight="bold" />
              {c.replay}
            </button>
          )
        )}
      </div>
    </figure>
  );
}

/** Restart the chat when the business type changes, so it reads in the new scenario. */
export function ScenarioChat() {
  const { scenarioId } = useScenario();
  return <LiveChat key={scenarioId} />;
}
