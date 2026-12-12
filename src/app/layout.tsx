import type { Metadata, Viewport } from "next";
import { Hubot_Sans, Martian_Mono, Mona_Sans } from "next/font/google";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { copy, site } from "@/content";
import { withBase } from "@/lib/base-path";
import "@/styles/globals.css";

const hubot = Hubot_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-hubot",
  display: "swap",
});

const mona = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona",
  display: "swap",
});

const martian = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian",
  display: "swap",
  preload: false,
});

/**
 * Runs before first paint, kept tiny and dependency-free:
 * - marks JS as available;
 * - picks the Núcleo mode so the layout never jumps: "static" (engineering drawings, no pinned
 *   track) under reduced motion or without WebGL 2, "pending" otherwise until the scene is ready;
 * - skips the preloader on repeat visits (same tab session) and in static mode.
 */
const bootScript = `(function(){var d=document.documentElement;d.setAttribute("data-js","");var s=false;try{s=matchMedia("(prefers-reduced-motion: reduce)").matches||!document.createElement("canvas").getContext("webgl2")}catch(e){s=true}d.setAttribute("data-nucleo",s?"static":"pending");try{if(s||sessionStorage.getItem("sx-intro")){d.setAttribute("data-preloader","skip")}}catch(e){d.setAttribute("data-preloader","skip")}})();`;

export const metadata: Metadata = {
  // site.url already includes the GitHub Pages base path in CI (NEXT_PUBLIC_SITE_URL).
  metadataBase: new URL(`${site.url}/`),
  title: {
    default: copy.meta.title,
    template: `%s | ${site.name}`,
  },
  description: copy.meta.description,
  applicationName: site.name,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: site.name,
    title: copy.meta.title,
    description: copy.meta.description,
    url: "./",
    images: [{ url: "og.png", width: 1200, height: 630, alt: copy.meta.ogAlt, type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: copy.meta.title,
    description: copy.meta.description,
    images: [{ url: "og.png", alt: copy.meta.ogAlt }],
  },
  // Icon URLs are not resolved against metadataBase, so they carry the base path explicitly.
  icons: {
    icon: [{ url: withBase("/icon.svg"), type: "image/svg+xml" }],
    apple: [{ url: withBase("/apple-touch-icon.png"), sizes: "180x180", type: "image/png" }],
  },
  // Preview deploys set NEXT_PUBLIC_NOINDEX=true so they stay out of search results.
  robots:
    process.env.NEXT_PUBLIC_NOINDEX === "true"
      ? { index: false, follow: false }
      : { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0f1f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es-CO"
      suppressHydrationWarning
      className={`${hubot.variable} ${mona.variable} ${martian.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="bg-bg font-sans text-text antialiased">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
