import type { Metadata, Viewport } from "next";
import { Hubot_Sans, Martian_Mono, Mona_Sans } from "next/font/google";
import { BookingRoot } from "@/components/booking/BookingRoot";
import { Backdrop } from "@/components/backdrop/Backdrop";
import { HtmlFlags } from "@/components/providers/HtmlFlags";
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
 * Runs before first paint: marks JS as available and skips the preloader on repeat visits
 * (same tab session) or when the visitor prefers reduced motion. Kept tiny and dependency-free.
 */
const bootScript = `(function(){var d=document.documentElement;d.setAttribute("data-js","");try{if(sessionStorage.getItem("sx-intro")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.setAttribute("data-preloader","skip")}}catch(e){d.setAttribute("data-preloader","skip")}})();`;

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
    icon: [
      { url: withBase("/icon-32.png"), sizes: "32x32", type: "image/png" },
      { url: withBase("/icon-192.png"), sizes: "192x192", type: "image/png" },
    ],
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
      <body className="font-sans text-text antialiased">
        <HtmlFlags />
        <Backdrop />
        <SmoothScroll />
        {children}
        <BookingRoot />
      </body>
    </html>
  );
}
