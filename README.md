# SYDANEX Tech Group website

Marketing site for SYDANEX Tech Group, a two-founder studio in Palmira, Valle del Cauca (Colombia)
that builds custom software for SMEs: CRM, inventory, finance, lead capture and WhatsApp automation.

Concept: **"Del caos al sistema"**. A particle field in the hero starts as scattered chaos and
assembles into the SYDANEX "S" as you scroll, while real-world fragments (a WhatsApp bubble, a
spreadsheet cell, a sticky note, an invoice) are pulled into it. The rest of the page stays calm:
a live module map, a working mini CRM pipeline, the process, the founders and a contact form.

## Stack

| Package | Version |
| --- | --- |
| Next.js (App Router, static export) | 16.5.1 |
| React / React DOM | 19.3.1 |
| TypeScript (type checking) | 7.0.2, installed as `typescript-7` |
| TypeScript 6 API (ESLint, Next tooling) | `@typescript/typescript6` 6.0.2, aliased as `typescript` |
| Tailwind CSS (`@tailwindcss/turbopack`) | 4.3.5 |
| motion | 15.0.2 |
| gsap + @gsap/react | 3.15.1 / 2.1.2 |
| lenis | 1.3.30 |
| three / @react-three/fiber | 0.187.0 / 9.8.2 |
| @phosphor-icons/react | 2.1.10 |

Why two TypeScript packages: TypeScript 7 is the native compiler and has no JavaScript API, and
typescript-eslint (used by `eslint-config-next`) still needs the TS 6 API. The TS 6 package is
aliased as `typescript` so tools that `require("typescript")` get it; `npm run typecheck` runs the
TS 7 compiler explicitly. Note that `npx tsc` resolves to TS 6.

## Scripts

```bash
npm ci                 # install
npm run dev            # dev server on http://localhost:3000
npm run lint           # ESLint (next/core-web-vitals + typescript)
npm run typecheck      # TypeScript 7, no emit
npm run build          # static export to out/
npm run preview        # serve out/ on http://localhost:4173 (BASE_PATH=/sydanex-web to mimic Pages)
node scripts/generate-icons.mjs   # regenerate public/icon.svg after changing the mark geometry
```

## Deploy

`.github/workflows/deploy.yml` builds on every push to `main` and publishes `out/` to GitHub Pages
with `NEXT_PUBLIC_BASE_PATH=/sydanex-web`. In the repository settings set **Pages > Source** to
**GitHub Actions**. When the site moves to its own domain, remove `NEXT_PUBLIC_BASE_PATH` from the
workflow and set `NEXT_PUBLIC_SITE_URL` to the domain.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | Sub-path the site is served from (`/sydanex-web` on Pages, empty on a domain) |
| `NEXT_PUBLIC_SITE_URL` | Absolute site URL for canonical, Open Graph and sitemap links |
| `NEXT_PUBLIC_NOINDEX` | `true` on previews: adds `noindex, nofollow` so they stay out of search results |

## Where things live

```
src/
  app/            layout (fonts, metadata, boot script), home page, data policy page,
                  og.png and apple-touch-icon.png (generated at build), sitemap, robots
  components/
    brand/        LogoMark, Wordmark, Logo and the shared mark geometry
    sections/     one component per homepage section
    booking/      "Agendar cita" flow: BookingFlow (2 steps), BookingModal (vaul sheet / <dialog>),
                  BookingRoot (lazy, in the layout), BookingButton, StickyBookingBar, compose.ts
    ui/           Magnetic, MotionToggle, RevealHeading
    webgl/        HeroScene (lazy loaded, hero only), shaders, layout math
    providers/    SmoothScroll (Lenis + GSAP ticker)
  content/        es.ts (all copy), site.ts (contact data, bookingUrl, founder TODOs), clients.ts,
                  system.ts, projects.ts (team experience)
  lib/            small helpers (stores, media queries, base path, WhatsApp links)
  styles/         globals.css (Tailwind v4 @theme tokens)
docs/DESIGN.md    design system and the reasoning behind it
```

All visible copy is in `src/content/es.ts`. To add English later, create `en.ts` with the same
`Messages` type and switch it in `src/content/index.ts`.

## Before launch (founders)

Search the code for `TODO(founders)` and `TODO(legal)`. In short:

- `src/content/site.ts`: WhatsApp number, email, then set `contact.confirmed = true`; response time;
  "desde" prices; `bookingUrl` (Cal.com/Calendly; until then "Agendar cita" opens WhatsApp with a
  prefilled message); process timings; Santiago's photo and profile links.
- `src/content/projects.ts`: sector, country, role, link and logo permission per project.
- `src/content/clients.ts`: real client logos in `public/clients/` with written permission, then set
  `showPlaceholders = false`.
- `src/content/es.ts`: confirm the tools listed in "Stack y seguridad"; have a lawyer review the
  data policy (legal name, NIT, address).
- `src/components/brand/`: replace the reconstructed logo with the official vector files.

## Accessibility and performance notes

- Reduced motion: no preloader, no particle field (static mark instead), no smooth scroll.
- A pause control stops all ambient motion (in the hero on desktop, and always in the footer).
- three.js is code-split and only loads for the hero; the canvas pauses when off screen and lowers
  its pixel ratio or particle count if the frame rate drops.
- Without JavaScript the page renders fully: no preloader, static hero, native FAQ and links.

## v3, phase 1 (current)

Founders preferred v1, so v1 is the base again: sparkly S-mark preloader, particle hero, "Sistema
vivo" with animated flows and the pain picker, v1 colours and type. The v2 3D Núcleo was removed.
Kept from v2, restyled to v1: team projects, "Antes, y con SYDANEX", Daniel Borrero's bio, noindex.

- **Agendar cita** is the one primary action (header, hero, module panels, sticky bar on phones,
  final section). It opens a 2-step flow: pain chip, then Nombre, WhatsApp, Empresa (optional),
  Mañana/Tarde and Ley 1581 consent. Submit opens `site.bookingUrl` with the data as query params, or
  WhatsApp (`site.contact.whatsapp`) with a prefilled message while no booking page exists.
- Module nodes in "Sistema vivo" are buttons: a panel says what the module does, gives an example and
  has an "Incluir en mi demo" switch whose modules travel with the booking.
- Phase 2 will add a new 3D/interaction concept; see `docs/DESIGN.md`.
