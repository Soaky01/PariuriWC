"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { supabaseEnabled } from "@/lib/supabase/env";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const sb = createClient();
    const { error } = await sb.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
      <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
        Doar pentru unchiul
      </p>
      <h1 className="mt-2 font-display text-5xl font-black uppercase leading-[0.9] tracking-tight">
        Admin
      </h1>

      {!supabaseEnabled ? (
        <p className="mt-6 border border-line-strong bg-surface p-4 font-sans text-sm text-ink-dim">
          Supabase nu este configurat încă. Adaugă cheile în <code>.env.local</code>{" "}
          ca să poți administra scorurile.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <Field label="Email">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-line-strong bg-bg px-3 py-2 font-sans text-ink outline-none focus:border-lime"
            />
          </Field>
          <Field label="Parolă">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-line-strong bg-bg px-3 py-2 font-sans text-ink outline-none focus:border-lime"
            />
          </Field>
          {error && <p className="font-mono text-sm text-red">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-lime px-5 py-2.5 font-display text-lg font-bold uppercase tracking-wide text-on-lime clip-notch shadow-hard disabled:opacity-60"
          >
            {loading ? "Se conectează…" : "Intră"}
          </button>
        </form>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-ink-dim">
        {label}
      </span>
      {children}
    </label>
  );
}
