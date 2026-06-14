import { cn } from "@/lib/utils/cn";
import type { MatchStatus } from "@/lib/types";

/** A single split-flap scoreboard cell. */
function Flap({ char, delay = 0 }: { char: string; delay?: number }) {
  return (
    <span
      className="relative grid h-12 w-10 place-items-center overflow-hidden border border-line-strong bg-bg font-mono text-3xl font-bold tabular text-ink shadow-hard animate-flap sm:h-14 sm:w-12 sm:text-4xl"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/50" />
      {char}
    </span>
  );
}

export function Scoreline({
  home,
  away,
  status,
  className,
}: {
  home: number | null;
  away: number | null;
  status: MatchStatus;
  className?: string;
}) {
  const played = status === "finished" || status === "live";
  const h = played && home !== null ? String(home) : "–";
  const a = played && away !== null ? String(away) : "–";
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <Flap char={h} />
      <span className="px-0.5 font-mono text-xl text-ink-faint">:</span>
      <Flap char={a} delay={90} />
    </div>
  );
}

export function StatusPill({
  status,
  time,
  minute,
  className,
}: {
  status: MatchStatus;
  time?: string;
  minute?: string | null;
  className?: string;
}) {
  if (status === "live") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 border border-red bg-red/12 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-red",
          className
        )}
      >
        <span className="h-1.5 w-1.5 animate-live bg-red" />
        {minute ? `Live · ${minute}` : "Live"}
      </span>
    );
  }
  if (status === "finished") {
    return (
      <span
        className={cn(
          "inline-flex items-center border border-line-strong px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-dim",
          className
        )}
      >
        Final
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center border border-line-strong px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-dim",
        className
      )}
    >
      {time ?? "Urmează"}
    </span>
  );
}
