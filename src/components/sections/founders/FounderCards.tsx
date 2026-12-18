"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { motion, animate, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowsClockwise, GithubLogo, InstagramLogo, LinkedinLogo, WhatsappLogo } from "@phosphor-icons/react";
import { copy, fmt, site } from "@/content";
import { BookingButton } from "@/components/booking/BookingButton";
import { LogoMark } from "@/components/brand/LogoMark";
import { withBase } from "@/lib/base-path";
import { gsap, useGSAP } from "@/lib/gsap";
import { DOT_OFFSET, PULSE_LINE, dur, gsapEase, prefersReducedMotion, sec, spring, stagger } from "@/lib/motion";
import { useFinePointer, useReducedMotion } from "@/lib/use-media";
import { whatsappUrl } from "@/lib/whatsapp";

type Person = (typeof copy.founders.people)[number];
type Links = { photo?: string; linkedin?: string; github?: string; instagram?: string };

/** Max tilt in degrees and lift in px (translateZ under a 1100px perspective, about 2.5% larger). */
const TILT = 9;
const LIFT = 28;
/** Extra lift at the middle of a flip, so the card visibly leaves the page to turn. */
const FLIP_LIFT = 40;

const phone = (d: string) => `+${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8)}`;

/**
 * "Cartas de presentación": each founder is a business card that lifts off the page under the pointer
 * (3D tilt + specular highlight, springs from lib/motion) and turns over on click, tap, Enter or Space
 * to show what they do in SYDANEX and how to reach them. The pair rises into place when the thread's
 * pulse reaches the "Quiénes somos" dot (the same line the chapter headings fire on).
 * Reduced motion: no tilt, lift or entrance; the flip is a 140ms crossfade.
 */
export function FounderCards() {
  const list = useRef<HTMLUListElement>(null);
  const f = copy.founders;

  useGSAP(
    () => {
      const ul = list.current;
      if (!ul || prefersReducedMotion()) return;
      const heading = document.getElementById("nosotros-title");
      const vh = () => window.innerHeight;
      const docTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
      ul.querySelectorAll<HTMLElement>("[data-card-stage]").forEach((stage, i) => {
        const li = stage.parentElement as HTMLElement;
        // Fires when the pulse reaches the chapter dot; on phones, where the cards are still below the
        // fold at that moment, as soon as each card enters the screen instead.
        const start = () =>
          Math.max(
            heading ? docTop(heading) + DOT_OFFSET - vh() * PULSE_LINE : 0,
            docTop(li) - vh() * 0.92,
          );
        if (start() < window.scrollY) return;
        gsap.from(stage, {
          y: 72,
          rotateX: 18,
          z: -40,
          opacity: 0,
          transformPerspective: 1100,
          transformOrigin: "50% 100%",
          duration: sec(dur.reveal),
          delay: sec(i * stagger.strong),
          ease: gsapEase.out,
          scrollTrigger: { trigger: li, start, toggleActions: "play none none reverse" },
        });
      });
    },
    { scope: list },
  );

  return (
    <ul ref={list} className="mt-14 grid max-w-[52rem] gap-8 sm:grid-cols-2 md:mt-16 md:gap-10">
      {f.people.map((person, i) => (
        <li key={person.key} className="fcard-slot">
          <FounderCard person={person} links={site.people[person.key] as Links} index={i} />
        </li>
      ))}
    </ul>
  );
}

