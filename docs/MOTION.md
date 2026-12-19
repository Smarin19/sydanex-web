# Motion system and choreography

Phase 4 brief: every animation connects to the next. Clean, minimal, mobile-first.
The single source of truth is `src/lib/motion.ts` (GSAP, Motion, WAAPI) plus the matching custom
properties in `src/styles/globals.css` (`--ease-*`, `--dur-*`, `--stagger`). Hand-off helpers live in
`src/lib/choreo.ts`.

## 1. Audit (before phase 4, at 88092d4)

| What | Where | Trigger | Duration | Easing | Library | Issue found |
| --- | --- | --- | --- | --- | --- | --- |
| Preloader S draw + fill | `Preloader.tsx`, CSS | load | 820ms + 380ms, 1.0 to 1.5s hold | in-out, out | CSS keyframes | Ended in a clip wipe. The S vanished; hard cut to the header logo |
| Preloader exit | CSS | ready | 520/620ms | out / in-out | CSS transition | Fade and wipe ran on different curves |
| Hero headline lines | `HeroStage.tsx` | intro done | 1.05s, stagger 90ms | GSAP `expo.out` | GSAP SplitText | Named GSAP ease, not the system curves |
| Hero follow items | `HeroStage.tsx` | intro done | 0.9s, stagger 80ms | `expo.out` | GSAP | Uniform stagger; too slow for support items |
| Chaos fragments pull-in | `HeroStage.tsx` | scroll scrub | timeline | `power2.in` + `filter: blur(6px)` | GSAP | Blur transition; ease-in inside a scrub |
| Canvas fade-in | `HeroStage.tsx` | WebGL ready | 700ms | Tailwind `ease-out` (0,0,0.2,1) | CSS | Weak built-in curve |
| Section headings | `RevealHeading.tsx` | `top 82%` | 0.95s | `expo.out` | GSAP | Not tied to the thread; never reversed |
| Thread trail / pulse | `Thread.tsx` | scroll | scroll-linked | none | rAF on scroll | Pulse at 50% vh, no link to chapter entrances |
| Chapter index label | CSS | chapter change | 200ms, 2.6s flash | out | CSS | OK |
| Mobile strip | CSS | header solid | 260/200ms | out / `ease` | CSS | Mixed curves |
| Chips (hero, pains) | CSS / Tailwind | press | 160 to 200ms, scale 0.96/0.98 | mixed | CSS | Two press scales, two durations |
| Module beams draw | CSS | in view | 1100ms | in-out | CSS | Ad-hoc duration |
| Test order rings | CSS | "Probar" | 1000ms, step 480ms | out | CSS | Header pill showed one static text |
| Module panel | CSS | node tap | 220ms | out | CSS keyframes | Origin `top left` of the panel, not the node; no exit |
| Booking dialog | CSS | button | 280ms | out | CSS keyframes | Grew from the centre; instant close |
| Booking progress | Tailwind | step | 500ms | out | CSS `width` | Animated `width` (layout) |
| Result rows / step swaps | Tailwind | mount | 300ms | Tailwind `ease-out` | `@starting-style` | Built-in curve; durations 300 vs 500 |
| Simulator pile / pings / flow | CSS | events | 360ms, 900ms, 420ms | out / in-out | CSS | Ad-hoc durations |
| Summary card | Tailwind | day done | 500ms | out | `@starting-style` | No hand-off to the payoff card |
| Payoff card arrival | CSS | thread end | 500ms | `ease` | CSS | OK; numbers static |
| Magnetic CTA | `Magnetic.tsx` | pointer | spring 240/18/0.5 | spring | Motion | Inline config |
| Header background, FAQ, links | CSS / Tailwind | scroll / toggle / hover | 160 to 320ms | mixed | CSS | Mixed values |

