import { cn } from "@/lib/utils/cn";
import type { GoalEvent } from "@/lib/providers/espn-summary";

export function GoalEvents({ goals }: { goals: GoalEvent[] }) {
  const tag = (g: GoalEvent) =>
    g.type === "own-goal" ? "ag" : g.type === "penalty" ? "pen" : null;
  const Line = ({ g, right }: { g: GoalEvent; right?: boolean }) => (
    <div className={cn("flex items-baseline gap-1.5", right && "flex-row-reverse")}>
      <span className="font-mono text-xs tabular-nums text-lime">{g.minute}</span>
      <span className="text-sm text-ink">{g.scorerName}</span>
      {tag(g) && (
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
          ({tag(g)})
        </span>
      )}
    </div>
  );
  return (
    <div className="mt-6 grid grid-cols-2 gap-x-4 border-t border-line pt-5">
      <div className="flex flex-col gap-1.5">
        {goals
          .filter((g) => g.team === "home")
          .map((g, i) => (
            <Line key={i} g={g} />
          ))}
      </div>
      <div className="flex flex-col items-end gap-1.5">
        {goals
          .filter((g) => g.team === "away")
          .map((g, i) => (
            <Line key={i} g={g} right />
          ))}
      </div>
    </div>
  );
}
