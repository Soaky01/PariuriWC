"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import type {
  GoalEvent,
  CardEvent,
  SubEvent,
  MatchInfo,
  StatRow,
  TeamLineup,
  FormGame,
  Side,
} from "@/lib/providers/espn-summary";

interface Props {
  home: string;
  away: string;
  goals: GoalEvent[];
  cards: CardEvent[];
  subs: SubEvent[];
  info: MatchInfo;
  stats: StatRow[];
  lineups: { home?: TeamLineup; away?: TeamLineup };
  form: { home: FormGame[]; away: FormGame[] };
}

export function MatchDetails({ home, away, goals, cards, subs, info, stats, lineups, form }: Props) {
  const [open, setOpen] = useState(false);

  const hasInfo = Boolean(info.venue || info.referee || info.attendance);
  const hasEvents = cards.length > 0 || subs.length > 0;
  const hasTimeline = goals.length + cards.length + subs.length > 0;
  const hasLineups = Boolean(lineups.home || lineups.away);
  const hasForm = form.home.length > 0 || form.away.length > 0;
  if (!hasInfo && stats.length === 0 && !hasEvents && !hasLineups && !hasTimeline && !hasForm)
    return null;

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-center gap-2 border border-line-strong bg-surface px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-ink-dim transition-colors clip-chip hover:text-lime"
      >
        {open ? "Mai puține detalii" : "Mai multe detalii"}
        <span className={cn("transition-transform", open && "rotate-180")} aria-hidden>
          ▾
        </span>
      </button>

      {open && (
        <div className="mt-6 space-y-9 text-left">
          {hasTimeline && <Timeline home={home} away={away} goals={goals} cards={cards} subs={subs} />}
          {hasInfo && <InfoStrip info={info} />}
          {hasForm && <Form home={home} away={away} form={form} />}
          {stats.length > 0 && <Stats home={home} away={away} stats={stats} />}
          {hasEvents && <Events home={home} away={away} cards={cards} subs={subs} />}
          {hasLineups && <Lineups home={home} away={away} lineups={lineups} />}
        </div>
      )}
    </div>
  );
}

type Marker = { side: Side; pos: number; minute: string; icon: string; label: string };

function Timeline({
  home,
  away,
  goals,
  cards,
  subs,
}: {
  home: string;
  away: string;
  goals: GoalEvent[];
  cards: CardEvent[];
  subs: SubEvent[];
}) {
  const all: Marker[] = [
    ...goals.map((g) => ({ side: g.team, minute: g.minute, icon: "⚽", label: `${g.minute} ${g.scorerName}` })),
    ...cards.map((c) => ({ side: c.team, minute: c.minute, icon: c.color === "red" ? "🟥" : "🟨", label: `${c.minute} ${c.player}` })),
    ...subs.map((s) => ({ side: s.team, minute: s.minute, icon: "🔁", label: `${s.minute} ${s.on}` })),
  ].map((m) => ({ ...m, pos: 0 }));

  const max = Math.max(90, ...all.map((m) => minuteVal(m.minute) / 100));
  // inset into [4, 96]% so edge labels never clip past the panel
  const place = (min: number) => 4 + Math.min(1, min / max) * 92;
  const markers = all
    .map((m) => ({ ...m, pos: place(minuteVal(m.minute) / 100) }))
    .sort((a, b) => a.pos - b.pos);

  const home90 = place(45);

  return (
    <div>
      <Heading>Cronologie</Heading>
      <div className="relative h-20">
        {/* center pitch line + halftime tick */}
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-line-strong" />
        <div
          className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-ink-faint"
          style={{ left: `${home90}%` }}
          title="Pauză"
        />
        {markers.map((m, i) => (
          <div
            key={i}
            className="absolute flex w-0 flex-col items-center"
            style={{ left: `${m.pos}%`, top: m.side === "home" ? "4%" : "52%" }}
            title={m.label}
          >
            {m.side === "home" ? (
              <>
                <span className="text-sm leading-none" aria-hidden>{m.icon}</span>
                <span className="mt-0.5 font-mono text-[9px] tabular-nums text-ink-faint">{m.minute}</span>
                <span className="h-2 w-px bg-line-strong" />
              </>
            ) : (
              <>
                <span className="h-2 w-px bg-line-strong" />
                <span className="mb-0.5 font-mono text-[9px] tabular-nums text-ink-faint">{m.minute}</span>
                <span className="text-sm leading-none" aria-hidden>{m.icon}</span>
              </>
            )}
          </div>
        ))}
      </div>
      <p className="flex justify-between font-mono text-[10px] uppercase tracking-wider">
        <span className="text-lime">{home}</span>
        <span className="text-amber">{away}</span>
      </p>
    </div>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint">
      {children}
    </p>
  );
}

