# SYDANEX design system

The governing brief is `references/research/03-minimal-futurist-direction.md` ("03"). Where it
conflicts with research 01, 02 or an earlier design note, 03 wins. This file records what was built
from it, the numbers behind each decision, and where the build departs from 03.

> Impeccable context: the project has no `PRODUCT.md`, and the interactive `impeccable init` interview
> could not run in this session, so 03 served as the product and design brief. Run `impeccable init`
> with the founders to capture product context properly.

## 1. Concept

Minimal, engineering-drawing futurism: a navy sheet, a visible 12-column hairline grid with
registration crosses, mono section indices like drawing-sheet numbers, spec tables instead of icon
grids, and one machined object, **El Núcleo SYDANEX**. It is six plates, one per module, that move
from loose parts (chaos) into one aligned system as the visitor scrolls. The object is the only
"light" on the page. Everything else is type, lines and space.

## 2. El Núcleo (3D)

### Build

- Everything is procedural: there are no downloaded models, HDRs or textures. No external assets
  exist, so there are no licences to track. The fonts are Hubot Sans, Mona Sans and Martian Mono
  (SIL OFL) via `next/font`.
- Plate data lives in `src/content/nucleo.ts`: ids, codes, radius and thickness in mm, material and
  face feature. Module names are placeholders in `es.ts`.

| Code | Module | Ø (mm) | Thickness | Material | Face |
| --- | --- | --- | --- | --- | --- |
| SDX-01 | Ventas (WhatsApp, leads) | 100 | 5 | titanium | S-mark emboss with cyan seam |
| SDX-02 | CRM | 112 | 5.5 | anodised blue | raised ring |
| SDX-03 | Inventario | 106 | 4.5 | brushed aluminium (anisotropic) | turned finish |
| SDX-04 | Finanzas | 115 | 6.5 | smoked glass (transmission) | clear |
| SDX-05 | Automatizaciones | 109 | 5 | graphite | radial grooves |
| SDX-06 | Reportes | 120 | 8.5 | titanium | knurled base band |

- Geometry: a custom flat-normal lathe (`webgl/nucleo/geometry.ts`) keeps the 0.7 mm chamfers crisp.
  The stock LatheGeometry averages normals and would round them. Tangents follow the circumference,
  so brushed anisotropy reads correctly. Each plate (except the top) has 3 dowel pins, plus rim index
  ticks and an engraved code (`SDX-03 · INVENTARIO`, canvas texture in Martian Mono).
- Cyan channel: a 0.022-unit torus under each top chamfer plus a fresnel additive sheath (radius
  0.065). That sheath is the page's only "bloom", tied to the channel. There is no post-processing
  pass.
- Lighting: a studio room built in code and baked with `PMREMGenerator.fromScene`. It has a key
  softbox, an overhead panel, two rim strips, a front fill and a floor bounce, all emissive planes
  (Lightformer-style, without drei). `scene.environmentRotation` sweeps the highlight across the
  chamfers every 7.5 s. Tone mapping is AgX at exposure 1.05.
- Camera: a long lens (fov 20° at z 60). Orbit is expressed as object rotation and stays under 30°
  of azimuth change. Elevation runs 22° (chaos) → 36° (aligned) → 19° (exploded).

### Placement: one persistent canvas

`NucleoLayer` mounts one fixed canvas behind the content (z 1). Only the hero and the pinned
sequence register DOM anchors (`NucleoAnchor`, `src/lib/nucleo-state.ts`). Every frame, the anchor
with the largest visible area wins, with 0.12 hysteresis. The object is locked to that box (fitted to
15 × 12 world units), so it scrolls with the page; it only glides (0.45 s) during the hero → sequence
handoff. Path: hero (chaos) → sequence (pinned) → the stage scrolls away and the canvas fades out,
hides and stops drawing. Later sections (pains picker, contact) use the SVG `NucleoDrawing` instead of
the 3D object, so nothing follows the visitor down the page.

### Sequence choreography (`webgl/nucleo/choreography.ts`)

