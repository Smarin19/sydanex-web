# SYDANEX design notes (v3, phase 1)

## Direction

The founders chose v1 over v2: clean, clear, minimal, the sparkly S-mark intro, and flows that
connect. v2's stacked 3D discs ("Núcleo") felt saturated and said nothing, so they are gone with all
their code. Phase 1 restores v1 and adds interactivity and a short booking flow; phase 2 brings a new
3D/interaction concept that must inform, not decorate.

## Visual system (v1)

- Colour: navy scale `n-1..n-12` (`#0a0f1f` background), one action blue `#1e5bff`, cyan accent
  `#00d1ff` for live things (flows, selection, focus). Tokens live in `src/styles/globals.css`.
  Checked against the 2026-12-18 brand board: primary `#0A0F1F`, secondary `#1E5BFF`, accent `#7A27FF`,
  support `#00D1FF`, neutral `#F5F7FF` are exactly the site tokens (bg/n-1, action, violet, accent, fg).
  The S isotype is the official raster (`public/brand/isotipo-s*.{png,webp}`, from
  `references/brand/isotipo-s-official.png` via `scripts/generate-icons.mjs`); never redraw it.
- Type: Hubot Sans (display, wide), Mona Sans (text), Martian Mono (small labels). Fluid steps
  `text-step--2 .. text-step-5`; body never below 16px on phones.
- Radius 6px controls, 10px panels. Sections are separated by 1px lines, no cards-in-cards.
- z-index scale only through tokens: `--z-content`, `--z-sticky`, `--z-header`, `--z-menu`,
  `--z-dialog`, `--z-preloader`, `--z-skip`.

## Primary action: "Agendar cita"

One label everywhere (`copy.cta`). Every trigger is `BookingButton`, which flips a tiny store; the
sheet/dialog is mounted once in the layout (`BookingRoot`) and lazy-loaded on idle or first open.

- Phones: vaul bottom sheet (drag to dismiss, focus trap, keyboard-aware). Desktop (>= 48rem): native
  `<dialog>` with `showModal()` (focus trap, Esc, inert page). Lenis pauses while it is open.
- Step 1: one tap on a pain chip (same data as the "Sistema vivo" picker; the choice is shared).
- Step 2: Nombre, WhatsApp, Empresa (optional), Mañana/Tarde, Ley 1581 consent. Inline errors,
  focus moves to the first invalid field, success state with a "reopen" link.
- Submit: `site.bookingUrl` (empty, TODO) with `name`, `notes`, `phone`, `company`, `time`, `pain`,
  `modules` query params; otherwise WhatsApp click-to-chat with a formatted message.
- The final section ("Cuéntanos qué te está frenando") renders the same flow inline.

## Interactivity

- "Sistema vivo": each module node is a button. Its panel shows what the module does, an example and
  an "Incluir en mi demo" switch; included modules get a check on the node and are listed (removable)
  in the booking flow and in the message. The node's data paths light up while its panel is open.
  Esc, the close button or a tap outside closes it.

## Mobile first

- Designed at 390x844 first, then 768 and 1440. Tap targets are at least 44px on phones.
- Header keeps "Agendar cita" visible on phones (WhatsApp icon moves out below 26rem).
- A sticky bottom "Agendar cita" bar appears on phones after the hero, hides over the final booking
  section and while the sheet is open; the footer reserves space for it.
- Lighter hero on phones: 4,500 particles (was 6,500) and a 1.5 pixel-ratio cap. Reduced motion keeps
  the static mark, no preloader and native scroll.

## Homepage structure (restructure, 2026-12-18)

Research 05 ("conviction ladder") plus the founders' review of the same day. One job per block:

1. **Hero** (`#inicio`): what we do and for whom (eyebrow: "Software a la medida para pymes · Cali, Valle del Cauca"), the H1 "Primero ves tu sistema funcionando. Después decides." (never hidden or JS-revealed), a subhead naming what we build, ONE primary CTA "Agendar cita por WhatsApp" with the reply microcopy, a quiet "Mira cómo funciona" link (desktop), and the key-points strip (promises taken from es.ts only).
2. **Client logos band**: "Han confiado en nuestro equipo", real logos in monochrome light versions (`public/clients/`, built by `scripts/generate-client-logos.mjs`; originals untouched). Content-width panel with edge fades; seamless 4-set marquee (exactly one set per loop), pauses on hover, focus, touch, its button and "Pausar movimiento"; reduced motion shows one static wrapped row. Replaces the old Clients placeholder and the Proyectos section.
3. **"¿Te suena?" + module map** (`#dolores`, dark tinted on-brand surface): picking a pain rings the module that solves it on the map and explains it in "Lo resuelve" (description, example, "Se conecta con", "Probar mi sistema"). The map layout is the e76d5b4 one; it is always visible, and before any pick the first pain is previewed.
4. **Demo** (`#demo`, "Mira el cambio"): the day simulator inside a floating device panel on wide screens.
5. **"Así cambia tu día a día con SYDANEX"** (`#comparacion`): the demo's second act, its own block. A before/after table: process, muted "Antes" (problem icon, a little crooked), arrow, lit "Con SYDANEX" (check, layered glass). Phones: one flip card per row with an "Antes / Con SYDANEX" indicator. Footnote "Comparación cualitativa. No son métricas medidas." stays.
6. **Cómo trabajamos** (`#proceso`): process steps (swipe on phones) + pricing receipt + commitments in one section.
7. **Equipo** (`#nosotros`): centered pair of cards, no numbers. Each co-founder card reads "Cofundador · CEO" plus the department they lead (Dirección de Tecnología / Dirección de Marca y Crecimiento). No WhatsApp on the cards; no headcount claims.
8. **FAQ** (`#preguntas`), with the security and technology questions folded in, then **Contact** (`#contacto`) with the booking flow and the support inbox (mailto).

Background: a lighter navy (`#0e1630` to `#0b1124`) so the constellations read; the hero keeps a calm scrim behind the text column. Body text stays at or above 11:1 on it, muted text above 8:1.

3D is used only where it explains something: the module tiles float above the cable plane, the comparison's turn is the change itself, and the demo panel reads as a real system. Everything goes flat with reduced motion.
