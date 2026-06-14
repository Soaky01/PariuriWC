import { cn } from "@/lib/utils/cn";
import type { Pick } from "@/lib/types";

/** Stacked 1/X/2 bar showing how the family split on a match. */
export function ConsensusBar({
  counts,
  total,
  outcome,
  className,
}: {
  counts: Record<Pick, number>;
  total: number;
  outcome?: Pick | null;
  className?: string;
}) {
  const segs: { key: Pick; label: string; color: string }[] = [
    { key: "1", label: "1", color: "var(--lime)" },
    { key: "X", label: "X", color: "var(--ink-dim)" },
    { key: "2", label: "2", color: "var(--amber)" },
  ];
  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex h-2.5 w-full overflow-hidden border border-line-strong bg-bg">
        {segs.map((s) => {
          const pct = total ? (counts[s.key] / total) * 100 : 0;
          if (pct === 0) return null;
          return (
            <div
              key={s.key}
              style={{ width: `${pct}%`, background: s.color }}
              className={cn(
                outcome && outcome !== s.key && "opacity-35"
              )}
            />
          );
        })}
      </div>
      <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-ink-faint">
        {segs.map((s) => (
          <span key={s.key} className={cn(outcome === s.key && "text-lime")}>
            {s.label}·{counts[s.key]}
          </span>
        ))}
      </div>
    </div>
  );
}
