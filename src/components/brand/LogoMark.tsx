import { useId } from "react";
import { MARK_VIEWBOX, MARK_H, MARK_W, markPaths } from "./mark-geometry";

type Props = {
  className?: string;
  /** Accessible name. Omit when the mark sits next to visible text (it becomes decorative). */
  title?: string;
};

/** The SYDANEX "S": two folded ribbons, blue #1E5BFF to violet #7A27FF. */
export function LogoMark({ className, title }: Props) {
  const id = useId().replace(/:/g, "");
  const grad = `mk-g-${id}`;
  const shadeA = `mk-a-${id}`;
  const shadeB = `mk-b-${id}`;
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1={MARK_W} y1="0" x2="0" y2={MARK_H}>
          <stop offset="0" stopColor="#1E5BFF" />
          <stop offset="1" stopColor="#7A27FF" />
        </linearGradient>
        {/* The folded tails read as the back of the ribbon: darker where they tuck under. */}
        <linearGradient id={shadeA} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="68" y2="0">
          <stop offset="0" stopColor="#0A0F1F" stopOpacity="0.18" />
          <stop offset="1" stopColor="#0A0F1F" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={shadeB} gradientUnits="userSpaceOnUse" x1={MARK_W} y1="0" x2="32" y2="0">
          <stop offset="0" stopColor="#0A0F1F" stopOpacity="0.18" />
          <stop offset="1" stopColor="#0A0F1F" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <path d={markPaths.spineA} fill={`url(#${grad})`} />
      <path d={markPaths.spineA} fill={`url(#${shadeA})`} />
      <path d={markPaths.spineB} fill={`url(#${grad})`} />
      <path d={markPaths.spineB} fill={`url(#${shadeB})`} />
      <path d={markPaths.topBand} fill={`url(#${grad})`} />
      <path d={markPaths.bottomBand} fill={`url(#${grad})`} />
    </svg>
  );
}
