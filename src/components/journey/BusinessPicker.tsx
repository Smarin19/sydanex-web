"use client";

import { useId, useRef, useState } from "react";
import { fmt } from "@/content";
import { businessCopy as b, businessOrder } from "@/content/business";
import type { BusinessId } from "@/content/types";
import { haptic, setBusiness, useBusiness } from "@/lib/stores";
import { cn } from "@/lib/cn";

/**
 * "¿Qué tipo de negocio tienes?": optional one-tap personalization. Native radios styled as chips
 * (arrow keys work, one tab stop). Phones get one horizontally scrollable row so the hero keeps its
 * height; wider screens wrap. The answer lives in a store + sessionStorage and adapts the examples.
 */
function Chips({ name, className }: { name: string; className?: string }) {
  const business = useBusiness();
  const choose = (id: BusinessId) => {
    haptic();
    setBusiness(id);
  };
  return (
    <div
      role="radiogroup"
      aria-label={b.groupLabel}
      className={cn("chip-row -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0", className)}
    >
      {businessOrder.map((id) => {
        const on = business === id;
        return (
          <label
            key={id}
            className={cn(
              "chip relative inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-step--1 font-medium",
              "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
              on ? "border-touch/80 bg-raised text-fg" : "border-line-strong bg-bg text-muted hover:border-n-9 hover:text-fg",
            )}
          >
            <input
              type="radio"
              name={name}
              value={id}
              checked={on}
              onChange={() => choose(id)}
              className="sr-only"
            />
            <span
              aria-hidden
              className={cn("size-1.5 shrink-0 rounded-full transition-colors duration-200", on ? "bg-touch" : "bg-n-8")}
            />
            {b.items[id].label}
          </label>
        );
      })}
    </div>
  );
}

/** Hero version: question, hint and the chips, always visible (the selected chip shows the answer). */
export function BusinessPicker({ className }: { className?: string }) {
  const business = useBusiness();
  const id = useId();
  return (
    <div className={className}>
      <p id={`${id}-q`} className="text-step-0 font-medium text-fg">
        {b.question}
      </p>
      <p aria-live="polite" className="mt-1 text-step--1 text-muted">
        {business ? fmt(b.chosen, { noun: b.items[business].noun }) : b.hint}
      </p>
      <Chips name={`${id}-negocio`} className="mt-3" />
    </div>
  );
}

/** Small control used later in the page: "Restaurante · Cambiar", expanding the same chips inline. */
export function BusinessSwitch({ className, label }: { className?: string; label?: string }) {
  const business = useBusiness();
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const toggle = () => {
    setOpen((v) => !v);
    if (!open) {
      requestAnimationFrame(() => {
        const el = box.current?.querySelector<HTMLInputElement>("input:checked") ?? box.current?.querySelector("input");
        el?.focus({ preventScroll: true });
      });
    }
  };
  return (
    <div className={className}>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-step--1 text-muted">
        <span>{label ?? (business ? b.items[business].label : b.question)}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-chips`}
          onClick={toggle}
          className="link-quiet -my-2 min-h-11 font-medium text-accent-text underline decoration-accent/40 underline-offset-4"
        >
          {b.change}
        </button>
      </p>
      <div ref={box} id={`${id}-chips`} hidden={!open}>
        <Chips name={`${id}-negocio`} className="mt-3" />
      </div>
    </div>
  );
}
