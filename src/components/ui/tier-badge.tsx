import { cn } from "@/lib/utils/cn";
import type { Tier } from "@/lib/types";
import { TIER_META } from "@/lib/dal/standings";

export function TierBadge({
  tier,
  showLabel = false,
  className,
}: {
  tier: Tier;
  showLabel?: boolean;
  className?: string;
}) {
  const meta = TIER_META[tier];
  return (
    <span
      className={cn("inline-flex items-center gap-1.5", className)}
      title={meta.label}
    >
      <span className="text-lg leading-none" aria-hidden>
        {meta.emoji}
      </span>
      {showLabel && (
        <span
          className="font-mono text-[10px] font-bold uppercase tracking-wider"
          style={{ color: meta.color }}
        >
          {meta.label}
        </span>
      )}
    </span>
  );
}
