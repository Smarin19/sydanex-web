# SYDANEX Tech Group website

Marketing site for SYDANEX Tech Group, a two-founder studio in Palmira, Valle del Cauca (Colombia)
that builds custom software for SMEs: CRM, inventory, finance, lead capture and WhatsApp automation.

Concept: **minimal futurism as an engineering drawing**, with **El Núcleo SYDANEX** as its signature.
The Núcleo is a procedural, machined 3D object with six plates, one per module (Ventas, CRM,
Inventario, Finanzas, Automatizaciones, Reportes). It starts loose in the hero, snaps into one aligned
system as you scroll, opens into a labelled exploded view, and reassembles with one cyan pulse. The
rest of the page is type, hairlines and spec tables: pains, a "where to start" picker, a working mini
CRM, team projects, the process, the founders, pricing, a before/after table, the FAQ and a
two-step contact form. The design system and its reasoning are in `docs/DESIGN.md`.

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
| `NEXT_PUBLIC_NOINDEX` | `true` on preview deploys: adds `noindex, nofollow` (remove for launch) |

## Where things live

```
src/
  app/            layout (fonts, metadata, boot script), home page, data policy page,
                  og.png and apple-touch-icon.png (generated at build), sitemap, robots
  components/
    brand/        LogoMark, Wordmark, Logo and the shared mark geometry
    sections/     one component per homepage section (nucleo/ holds the pinned sequence and the
                  SVG engineering drawing used as the static fallback)
    ui/           SectionIndex, GridLines, NucleoAnchor, Odometer, Chapter, RevealHeading, MotionToggle
    webgl/        NucleoLayer (mode, tier, lazy load) and NucleoCanvas (the one fixed canvas);
                  nucleo/ holds geometry, textures, studio environment, model and choreography
    providers/    SmoothScroll (Lenis + GSAP ticker)
  content/        es.ts (all copy), site.ts (contact data and founder TODOs), nucleo.ts (plates),
                  projects.ts, clients.ts, sections.ts (order and index numbers), system.ts
  lib/            small helpers (nucleo-state, stores, media queries, base path, WhatsApp links)
  styles/         globals.css (Tailwind v4 @theme tokens)
docs/DESIGN.md    design system and the reasoning behind it
```

All visible copy is in `src/content/es.ts`. To add English later, create `en.ts` with the same
`Messages` type and switch it in `src/content/index.ts`.

## Before launch (founders)

Search the code for `TODO(founders)` and `TODO(legal)`. In short:

- `src/content/site.ts`: WhatsApp number, email, then set `contact.confirmed = true`; response time;
  "desde" prices; form endpoint (until then the form opens the visitor's email app); process
  timings; founder photos and profile links.
- `src/content/clients.ts`: real client logos in `public/clients/` with written permission. The row
  stays hidden until the first one is added.
- `src/content/projects.ts`: sector, country, role and (authorised) logo for Pickkon, Spatium and
  Industrias Iberia; set `public: false` on any project that may not be named.
- `src/content/es.ts` → `nucleo.plates`: module names and one-line descriptions (placeholders).
- `src/content/es.ts`: confirm the tools listed in "Stack y seguridad"; have a lawyer review the
  data policy (legal name, NIT, address).
- `src/components/brand/`: replace the reconstructed logo with the official vector files.

## Accessibility and performance notes

- Static mode (reduced motion, no WebGL 2, no JS): no preloader, no pinned track; every 3D view is
  replaced by an SVG engineering drawing and all content stays in HTML.
- "Pausar movimiento" stops all ambient motion (in the hero on desktop, and always in the footer).
- three.js is code-split and loads after first paint; the canvas renders on demand, sleeps off
  screen or in a hidden tab, lowers its pixel ratio below 42 fps and drops glass transmission below
  30 fps. Phones and low-core devices get a lighter tier.
- The preloader tracks real readiness (fonts, scene chunk, environment, shader compile, first
  frame), is capped at 1.8 s and is skipped on repeat visits.
- Without JavaScript the page renders fully: static drawings, native FAQ, and a form that posts
  through the visitor's email app.
