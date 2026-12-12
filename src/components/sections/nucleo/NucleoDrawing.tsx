import { copy } from "@/content";
import { nucleoDiameter, plates, type Plate } from "@/content/nucleo";
import { MARK_H, MARK_W, markPaths } from "@/components/brand/mark-geometry";
import { cn } from "@/lib/cn";

/**
 * Engineering drawing of the Núcleo in oblique projection, from the same plate numbers as the 3D
 * model. It is the still for reduced motion, no WebGL and no JS (03 §5.7: "the Núcleo renders as a
 * single still in the aligned state, and the exploded labels become a static diagram").
 */

const K = 2.15; // px per mm
const E = 0.36; // ellipse ratio ≈ 21° elevation
const COS = 0.93;
const GAP = 46; // exploded gap, px

const fills: Record<Plate["material"], { side: string; top: string }> = {
  titanium: { side: "#1d2331", top: "#2a3143" },
  graphite: { side: "#141927", top: "#1d2334" },
  aluminium: { side: "#2b3245", top: "#3b4358" },
  anodised: { side: "#17295c", top: "#1f3a86" },
  glass: { side: "rgb(245 247 255 / 0.03)", top: "rgb(245 247 255 / 0.05)" },
};

type Props = {
  variant: "stacked" | "exploded";
  /** Highlighted plate (picker), -1 for none. */
  selected?: number;
  className?: string;
  title?: string;
};

