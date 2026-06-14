"use client";

import { useState, useTransition } from "react";
import { runSync } from "@/lib/actions/admin";

export function SyncButton() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await runSync();
            setMsg(r.message);
          })
        }
        className="bg-lime px-5 py-2.5 font-display text-lg font-bold uppercase tracking-wide text-on-lime clip-notch shadow-hard disabled:opacity-60"
      >
        {pending ? "Se sincronizează…" : "Sincronizează acum"}
      </button>
      {msg && <span className="font-mono text-sm text-ink-dim">{msg}</span>}
    </div>
  );
}
