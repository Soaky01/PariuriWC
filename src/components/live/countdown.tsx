"use client";

import { useEffect, useState } from "react";

function format(ms: number): string {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}z ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${sec}s`;
  return `${m}m ${sec}s`;
}

/** Live ticking countdown to a kickoff time. */
export function Countdown({ to }: { to: string | null }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!to) return null;
  const diff = new Date(to).getTime() - (now ?? 0);
  const label = now === null ? "—" : diff <= 0 ? "Începe acum" : `Începe în ${format(diff)}`;

  return (
    <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber tabular">
      {label}
    </span>
  );
}
