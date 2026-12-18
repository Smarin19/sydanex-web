import { withBase } from "@/lib/base-path";
import { MARK_PX, MARK_SOURCES } from "./mark-assets";

type Props = {
  className?: string;
  /** Accessible name. Omit when the mark sits next to visible text (it becomes decorative). */
  title?: string;
  /** Rendered width hint for the browser's source pick (CSS length). */
  sizes?: string;
  loading?: "eager" | "lazy";
};

const srcSet = MARK_SOURCES.map(({ name, w }) => `${withBase(`/brand/${name}.webp`)} ${w}w`).join(", ");

/**
 * The SYDANEX "S": the official isotype raster (references/brand/isotipo-s-official.png), trimmed and
 * resized only (scripts/generate-icons.mjs). Lossless WebP sources, PNG fallback. Size it with a
 * height class (`h-8 w-auto`); width and height attributes reserve the aspect ratio (no layout shift).
 */
export function LogoMark({ className, title, sizes = "64px", loading = "eager" }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized sources
    <img
      data-mark=""
      src={withBase("/brand/isotipo-s.png")}
      srcSet={srcSet}
      sizes={sizes}
      width={MARK_PX.width}
      height={MARK_PX.height}
      alt={title ?? ""}
      aria-hidden={title ? undefined : true}
      decoding="async"
      loading={loading}
      draggable={false}
      className={className}
    />
  );
}
