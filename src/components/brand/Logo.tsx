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
  // Proportions of the founders' lockup: no divider, wordmark cap height about 0.22 of the mark.
  return (
    <span data-logo-full className={cn("inline-flex items-center gap-[1.15rem] text-fg", className)}>
      <LogoMark className="h-20 w-auto" />
      <span className="inline-flex flex-col gap-3">
        <Wordmark className="h-[1.1rem] w-auto" />
        <span className="font-display text-[0.75rem] font-normal uppercase leading-none tracking-[0.58em] text-n-11 [font-stretch:110%]">
          Tech Group
        </span>
      </span>
    </span>
  );
}
