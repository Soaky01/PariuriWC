import { cn } from "@/lib/utils/cn";
import { teamCode } from "@/lib/utils/teams";

const SIZES = {
  xs: "h-3.5 w-5",
  sm: "h-4 w-6",
  md: "h-5 w-[1.875rem]",
  lg: "h-7 w-10",
  xl: "h-10 w-[3.75rem]",
} as const;

/**
 * Real flag image (flagcdn) instead of an emoji — Windows and some Linux
 * browsers don't render regional-indicator flag emoji and show the bare country
 * code ("ES", "SA") instead, which looks broken. Images render everywhere.
 */
export function Flag({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const code = teamCode(name).toLowerCase();
  // Unknown teams fall back to a 3-letter code that isn't a valid flag slug —
  // flagcdn returns nothing and the empty box just shows our border.
  return (
    // Plain <img>: tiny CDN flag SVGs gain nothing from next/image and avoid
    // needing remotePatterns config.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/${code}.svg`}
      alt=""
      aria-hidden
      loading="lazy"
      className={cn(
        "inline-block shrink-0 rounded-[2px] object-cover ring-1 ring-black/25",
        SIZES[size],
        className
      )}
    />
  );
}