The track is 270svh (1.7 viewports pinned), scroll-scrubbed with no snapping (ScrollTrigger progress,
Lenis lerp 0.11, scene damping 0.08 s). Every stretch of the track moves something. There are three
stops, each with one honest number:

| Progress | Stop | What happens | Beat |
| --- | --- | --- | --- |
| 0.00–0.34 | CHAOS → ORDER | Plates register bottom-first (start 0.02 + 0.038·j, width 0.12), magnetic snap curve, no overshoot; channel lights on register | "1 sistema" |
| 0.34–0.72 | EXPLODED | Stack separates (0.34–0.50, 1.35 units/gap), slow truck (0.50–0.72); leader lines + mono labels; module picker opens a plate | "6 módulos" (switch at 0.30) |
| 0.72–1.00 | Reassembled | Plates close (0.72–0.84); one cyan pulse runs bottom → top (0.80–0.95), the S seam lights last | "4+ años" (switch at 0.68) |

The chaos poses use a fixed seed (`mulberry32(1581)`): offsets of 3–20 mm and tilts of 3–25°.
Pointer parallax applies on desktop only, and only while the parts are loose.

## 3. Performance and fallbacks

- three.js and R3F are code-split. The scene chunk (~935 KB raw, ~248 KB gzip) loads after first
  paint and never blocks the H1 or the CTA, which are server-rendered HTML visible at 0 ms.
- `frameloop="demand"`: the scene renders only while something moves. It sleeps when no anchor is
  on screen, when the tab is hidden, or when motion is paused and the object has settled.
- Adaptive quality: below 42 fps the DPR steps down 0.25 at a time (to 1); below 30 fps the glass
  drops transmission.
- Two tiers. **High** (default) has 192 radial segments, 4096 px rim textures, real glass and DPR up
  to 1.75. **Mid** (coarse pointer, width < 768 or ≤ 4 cores) has 112 segments, 2048 px textures,
  smoked metal instead of glass and DPR up to 1.5.
- Preloader readiness is real, not timed. The weights are: fonts 0.2, scene chunk 0.3, environment
  0.2, `compileAsync` 0.2, first frame 0.1. It shows for at least 700 ms, is capped at 1.8 s (CSS
  failsafe 2.4 s), and is skipped on repeat visits (sessionStorage) and in static mode.
- Static mode (`html[data-nucleo="static"]`) applies under reduced motion, without WebGL 2, without
  JS, or on context loss. The head script picks the mode before first paint, so the layout never
  jumps. Every 3D view swaps for an SVG engineering drawing (`NucleoDrawing`: oblique projection,
  hatched glass, Ø dimension line). The sequence unpins and lists all three beats, and the picker
  still works on the exploded drawing.
- "Pausar movimiento" (hero on desktop and footer) stops the idle drift, the highlight sweep and the
  preloader lines. Scroll-driven motion stays, because the visitor drives it.

## 4. Grid, type, colour, radius, lines

- Grid: 12 / 8 / 4 columns, margin `clamp(20px, 4.5vw, 80px)`, gutter `clamp(16px, 1.6vw, 24px)`,
  1440 max width. Visible hairlines appear in the hero (desktop and mobile) and in process and
  pricing (desktop only, so lines never cross body copy on small screens).
- Type: Hubot Sans for display (115% width on the hero, 110% on H2), Mona Sans for reading, Martian
  Mono for indices, codes, numerals and labels. Hero `clamp(40px, 5.3vw, 92px)`; H2
  `clamp(32px, 4vw, 64px)`; body 16/24 (17/28 at ≥1280).
- Colour budget: navy and paper surfaces. Blue `#1E5BFF` is used only for action fills, focus and
  the selected line. Cyan `#00D1FF` marks only the live signal: the channel, the status dot and the
  success text. Violet stays inside the logo. There is no gradient text and there are no DOM glows.
- Contrast (WCAG, measured on the shipped tokens):

