import { Checks } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties, ReactNode } from "react";
import { copy } from "@/content";
import { cn } from "@/lib/cn";

/**
 * The real artifacts SYDANEX replaces, floating in the chaos. Decorative (aria-hidden): the same
 * pains are told in text in the "¿Te suena?" section. Layers, outermost first:
 *   anchor (GSAP pulls it into the S) > centerer > drift (CSS idle float) > artifact
 */
type Pos = { x: string; y: string; mx?: string; my?: string; rot: string; dur: string; delay: string };

function Fragment({ pos, mobile, children }: { pos: Pos; mobile?: boolean; children: ReactNode }) {
  const style = {
    "--x": pos.x,
    "--y": pos.y,
    "--mx": pos.mx ?? pos.x,
    "--my": pos.my ?? pos.y,
    "--rot": pos.rot,
    "--drift-dur": pos.dur,
    "--drift-delay": pos.delay,
  } as CSSProperties;
  return (
    <div
      data-fragment
      style={style}
      className={cn(
        "absolute left-[var(--mx)] top-[var(--my)] h-0 w-0 md:left-[var(--x)] md:top-[var(--y)]",
        !mobile && "hidden md:block",
      )}
    >
      <div className="absolute -translate-x-1/2 -translate-y-1/2">
        <div className="fragment-drift">{children}</div>
      </div>
    </div>
  );
}

export function ChaosFragments() {
  const f = copy.hero.fragments;
  return (
    <div aria-hidden className="hero-fragments pointer-events-none absolute inset-0 select-none">
      <Fragment pos={{ x: "56%", y: "22%", mx: "27%", my: "79%", rot: "-3deg", dur: "8s", delay: "-2s" }} mobile>
        <div className="w-[12.5rem] rounded-[10px] rounded-tl-[2px] bg-wa-bubble px-3 pb-1.5 pt-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)] md:w-[13.5rem]">
          <p className="text-[0.7rem] font-semibold leading-none text-[#53bdeb]">{f.whatsapp.from}</p>
          <p className="mt-1.5 text-[0.9rem] leading-snug text-wa-text">{f.whatsapp.text}</p>
          <p className="mt-1 flex items-center justify-end gap-1 text-[0.65rem] text-wa-meta">
            {f.whatsapp.time}
            <Checks size={14} weight="bold" />
          </p>
        </div>
      </Fragment>

      <Fragment pos={{ x: "84%", y: "15%", rot: "2deg", dur: "10s", delay: "-5s" }}>
        <div className="w-[14rem] overflow-hidden rounded-[4px] border border-[#c9ced8] bg-white font-mono text-[0.68rem] text-[#1d2433] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]">
          <div className="flex items-center gap-2 border-b border-[#c9ced8] px-2 py-1.5">
            <span className="italic text-[#55607a]">fx</span>
            <span>{f.excel.formula}</span>
          </div>
          <div className="grid grid-cols-[1.6rem_1fr_1fr] text-[0.62rem]">
            <span className="border-b border-r border-[#dde1e8] bg-[#eef0f4] px-1 py-1 text-center text-[#55607a]">90</span>
            <span className="border-b border-r border-[#dde1e8] px-1.5 py-1">{f.excel.item}</span>
            <span className="border-b border-[#dde1e8] px-1.5 py-1 text-right">{f.excel.amount}</span>
            <span className="border-r border-[#dde1e8] bg-[#eef0f4] px-1 py-1 text-center text-[#55607a]">91</span>
            <span className="border-r border-[#dde1e8] px-1.5 py-1 text-[#55607a]">{f.excel.total}</span>
            <span className="px-1.5 py-1 text-right font-semibold outline outline-2 -outline-offset-2 outline-[#1d6f42]">
              {f.excel.error}
            </span>
          </div>
        </div>
      </Fragment>

      <Fragment pos={{ x: "91%", y: "50%", mx: "77%", my: "90%", rot: "5deg", dur: "9s", delay: "-1s" }} mobile>
        <div className="w-[9.5rem] rotate-[5deg] bg-sticky px-3.5 pb-4 pt-3 text-sticky-ink shadow-[0_14px_24px_-14px_rgba(0,0,0,0.8)] md:w-[10.5rem]">
          <p className="text-[0.95rem] font-medium italic leading-snug [font-stretch:90%]">
            {f.note.lines[0]}
            <br />
            <span className="underline decoration-2 underline-offset-4">{f.note.lines[1]}</span>
          </p>
        </div>
      </Fragment>

      <Fragment pos={{ x: "60%", y: "72%", rot: "-4deg", dur: "11s", delay: "-6s" }}>
        <div className="w-[12rem] rounded-[3px] bg-[#f7f8fb] px-3.5 py-3 text-[#1d2433] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]">
          <p className="font-mono text-[0.7rem] text-[#55607a]">{f.invoice.title}</p>
          <p className="mt-2 inline-block -rotate-6 rounded-[3px] border-2 border-[#1d2433] px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold uppercase tracking-wider">
            {f.invoice.status}
          </p>
          <p className="mt-2 text-[0.72rem] text-[#55607a]">{f.invoice.due}</p>
        </div>
      </Fragment>

      <Fragment pos={{ x: "79%", y: "86%", rot: "-2deg", dur: "12s", delay: "-3s" }}>
        <div className="paper-grid w-[11rem] px-3 py-2.5 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]">
          <p className="text-[0.95rem] italic leading-snug text-ink-blue [font-stretch:88%]">
            {f.notebook.lines[0]}
            <br />
            <span className="font-semibold">{f.notebook.lines[1]}</span>
          </p>
        </div>
      </Fragment>
    </div>
  );
}
