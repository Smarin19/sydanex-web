import { cn } from "@/lib/cn";
import { LogoMark } from "./LogoMark";
import { Wordmark } from "./Wordmark";

type Props = {
  className?: string;
  /** "full" adds the TECH GROUP line; use it where the logo is large enough for it to stay legible. */
  variant?: "compact" | "full";
};

/** Mark + wordmark lockup. Decorative inside links: give the link its own accessible name. */
export function Logo({ className, variant = "compact" }: Props) {
  if (variant === "compact") {
    return (
      <span className={cn("inline-flex items-center gap-2.5 text-fg", className)}>
        <LogoMark className="h-8 w-auto" />
        <Wordmark className="h-3.5 w-auto" />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-5 text-fg", className)}>
      <LogoMark className="h-16 w-auto" />
      <span aria-hidden className="h-14 w-px bg-line-2" />
      <span className="inline-flex flex-col gap-2.5">
        <Wordmark className="h-6 w-auto" />
        <span className="font-display text-[0.8125rem] font-medium uppercase leading-none tracking-[0.62em] text-text [font-stretch:110%]">
          Tech Group
        </span>
      </span>
    </span>
  );
}
