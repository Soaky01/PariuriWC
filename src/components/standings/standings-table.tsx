import type { StandingRow } from "@/lib/types";
import { StandingRowItem } from "./standing-row";

export function StandingsTable({
  rows,
  compact = false,
  showMovement = false,
}: {
  rows: StandingRow[];
  compact?: boolean;
  showMovement?: boolean;
}) {
  const maxPoints = Math.max(1, ...rows.map((r) => r.points));
  return (
    <div className="divide-y divide-line border border-line-strong bg-surface clip-notch">
      {rows.map((row) => (
        <StandingRowItem
          key={row.player.slug}
          row={row}
          maxPoints={maxPoints}
          compact={compact}
          showMovement={showMovement}
        />
      ))}
    </div>
  );
}