What was inconsistent: about 25 hand-typed durations (150, 160, 200, 220, 260, 280, 300, 320, 360,
420, 500, 520, 620, 700, 820, 900, 950, 1050, 1100ms), three families of curves (Emil's, GSAP's
`expo/power2`, Tailwind's built-ins), one blur transition, one `width` animation, and no causal links
between scenes. Each scene started on its own trigger.

## 2. Tokens

| Token | Value | Use |
| --- | --- | --- |
| `ease.out` / `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Every enter and exit. Also Tailwind's `ease-out` utility, which is overridden in `@theme` |
| `ease.inOut` / `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | On-screen travel: S flight, pulse flights, thread hint, progress bars |
| `ease.drawer` / `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Sheets. Vaul uses this curve natively, so the phone sheet matches |
| `ease.expo` / `--ease-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Masked headline reveals only |
| `dur.press` | 120ms | `:active` scale 0.97 |
| `dur.hover` | 180ms | Colour and border changes (`ease`) |
| `dur.micro` | 200ms | Toggles, labels, pill text swap |
| `dur.panel` | 260ms | Panels, dialogs, mounted results (`.enter-up`) |
| `dur.exit` | 170ms | Every close (about 65% of the enter) |
| `dur.morph` | 420ms | Rings, flow segments, progress |
| `dur.flight` | 640ms | S to header, pulse flights (scaled by distance, clamped 420 to 860ms) |
| `dur.reveal` | 800ms | Chapter heading reveals |
| `dur.settle` | 1200ms | Beam draw-on |
| `stagger.base` / `--stagger` | 50ms | Lists, builder tags |
| `stagger.strong` | 90ms | Headline lines (first-run waves) |
| `stagger.flow` | 110ms | Modules lighting along their flows after a pain pick |
| `spring.magnetic` | stiffness 240, damping 18, mass 0.5 | Magnetic CTA (pointer-driven, interruptible) |
| `spring.tilt` | stiffness 220, damping 24, mass 0.6 | Founder cards: pointer tilt, lift and press (critically damped, ~0.33s) |
| `spring.flip` | visualDuration 0.5s, bounce 0.18 | Founder card flip (a physical turn, a touch of bounce) |
| `PULSE_LINE` | 0.58 of the viewport | Where the thread's pulse rides; chapter entrances fire on the same line |

GSAP receives the exact same curves through `gsapEase.*`, a cubic-bezier solver in `motion.ts`, so
GSAP no longer uses look-alike `expo.out` or `power2` curves. Scrubbed tweens use `ease: "none"`.

## 3. Choreography map (scene, hand-off, next scene)

| # | Scene | Hand-off | Next scene | Tokens |
| --- | --- | --- | --- | --- |
| 1 | Preloader: the S draws (560ms, 50ms stagger) and fills | The same S is measured and flown into the header logo with one transform. The backdrop dissolves under it, and the header mark appears on the frame it lands (no double) | Header logo; wordmark slides in | flight 640ms in-out; backdrop 640ms in-out; strokes/line exit 170ms |
| 2 | S takes off | 150ms later `signalIntroDone`: headline lines rise from their masks while the S is still travelling | Hero copy | expo 700ms, 90ms stagger |
| 3 | Headline | Subtitle, CTAs, chips and hint follow (10px rise, 50ms stagger that shrinks) | Particles (already rendering behind the dissolving backdrop) | out 560ms |
| 4 | Business chip picked | A pulse leaves the chip and arcs onto the thread's first dot. The dot rings, then a hint pulse runs down the thread to "Dónde duele" | Thread | flight; ring 700ms out; hint in-out by distance |
| 5 | Thread pulse reaches a chapter dot (scroll) | The dot rings, and the chapter heading's masked reveal fires on the same viewport line (`PULSE_LINE`). Scrolling back above the dot reverses it | Chapter heading (Dónde duele, Tu sistema, El cambio, Quiénes somos, Agenda) | reveal 800ms expo; `toggleActions: play none none reverse` |
| 6 | Pain chip picked | A pulse flies from the chip into "Tu sistema" (module count). The module tags arrive in a 50ms wave, and the related modules ring in flow order on the map (110ms steps) | Builder + map | flight; builder-tag 260ms out; node-hit 900ms |
| 7 | Module node tapped | The panel grows out of that node (`transform-origin` measured at the node centre) and closes back into it, faster. A tap on another node mid-close wins | Panel | 260ms in, 170ms out |
| 8 | "Probar mi sistema" | Rings run module by module, and the header pill follows step by step ("Probando · CRM" … "Prueba completa"). When the order finishes, a hint pulse continues down the thread to "Mira el cambio" | Header pill, thread, chapter 4 | 480ms per step; pill swap 200ms; hint |
| 9 | Simulator day completes | The payoff card's "Tu día de ejemplo" numbers count up from zero (NumberFlow) the first time the card is in view, with one quiet highlight | Payoff card | NumberFlow; highlight 1.6s out |
| 10 | "Agendar cita" tapped | Desktop: the dialog scales out of the tapped button (origin-aware) and closes back toward it (Esc animates too). Phone: vaul sheet on the drawer curve | Booking | 300ms in / 170ms out; vaul 500ms drawer |
| 11 | Booking sent | The confirmation flies to the header pill once the sheet or dialog is gone (inline: right away). The pill rings and rests on "Cita lista" | Header pill | flight; ring 600ms |
| 12 | Chapter index / mobile strip / progress | Same tokens: 200ms out labels, 260ms strip, scroll-timeline progress | n/a | micro, panel |

## 3b. Founder cards ("cartas de presentación")

- **Entrance**: GSAP `from` per card when the pulse reaches the "Quiénes somos" dot (on phones, when
  each card enters the screen): y 72px, rotateX 18°, z -40px, opacity 0, origin bottom centre,
  `dur.reveal` 800ms, `gsapEase.out`, `stagger.strong` 90ms between cards. Reverses on scroll up.
- **Tilt / lift / press**: Motion springs on `spring.tilt`; only transform and opacity move. The
  glow follows the pointer on the same spring. Fine pointers only.
- **Flip**: `spring.flip` on rotateY; the face under the pointer is inert while hidden.
- Reduced motion: no entrance, tilt or lift; the flip is a 140ms crossfade.
- The back face centres its content block in the free height, so both backs stay balanced.

## 3c. Backdrop: the living background (`components/backdrop/Backdrop.tsx`)

- **Layer**: one fixed `<canvas>` (2D) at `z-index: -1` (under in-flow content, over the html navy),
  `pointer-events: none`, DPR capped at 2. Two CSS radial glows (blue top-left, violet bottom-right)
  drift with the page on a scroll timeline (compositor only, `@supports (animation-timeline)`). A
  static SVG-noise grain at 7% kills gradient banding.
- **Constellations**: sparse twinkling stars plus 5 to 14 fixed clusters (4 to 7 nodes, joined by a
  minimum spanning tree). Each cluster scrolls at its own parallax depth (0.16 to 0.42 of the scroll)
  and wraps off-screen; a slow sine drift keeps them alive. Fewer nodes on phones (area based).
- **Pointer** (fine pointers): stars within 180px brighten and nearby ones connect, on a spring-like
  lerp (0.12/frame) so it never snaps.
- **El hilo**: `Thread` dispatches `sx:chapter` when its pulse reaches a chapter dot. The backdrop
  takes that dot's position (`getThread().point`), finds the nearest on-screen constellation, re-roots
  its tree at the closest node and runs a bright front along the edges hop by hop (2.2s), with a fading
  cyan line from the dot into the stars.
- **Dim**: 50% behind text-heavy chapters (comparison, pricing, FAQ, contact), eased.
- **Light waves** (`<LightWave />`): fibre bundles of thin blue→violet→cyan strokes with two wide soft
  strokes for glow (no filters), at the hero bottom and before Contact; the SVG drifts ±3% over 28s
  (34s flipped) on the compositor.
- **Stops**: tab hidden, "Pausar movimiento" and reduced motion stop the loop; reduced motion draws one
  static frame (no drift, twinkle, parallax, waves or glow travel).

## 3d. Official isotype in motion

- The S is the official raster everywhere (`<LogoMark />`, generated sizes in `public/brand`).
- **Intro**: the PNG is revealed by a diagonal wipe from the violet foot to the cyan tip (620ms
  in-out, a 3px blur resolving), a brand glow (900ms out) and one light sheen masked to the mark;
  then the same element flies into the header as before.
- **Hero**: particle targets and colours are sampled from the official PNG's opaque pixels. As the
  damped scroll progress goes from 0.93 to 1, the cloud crossfades (shared `inOut` curve) to the real
  PNG placed on the same box; scroll-linked, so it reverses exactly on the way up.

## 4. Rules kept

- Only `transform`, `opacity` and `clip-path` animate. The booking progress moved from `width` to
  `scaleX`, and the blur on the hero fragments was removed.
- Flights are WAAPI on one fixed element: compositor-only, at most two at once, and retargeted rather
  than queued. Pill messages and the thread hint cancel their previous run.
- Body text and prices never animate. Only headings, small UI and summary counters do.
- Reduced motion: no preloader, no flights, rings or hints, and the thread is static. Headings stay
  visible. Panels, dialogs and mounted UI crossfade in 150ms or less (the global rule makes the rest
  instant). Everything stays usable.

## 5. Leftovers

- Projects uses the line reveal. The Founders heading is static, because the chapter "Quiénes somos" is entered at Projects. "El cambio" uses the block clip reveal (its text changes
  with the business type, so it can't be split into lines).
- The simulator's own internal motion (pile, pings, flow dots) keeps its sequencing. Only its tokens
  changed.

## 6. Restructure notes (2026-12-18)

- **Preloader**: 520 to 780 ms, once per session, skippable (click, key), never hides the H1 from LCP; the sparkle stays.
- **Hero**: no SplitText headline reveal (the H1 paints immediately). Scroll exit: the hero visual (particles, official S, caption) fades, scales to 0.94 and blurs slightly, scrubbed and reversible; on phones the copy steps aside first so the S assembles mid-screen and the "Del caos al sistema" caption sits under it.
- **Backdrop**: fades in over 1.8 s, settles to stillness by 5.4 s (WCAG 2.2.2), then sleeps and redraws only for scroll, pointer and chapter waves. Dimmer (0.45) behind text-heavy sections. Static with reduced motion.
- **Light waves**: scroll-linked (`animation-timeline: view()`), no infinite drift.
- **Module map cable**: every edge carries a travelling light (core, halo, comet tail; cyan to blue to violet), staggered with negative delays; edges of the focused module run faster and flow out of it. A pulse reaching a node fires a short ring and three glints, timed from the curve geometry (under 1 flash per second per node, WCAG 2.3.1). Runs only on screen, pauses with "Pausar movimiento"; reduced motion shows a static glowing cable. Tiles float 28px above the plane, which leans with the scroll (view timeline on a registered `--scroll-rx`) and a fine pointer.
- **Comparison**: each row turns when it reaches 64% of the viewport and turns back on scroll up (ScrollTrigger callbacks, CSS transitions). Wide: "Antes" recedes (rotateY 18deg, back 36px), the arrow line fills, "Con SYDANEX" swings forward from -34deg and lights. Phones: the card flips on Y. The side cable lights down to the last turned row; the last one fires the thread hint toward "Cómo trabajamos".
- **Demo panel**: tilts into place on scroll entry (ends flat), the glass plate behind it follows a fine pointer a few pixels; phones flat.
- **Client marquee**: 46 s per set, linear, translate exactly one set (-25% of a 4-set track).

## 7. Camera and typing (research 07, atomchat, 2026-12-19)

- **Map camera** (`SystemDiagram.tsx`, `.map-camera-*` in globals.css): clip > camera > lens > map.
  The camera starts close on WhatsApp (scale 2.1 wide / 1.7 phones, origin on the WhatsApp tile) with a
  decorative "Nuevo mensaje de un cliente" bubble, and pulls back to the whole system over the named view
  timeline `--mapcam` (`entry 0%` to `cover 46%`): scroll-linked, reversible, compositor only. The cable,
  lights and sparks live inside it, so they stay intact. Firefox (no view timelines), reduced motion and
  "Pausar movimiento": flat, no bubble.
- **Pick push-in**: picking a pain pushes the lens in on the module that solves it (scale 1.42, the module
  moved 55% of the way to the centre), holds 900ms while it rings, and pulls back (`dur.flight` in,
  `dur.reveal` out, `ease.inOut`, WAAPI). A new pick restarts from the current transform. Skipped when
  less than 60% of the map is on screen, with reduced motion and with "Pausar movimiento". The lens
  carries the `perspective` the leaning plane needs.
- **Live chat** (`demo/LiveChat.tsx`, next to the "Mira el cambio" intro): the scenario's first message
  arrives (260ms out), "escribiendo…" in the header and three dots (from 900ms), the reply types itself
  from 2.4s, then the modules that updated light one by one (`stagger.flow` x2). Once per view at 45%
  visible; tap skips; scrolling away, "Pausar movimiento" and reduced motion show it complete; "Ver de
  nuevo" replays. Copy in `es.ts` (`demo.chat`), per scenario, labelled "Ejemplo ilustrativo".
- **TypedText / TypeOnView** (`ui/TypedText.tsx`): per word, cadence 45ms + 22ms per letter, +130ms after
  a comma, +260ms after a full stop; words keep their place and fade in (120ms out), a 2px cyan caret
  follows the last word. Full text always in an sr-only span. Used only for the chat reply and the
  "¿Te suena?" closing line (fires on the pulse line). Body text still never animates.
