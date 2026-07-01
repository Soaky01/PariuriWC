import type { StandingRow } from "@/lib/types";
import { StandingRowItem } from "./standing-row";

export function StandingsTable({
  rows,
  compact = false,
  showMovement = false,
  movementTone = "default",
}: {
  rows: StandingRow[];
  compact?: boolean;
  showMovement?: boolean;
  movementTone?: "default" | "live";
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
          movementTone={movementTone}
        />
      ))}
    </div>
  );
}
