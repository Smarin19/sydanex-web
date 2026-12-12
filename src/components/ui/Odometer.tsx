import { cn } from "@/lib/cn";

const DIGITS = "0123456789";

/**
 * T6 number ticker: each digit is a vertical strip of 0-9 (monospaced, so nothing jitters) that rolls
 * to its value, right to left, 700ms ease-out, 30ms per digit. Only for real, sourced numbers.
 * `active=false` parks every strip on 0; the server render is the final value (works without JS).
 */
export function Odometer({ value, active = true, className }: { value: string; active?: boolean; className?: string }) {
  const chars = [...value];
  return (
    <span className={cn("t-numeral inline-flex", className)} aria-label={value} role="img">
      {chars.map((ch, i) => {
        const d = DIGITS.indexOf(ch);
        if (d < 0) {
          return (
            <span key={i} aria-hidden>
              {ch}
            </span>
          );
        }
        return (
          <span key={i} aria-hidden className="odo-digit">
            <span
              className="odo-strip"
              style={{ transform: `translateY(${active ? -d : 0}em)`, ["--d" as string]: chars.length - 1 - i }}
            >
              {[...DIGITS].map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
