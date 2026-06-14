"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface LiveInfo {
  live: number;
  match: { id: number; home: string; away: string; minute: string | null } | null;
}

/** Pulsing LIVE pill shown in the header whenever a match is in progress. */
export function HeaderLive() {
  const [info, setInfo] = useState<LiveInfo | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/live")
        .then((r) => r.json())
        .then((d) => alive && setInfo(d))
        .catch(() => {});
    load();
    const id = setInterval(load, 60000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (!info || info.live === 0) return null;

  return (
    <Link
      href={info.match ? `/meci/${info.match.id}` : "/meciuri"}
      className="inline-flex items-center gap-1.5 border border-red bg-red/12 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-red clip-chip"
      title={info.match ? `${info.match.home} – ${info.match.away}` : "Meci live"}
    >
      <span className="h-1.5 w-1.5 animate-live bg-red" />
      Live{info.match?.minute ? ` ${info.match.minute}` : ""}
    </Link>
  );
}