function InfoStrip({ info }: { info: MatchInfo }) {
  const items = [
    info.venue && { icon: "📍", text: info.venue },
    info.city && { icon: "🏙️", text: info.city },
    info.attendance && { icon: "👥", text: info.attendance.toLocaleString("ro-RO") },
    info.referee && { icon: "🟨", text: info.referee },
  ].filter(Boolean) as { icon: string; text: string }[];

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
      {items.map((it, i) => (
        <span key={i} className="font-mono text-xs uppercase tracking-wider text-ink-dim">
          <span aria-hidden>{it.icon}</span> {it.text}
        </span>
      ))}
    </div>
  );
}

function num(s: string): number {
  const n = parseFloat(s.replace("%", "").replace(",", "."));
  return Number.isNaN(n) ? 0 : n;
}

function Stats({ home, away, stats }: { home: string; away: string; stats: StatRow[] }) {
  return (
    <div>
      <Heading>Statistici</Heading>
      <div className="space-y-3">
        {stats.map((s) => {
          const total = num(s.home) + num(s.away);
          const homePct = total > 0 ? (num(s.home) / total) * 100 : 50;
          return (
            <div key={s.label}>
              <div className="mb-1 flex items-baseline justify-between text-sm">
                <span className="font-mono tabular-nums font-bold text-lime">{s.home}</span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-dim">
                  {s.label}
                </span>
                <span className="font-mono tabular-nums font-bold text-amber">{s.away}</span>
              </div>
              <div className="flex h-1.5 w-full overflow-hidden bg-bg">
                <div className="bg-lime" style={{ width: `${homePct}%` }} />
                <div className="bg-amber" style={{ width: `${100 - homePct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-wider text-ink-faint">
        <span className="text-lime">{home}</span>
        <span className="text-amber">{away}</span>
      </p>
    </div>
  );
}

function minuteVal(m: string): number {
  const base = parseInt(m, 10) || 0;
  const extra = m.includes("+") ? parseInt(m.split("+")[1], 10) || 0 : 0;
  return base * 100 + extra;
}

type TimelineItem =
  | { kind: "card"; minute: string; player: string; color: "yellow" | "red" }
  | { kind: "sub"; minute: string; on: string; off: string };

function Events({
  home,
  away,
  cards,
  subs,
}: {
  home: string;
  away: string;
  cards: CardEvent[];
  subs: SubEvent[];
}) {
  const forSide = (side: Side): TimelineItem[] => {
    const items: TimelineItem[] = [
      ...cards
        .filter((c) => c.team === side)
        .map((c) => ({ kind: "card" as const, minute: c.minute, player: c.player, color: c.color })),
      ...subs
        .filter((s) => s.team === side)
        .map((s) => ({ kind: "sub" as const, minute: s.minute, on: s.on, off: s.off })),
    ];
    return items.sort((a, b) => minuteVal(a.minute) - minuteVal(b.minute));
  };

  return (
    <div>
      <Heading>Cartonașe &amp; schimbări</Heading>
      <div className="grid grid-cols-2 gap-x-4">
        <Column items={forSide("home")} side="home" label={home} />
        <Column items={forSide("away")} side="away" label={away} />
      </div>
    </div>
  );
}

function Column({ items, side, label }: { items: TimelineItem[]; side: Side; label: string }) {
  const right = side === "away";
  return (
    <div className="min-w-0">
      <p
        className={cn(
          "mb-2 font-mono text-[10px] uppercase tracking-wider",
          side === "home" ? "text-lime" : "text-amber",
          right && "text-right"
        )}
      >
        {label}
      </p>
      <div className="flex flex-col gap-1.5">
        {items.map((it, i) => (
          <div
            key={i}
            className={cn("flex items-baseline gap-1.5", right && "flex-row-reverse text-right")}
          >
            <span className="shrink-0 font-mono text-xs tabular-nums text-ink-dim">
              {it.minute}
            </span>
            {it.kind === "card" ? (
              <span className="min-w-0 text-sm text-ink">
                <span aria-hidden>{it.color === "red" ? "🟥" : "🟨"}</span> {it.player}
              </span>
            ) : (
              <span className="min-w-0 text-sm">
                <span className="text-lime">↑ {it.on}</span>
                <span className="text-ink-faint"> · </span>
                <span className="text-ink-dim">↓ {it.off}</span>
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function FormRow({ label, games, side }: { label: string; games: FormGame[]; side: Side }) {
  return (
    <div className={cn("min-w-0", side === "away" && "text-right")}>
      <p
        className={cn(
          "mb-2 font-mono text-[10px] uppercase tracking-wider",
          side === "home" ? "text-lime" : "text-amber"
        )}
      >
        {label}
      </p>
      <div className={cn("flex flex-wrap gap-1.5", side === "away" && "justify-end")}>
        {games.map((g, i) => (
          <span
            key={i}
            title={`${g.result} ${g.score} · ${g.opponent}`}
            className={cn(
              "grid h-6 w-6 shrink-0 place-items-center border font-mono text-[11px] font-bold clip-chip",
              g.result === "W"
                ? "border-lime/60 bg-lime/15 text-lime"
                : g.result === "L"
                  ? "border-red/60 bg-red/10 text-red"
                  : "border-line-strong text-ink-dim"
            )}
          >
            {g.result}
          </span>
        ))}
      </div>
    </div>
  );
}

function Form({
  home,
  away,
  form,
}: {
  home: string;
  away: string;
  form: { home: FormGame[]; away: FormGame[] };
}) {
  return (
    <div>
      <Heading>Formă recentă</Heading>
      <div className="grid grid-cols-2 gap-x-4">
        <FormRow label={home} games={form.home} side="home" />
        <FormRow label={away} games={form.away} side="away" />
      </div>
    </div>
  );
}

function Lineups({
  home,
  away,
  lineups,
}: {
  home: string;
  away: string;
  lineups: { home?: TeamLineup; away?: TeamLineup };
}) {
  return (
    <div>
      <Heading>Echipe de start</Heading>
      <div className="grid grid-cols-2 gap-x-4">
        <LineupColumn team={lineups.home} side="home" label={home} />
        <LineupColumn team={lineups.away} side="away" label={away} />
      </div>
    </div>
  );
}

function LineupColumn({ team, side, label }: { team?: TeamLineup; side: Side; label: string }) {
  if (!team) return <div />;
  const right = side === "away";
  return (
    <div className={cn("min-w-0", right && "text-right")}>
      <p
        className={cn(
          "font-mono text-[10px] uppercase tracking-wider",
          side === "home" ? "text-lime" : "text-amber"
        )}
      >
        {label}
        {team.formation && <span className="ml-1.5 text-ink-faint">{team.formation}</span>}
      </p>
      <ul className="mt-2 flex flex-col gap-1">
        {team.starters.map((p, i) => (
          <li key={i} className="flex items-baseline gap-1.5 text-sm">
            {p.number && (
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-faint">
                {p.number}
              </span>
            )}
            <span className="min-w-0 text-ink">{p.name}</span>
          </li>
        ))}
      </ul>
      {team.bench.length > 0 && (
        <>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            Rezerve
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-dim">
            {team.bench.map((p) => p.name).join(" · ")}
          </p>
        </>
      )}
    </div>
  );
}
