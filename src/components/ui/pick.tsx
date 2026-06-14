import { cn } from "@/lib/utils/cn";
import type { Pick } from "@/lib/types";

type PickState = "correct" | "wrong" | "pending" | "neutral";

/** Small 1 / X / 2 chip with correctness state. */
export function PickPill({
  pick,
  state = "neutral",
  size = "md",
  className,
}: {
  pick: Pick | null;
  state?: PickState;
  size?: "sm" | "md";
  className?: string;
}) {
  const styles: Record<PickState, string> = {
    correct: "bg-lime text-on-lime border-lime",
    wrong: "bg-transparent text-ink-faint border-line line-through decoration-red/70",
    pending: "bg-transparent text-ink-dim border-line-strong",
    neutral: "bg-surface-2 text-ink border-line-strong",
  };
  return (
    <span
      className={cn(
        "inline-grid place-items-center border font-mono font-bold tabular clip-chip",
        size === "sm" ? "h-6 w-6 text-xs" : "h-8 w-8 text-sm",
        styles[state],
        className
      )}
    >
      {pick ?? "·"}
    </span>
  );
}

/** Outcome tag with full label (Gazde / Egal / Oaspeți). */
export function OutcomeTag({ outcome }: { outcome: Pick }) {
  const label = outcome === "1" ? "Gazde" : outcome === "X" ? "Egal" : "Oaspeți";
  return (
    <span className="inline-flex items-center gap-1.5 border border-lime bg-lime/12 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-lime">
      {outcome} · {label}
    </span>
  );
}
