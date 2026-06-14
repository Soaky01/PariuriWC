// Everything is shown in Romanian local time, regardless of where the server
// runs (Vercel runs in UTC). Kickoffs are stored with an explicit offset, so we
// just re-present the instant in Europe/Bucharest.
const TZ = "Europe/Bucharest";

export function kickoffDate(iso: string | null): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

export function formatTime(iso: string | null): string {
  const d = kickoffDate(iso);
  if (!d) return "--:--";
  return new Intl.DateTimeFormat("ro-RO", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export function formatDay(iso: string | null): string {
  const d = kickoffDate(iso);
  if (!d) return "";
  return new Intl.DateTimeFormat("ro-RO", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
}

export function formatDayLong(iso: string | null): string {
  const d = kickoffDate(iso);
  if (!d) return "";
  return new Intl.DateTimeFormat("ro-RO", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
}

/** Romania-local calendar day key (yyyy-MM-dd) for bucketing & comparisons. */
function bucharestKey(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function dayKey(iso: string | null): string {
  const d = kickoffDate(iso);
  return d ? bucharestKey(d) : "tbd";
}

export function relativeDay(iso: string | null): string | null {
  const d = kickoffDate(iso);
  if (!d) return null;
  const now = new Date();
  const key = bucharestKey(d);
  if (key === bucharestKey(now)) return "Azi";
  if (key === bucharestKey(new Date(now.getTime() + 86_400_000))) return "Mâine";
  if (key === bucharestKey(new Date(now.getTime() - 86_400_000))) return "Ieri";
  return null;
}

export function percent(n: number): string {
  return `${Math.round(n * 100)}%`;
}