export function NucleoDrawing({ variant, selected = -1, className, title }: Props) {
  const exploded = variant === "exploded";
  const rMax = Math.max(...plates.map((p) => p.radius)) * K;
  const cx = rMax + 24;
  const width = exploded ? cx + rMax + 250 : cx * 2;
  const top0 = rMax * E + 18;

  const heights = plates.map((p) => p.thickness * K * COS);
  const placed = plates.map((p, i) => {
    const rx = p.radius * K;
    const ry = rx * E;
    const h = heights[i];
    const yt = heights.slice(0, i).reduce((acc, hh) => acc + hh + (exploded ? GAP : 0), top0);
    const drawer = exploded && i === selected ? 22 : 0;
    return { p, i, rx, ry, h, yt, x: cx + drawer };
  });
  const last = placed[placed.length - 1];
  const bottom = last.yt + last.h + last.ry;
  const height = bottom + 48;
  const lit = (i: number) => (exploded ? i === selected : true);
  const label = title ?? (exploded ? copy.nucleo.drawingLabel : copy.nucleo.stackedLabel);

  return (
    <svg
      viewBox={`0 0 ${width.toFixed(0)} ${height.toFixed(0)}`}
      className={cn("h-auto w-full overflow-visible", className)}
      role="img"
      aria-label={label}
    >
      <defs>
        <pattern id="nd-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgb(245 247 255 / 0.14)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Centre line (dash-dot) */}
      <line
        x1={cx}
        x2={cx}
        y1={4}
        y2={bottom + 10}
        stroke="rgb(245 247 255 / 0.12)"
        strokeDasharray="14 4 2 4"
        vectorEffect="non-scaling-stroke"
      />

      {[...placed].reverse().map(({ p, i, rx, ry, h, yt, x }) => {
        const yb = yt + h;
        const f = fills[p.material];
        const side = `M${x - rx} ${yt}L${x - rx} ${yb}A${rx} ${ry} 0 0 0 ${x + rx} ${yb}L${x + rx} ${yt}A${rx} ${ry} 0 0 1 ${x - rx} ${yt}Z`;
        const front = `M${x - rx} ${yt}A${rx} ${ry} 0 0 0 ${x + rx} ${yt}`;
        const stroke = i === selected ? "#1e5bff" : "rgb(245 247 255 / 0.3)";
        return (
          <g key={p.id}>
            <path d={side} fill={f.side} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            {p.material === "glass" && <path d={side} fill="url(#nd-hatch)" />}
            <ellipse cx={x} cy={yt} rx={rx} ry={ry} fill={f.top} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            {p.material === "glass" && <ellipse cx={x} cy={yt} rx={rx} ry={ry} fill="url(#nd-hatch)" />}
            {/* chamfer line */}
            <ellipse cx={x} cy={yt} rx={rx - 2} ry={ry - 0.8} fill="none" stroke="rgb(245 247 255 / 0.1)" vectorEffect="non-scaling-stroke" />
            {/* cyan channel in the top groove, lit when in register */}
            <path
              d={front}
              fill="none"
              stroke={lit(i) ? "#00d1ff" : "rgb(245 247 255 / 0.14)"}
              strokeWidth={lit(i) ? 1.4 : 1}
              vectorEffect="non-scaling-stroke"
            />
            {p.feature === "raised-ring" && (
              <ellipse cx={x} cy={yt} rx={33 * K} ry={33 * K * E} fill="none" stroke="rgb(245 247 255 / 0.22)" vectorEffect="non-scaling-stroke" />
            )}
            {p.feature === "grooves" &&
              Array.from({ length: 36 }, (_, k) => {
                const a = (k / 36) * Math.PI * 2;
                const r0 = 36 * K;
                return (
                  <line
                    key={k}
                    x1={x + Math.cos(a) * r0}
                    y1={yt + Math.sin(a) * r0 * E}
                    x2={x + Math.cos(a) * (rx - 3)}
                    y2={yt + Math.sin(a) * (ry - 1)}
                    stroke="rgb(245 247 255 / 0.12)"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            {exploded && i > 0 &&
              [0, 1, 2].map((k) => {
                const a = (k / 3) * Math.PI * 2 + Math.PI / 2;
                const px = x + Math.sin(a) * 39 * K;
                const py = yt + Math.cos(a) * 39 * K * E;
                const ph = 3.2 * K * COS;
                return (
                  <g key={k}>
                    <line x1={px} x2={px} y1={py} y2={py - ph} stroke="rgb(245 247 255 / 0.45)" strokeWidth="2.2" />
                    <ellipse cx={px} cy={py - ph} rx={1.4} ry={0.6} fill="#d7dbe2" />
                  </g>
                );
              })}
            {p.feature === "mark" && (
              <g transform={`translate(${x} ${yt}) scale(${(50 * K) / MARK_H} ${((50 * K) / MARK_H) * E}) translate(${-MARK_W / 2} ${-MARK_H / 2})`}>
                {Object.values(markPaths).map((d) => (
                  <path key={d} d={d} fill="rgb(245 247 255 / 0.2)" stroke="rgb(245 247 255 / 0.35)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                ))}
              </g>
            )}
            {exploded && (
              <g>
                <rect x={x + rx + 4 - 1.5} y={yt + h / 2 - 1.5} width="3" height="3" fill="rgb(245 247 255 / 0.6)" />
                <line
                  x1={x + rx + 6}
                  y1={yt + h / 2}
                  x2={cx + rMax + 58}
                  y2={yt + h / 2}
                  stroke="rgb(245 247 255 / 0.18)"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={`M${cx + rMax + 62} ${yt + h / 2 - 4.5}v9M${cx + rMax + 57.5} ${yt + h / 2}h9`}
                  stroke="rgb(245 247 255 / 0.3)"
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={cx + rMax + 74}
                  y={yt + h / 2}
                  dominantBaseline="middle"
                  className="font-mono"
                  fontSize="11"
                  letterSpacing="0.06em"
                  fill={i === selected ? "#8de3ff" : "rgb(245 247 255 / 0.62)"}
                >
                  {p.code}
                  <tspan fill="rgb(245 247 255 / 0.9)" dx="10">
                    {copy.nucleo.plates[p.id].name.toUpperCase()}
                  </tspan>
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Overall diameter */}
      <g stroke="rgb(245 247 255 / 0.22)" vectorEffect="non-scaling-stroke">
        <line x1={cx - rMax} x2={cx + rMax} y1={bottom + 22} y2={bottom + 22} />
        <line x1={cx - rMax} x2={cx - rMax} y1={bottom + 16} y2={bottom + 28} />
        <line x1={cx + rMax} x2={cx + rMax} y1={bottom + 16} y2={bottom + 28} />
      </g>
      <text
        x={cx}
        y={bottom + 40}
        textAnchor="middle"
        className="font-mono"
        fontSize="10"
        letterSpacing="0.06em"
        fill="rgb(245 247 255 / 0.5)"
      >
        {`Ø${nucleoDiameter} MM`}
      </text>
    </svg>
  );
}
