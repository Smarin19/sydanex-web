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