| Pair | Dark | Light |
| --- | --- | --- |
| fg on bg | 17.83 | 17.83 |
| muted (66% / 68%) on bg | 7.22 | 7.59 |
| subtle (54% / 58%) on bg | 4.96 | 5.37 |
| subtle on surface | 4.73 | 5.04 |
| form control border on bg (1.4.11) | 4.08 | 4.49 |
| white on action blue | 5.26 | 5.26 |
| cyan-text on bg | 13.23 | n/a |

- Radius: 0 for layout and media, 4px for controls, full only for status dots.
- Lines: `--line-1` at 8% (dividers), `--line-2` at 16% (structure), `--line-3` blue (selected, focus).
  Hover changes the line colour in 180 ms; press is `scale(.98)` in 120 ms. Nothing tilts or
  magnetises.

## 5. Motion tokens and transitions

Curves (Emil Kowalski): `--ease-out cubic-bezier(.23,1,.32,1)`, `--ease-in-out
cubic-bezier(.77,0,.175,1)`, `--ease-drawer cubic-bezier(.32,.72,0,1)`, `--ease-expo-out
cubic-bezier(.16,1,.3,1)`. Durations: press 120, hover 180, micro 200, panel 320, morph 420,
reveal 900, settle 1200 ms. There is no ease-in on UI.

| 03 id | Where | Implementation |
| --- | --- | --- |
| T1 masked line reveal | Hero H1, Process and Contact headings | GSAP SplitText, yPercent 105 → 0, 0.9 s expo-out, 80 ms stagger |
| T2 scrubbed object | Núcleo sequence | ScrollTrigger progress → damped targets |
| T3 theme chapter | Dark → light (team to pricing), light → dark (comparison) | ScrollTrigger writes `--mix`; tokens swap at 0.5 so contrast holds every frame; the header adopts the chapter under it |
| T4 sticky stack | Process | `position: sticky` + `animation-timeline: view()` scale .94 / opacity .5 (desktop, motion allowed) |
| T5 grid draw-on | Hero grid | scaleY from 0, 900 ms, 40 ms stagger |
| T6 odometer | Sequence beats | per-digit 0–9 strips, 700 ms ease-out, 30 ms per digit |
| T8 grid spotlight | Hero grid | radial mask follows a fine pointer (lerp .12) |
| T10 blur swap | Picker panel, module line, project preview, form step 2 | `@starting-style` opacity 0 + blur(2px), 200 ms |

Reduced motion keeps opacity and colour changes and drops movement. The odometer shows its final
value without rolling.

## 6. Conversion patterns used

- One CTA label everywhere, "Agenda tu demo": header, hero, after the demo, pricing and the contact
  submit. There is one text link, "Ver cómo funciona".
- A two-step form: one tap on the pain (shared with the picker), then name, WhatsApp or email,
  business and team size, with Ley 1581 consent. It posts JSON to `site.formEndpoint` and falls back
  to mailto. Without JS both steps show and post through the mail app.
- Commitments C-01…C-04 and security S-01…S-04 appear as spec tables. Pricing is an illustrative
  phase table labelled "Ejemplo ilustrativo". The demo is labelled "Datos de ejemplo".
- Projects: team experience, not SYDANEX clients. They are config-driven (`src/content/projects.ts`),
  and unknown sectors and countries stay "Por confirmar". The logo slots read "Logo pendiente de
  autorización".
- Before / with SYDANEX: qualitative rows only, with the source line "Comparación cualitativa. No son
  métricas medidas."

## 7. Deviations from 03

- No drei and no postprocessing: the lightformer environment is hand-built and the bloom is replaced
  by a fresnel sheath on the channel only. This saves weight, and keeps the "one light" rule literal.
- Hero type is `clamp(40px, 5.3vw, 92px)` rather than 52–124px, because the agreed H1 is two long
  sentences.
- The comparison is a split-theme spec table, not a drag divider: the table is readable without
  interaction and on a phone.
- Section padding is a flat 128px on desktop; the extra 192px before chapter changes was not applied.
- The client logo row renders nothing until real, permitted logos exist (03 #17), instead of
  placeholder slots.
- `next/link` prefetch is off for the privacy links: the static export names its segment payloads
  differently from what the client requests, which caused a harmless 404 in the console.
