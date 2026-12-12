import { ImageResponse } from "next/og";
import { markSvg } from "@/components/brand/mark-geometry";
import { wordmarkSvg } from "@/components/brand/Wordmark";
import { copy } from "@/content";

/**
 * Open Graph / social card, rendered once at build time to out/og.png.
 * A route handler (not the opengraph-image convention) so the exported file keeps its .png
 * extension: static hosts like GitHub Pages pick the Content-Type from the extension.
 */
export const dynamic = "force-static";

const OG_SIZE = { width: 1200, height: 630 };

const dataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

export function GET() {
  const [first, second] = copy.hero.titleLines;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0A0F1F",
          color: "#F5F7FF",
          padding: "72px 80px",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUri(markSvg())} width={46} height={64} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUri(wordmarkSvg())} width={237} height={26} alt="" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 740, fontSize: 60, lineHeight: 1.1, letterSpacing: -1 }}>
            <span>{first}</span>
            <span style={{ color: "#B2B7C3" }}>{second}</span>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#CCD1DD" }}>
            {copy.footer.tagline} {copy.footer.location}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={dataUri(markSvg())}
          width={300}
          height={417}
          alt=""
          style={{ position: "absolute", right: 70, top: 106 }}
        />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: "#1E5BFF", display: "flex" }} />
      </div>
    ),
    OG_SIZE,
  );
}
