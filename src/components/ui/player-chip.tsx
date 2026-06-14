import { cn } from "@/lib/utils/cn";
import type { Player } from "@/lib/types";
import { initials, playerColor } from "@/lib/utils/player-style";

/** A colored monogram for quick recognition of each person. */
export function PlayerChip({
  player,
  size = "md",
  className,
}: {
  player: Player;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const color = playerColor(player);
  const dims =
    size === "lg"
      ? "h-11 w-11 text-base border-[3px]"
      : size === "sm"
        ? "h-6 w-6 text-[10px] border-2"
        : "h-8 w-8 text-xs border-2";
  return (
    <span
      style={{ borderColor: color, color }}
      className={cn(
        "inline-grid shrink-0 place-items-center bg-surface-2 font-mono font-bold uppercase clip-chip",
        dims,
        className
      )}
    >
      {initials(player.name)}
    </span>
  );
}
