import { ImageResponse } from "next/og";
import { markSvg } from "@/components/brand/mark-geometry";

/** 180x180 home-screen icon, exported as out/apple-touch-icon.png (keeps its extension on static hosts). */
export const dynamic = "force-static";

export function GET() {
  // iOS rounds the corners itself, so the tile is a full-bleed square here.
  const svg = markSvg();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0A0F1F",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={92} height={128} alt="" />
      </div>
    ),
    { width: 180, height: 180 },
  );
}