function FounderCard({ person, links, index }: { person: Person; links: Links; index: number }) {
  const f = copy.founders;
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const tiltOn = fine && !reduce;
  const [flipped, setFlipped] = useState(false);
  const frontToggle = useRef<HTMLButtonElement>(null);
  const backToggle = useRef<HTMLButtonElement>(null);
  const rect = useRef<DOMRect | null>(null);

  // Pointer → springs (interruptible, they always continue from the current value and velocity).
  const rx = useSpring(0, spring.tilt);
  const ry = useSpring(0, spring.tilt);
  const lift = useSpring(0, spring.tilt);
  const press = useSpring(1, spring.tilt);
  const hx = useSpring(0.5, spring.tilt);
  const hy = useSpring(0.3, spring.tilt);
  const flip = useMotionValue(0);

  const turn = useTransform(() => ry.get() + flip.get());
  const flipLift = useTransform(() => Math.abs(Math.sin((flip.get() / 180) * Math.PI)));
  const z = useTransform(() => lift.get() * LIFT + flipLift.get() * FLIP_LIFT);
  const up = useTransform(() => Math.min(1, lift.get() + flipLift.get()));
  const shadowOpacity = useTransform(() => 0.35 + up.get() * 0.45);
  const shadowScale = useTransform(() => 0.94 + up.get() * 0.08);
  const shadowY = useTransform(() => up.get() * 18);
  const glow = useTransform(() => lift.get() * 0.9);
  const glowX = useTransform(() => `${(hx.get() - 0.5) * 66.7}%`);
  const glowY = useTransform(() => `${(hy.get() - 0.5) * 66.7}%`);

  const toggle = () => {
    const next = !flipped;
    setFlipped(next);
    if (reduce) flip.jump(next ? 180 : 0);
    else animate(flip, next ? 180 : 0, spring.flip);
    // The face that turns away becomes inert: hand focus to the toggle on the face now showing.
    requestAnimationFrame(() => (next ? backToggle : frontToggle).current?.focus({ preventScroll: true }));
  };

  const onEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!tiltOn || e.pointerType !== "mouse") return;
    rect.current = e.currentTarget.getBoundingClientRect();
    lift.set(1);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!tiltOn || e.pointerType !== "mouse") return;
    const r = rect.current ?? (rect.current = e.currentTarget.getBoundingClientRect());
    const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    // The corner under the pointer presses away from the viewer; the highlight sits where light hits.
    ry.set((px - 0.5) * 2 * TILT);
    rx.set(-(py - 0.5) * 2 * TILT);
    hx.set(px);
    hy.set(py);
    lift.set(1);
  };
  const onLeave = () => {
    rect.current = null;
    rx.set(0);
    ry.set(0);
    lift.set(0);
    press.set(1);
    hx.set(0.5);
    hy.set(0.3);
  };
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const target = e.target as HTMLElement;
    if (target.closest("a, button:not([data-flip])")) return;
    press.set(0.985);
  };
  const onUp = () => press.set(1);

  const name = person.name;
  const flipLabel = fmt(f.card.flipLabel, { name });
  const first = name.split(" ")[0];
  const socials = [
    links.linkedin && { href: links.linkedin, label: `LinkedIn de ${name}`, Icon: LinkedinLogo },
    links.github && { href: links.github, label: `GitHub de ${name}`, Icon: GithubLogo },
    links.instagram && { href: links.instagram, label: `Instagram de ${name}`, Icon: InstagramLogo },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof LinkedinLogo }[];

  return (
    <div
      data-card-stage
      className="fcard-stage"
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <motion.span
        aria-hidden
        className="fcard-shadow"
        style={reduce ? undefined : { opacity: shadowOpacity, scale: shadowScale, y: shadowY }}
      />
      <motion.div
        className="fcard"
        data-flipped={flipped || undefined}
        data-reduce={reduce || undefined}
        style={reduce ? undefined : { rotateX: rx, rotateY: turn, z, scale: press }}
      >
        {/* Front: the card itself. The whole face is the flip control (stretched button). */}
        <div className="fcard-face fcard-front" inert={flipped}>
          <motion.span aria-hidden className="fcard-glow" style={reduce ? undefined : { opacity: glow, x: glowX, y: glowY }} />
          <div className="relative flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <LogoMark className="h-5 w-auto" />
              <span className="fcard-label text-fg">SYDANEX</span>
            </span>
            <span className="fcard-label">{`${String(index + 1).padStart(2, "0")} / 02`}</span>
          </div>
          <div className="relative mt-4">
            <Portrait name={name} photo={links.photo ?? ""} />
          </div>
          <h3 className="relative mt-5 text-step-2 font-semibold leading-tight tracking-[-0.015em]">{name}</h3>
          <p className="relative mt-1.5 text-step--1 font-medium text-accent-text">{person.role}</p>
          <div className="relative mt-auto pt-5">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-line pt-4">
              <dt className="fcard-label">{f.card.city}</dt>
              <dd className="text-step--1 text-muted">{`${site.location.city}, ${site.location.region}`}</dd>
              <dt className="fcard-label">{f.card.whatsapp}</dt>
              <dd className="text-step--1 tabular-nums text-muted">{phone(site.contact.whatsapp)}</dd>
            </dl>
            <button
              ref={frontToggle}
              type="button"
              data-flip
              aria-pressed={false}
              aria-label={flipLabel}
              onClick={toggle}
              className="fcard-flip fcard-stretch mt-4"
            >
              <ArrowsClockwise aria-hidden size={14} weight="bold" />
              {f.card.flip}
            </button>
          </div>
        </div>

        {/* Back: what they do here, background, and the two ways to reach them. */}
        <div
          className="fcard-face fcard-back"
          inert={!flipped}
          onClick={(e) => {
            if (!(e.target as HTMLElement).closest("a, button")) toggle();
          }}
        >
          <motion.span aria-hidden className="fcard-glow" style={reduce ? undefined : { opacity: glow, x: glowX, y: glowY }} />
          <div className="relative flex items-center justify-between gap-3">
            <span className="inline-flex min-w-0 items-center gap-2">
              <LogoMark className="h-5 w-auto shrink-0" />
              <span className="fcard-label truncate text-fg">{name}</span>
            </span>
            <button
              ref={backToggle}
              type="button"
              data-flip
              aria-pressed={true}
              aria-label={flipLabel}
              onClick={toggle}
              className="fcard-flip -mr-2"
            >
              <ArrowsClockwise aria-hidden size={14} weight="bold" />
              {f.card.flip}
            </button>
          </div>
          {/* Content block centred in the free height, so a shorter bio never leaves one tall gap. */}
          <div className="relative flex flex-1 flex-col justify-center py-5">
            <p className="fcard-label text-accent-text">{f.card.work}</p>
            <p className="mt-2 text-step-1 font-medium leading-snug tracking-[-0.01em] text-fg">{person.work}</p>
            <p className="fcard-label mt-6">{f.card.bio}</p>
            <p className="mt-2 text-step-0 text-muted">{person.bio}</p>
          </div>
          <div className="relative flex flex-wrap items-center gap-2">
            <BookingButton className="flex-1" />
            <a
              href={whatsappUrl(fmt(f.card.message, { name: first }))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={fmt(f.card.writeLabel, { name: first })}
              className="btn btn-secondary flex-1"
            >
              <WhatsappLogo aria-hidden size={18} weight="bold" />
              {f.card.write}
            </a>
            {socials.map(({ href, label, Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid size-11 place-items-center rounded-[var(--radius-control)] text-muted hover:bg-raised hover:text-fg"
              >
                <Icon size={20} aria-hidden />
              </a>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Photo slot: set `photo` in site.ts (path in /public without extension, .webp + .jpg) to replace the
 * monogram placeholder. width/height reserve the box, so nothing shifts when it loads.
 */
function Portrait({ name, photo }: { name: string; photo: string }) {
  const box = "aspect-[4/3] w-full rounded-[var(--radius-control)] border border-line bg-n-1";
  if (photo) {
    return (
      <picture>
        <source srcSet={withBase(`${photo}.webp`)} type="image/webp" />
        <img
          src={withBase(`${photo}.jpg`)}
          alt={fmt(copy.founders.photoAlt, { name })}
          width={800}
          height={600}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`${box} h-auto object-cover object-[50%_22%]`}
        />
      </picture>
    );
  }
  return (
    <div role="img" aria-label={fmt(copy.founders.photoPending, { name })} className={`${box} relative grid place-items-center overflow-hidden`}>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(var(--color-n-3)_1px,transparent_1px),linear-gradient(90deg,var(--color-n-3)_1px,transparent_1px)] [background-size:24px_24px]"
      />
      <span aria-hidden className="relative font-display text-[clamp(5rem,12vw,7.5rem)] font-[800] leading-none text-n-5 [font-stretch:125%]">
        {name[0]}
      </span>
    </div>
  );
}
