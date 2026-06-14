import { format, isToday, isTomorrow, isYesterday } from "date-fns";
import { ro } from "date-fns/locale";

export function kickoffDate(iso: string | null): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

export function formatTime(iso: string | null): string {
  const d = kickoffDate(iso);
  return d ? format(d, "HH:mm") : "--:--";
}

export function formatDay(iso: string | null): string {
  const d = kickoffDate(iso);
  if (!d) return "";
  return format(d, "EEE d MMM", { locale: ro });
}

export function formatDayLong(iso: string | null): string {
  const d = kickoffDate(iso);
  if (!d) return "";
  return format(d, "EEEE, d MMMM", { locale: ro });
}

export function relativeDay(iso: string | null): string | null {
  const d = kickoffDate(iso);
  if (!d) return null;
  if (isToday(d)) return "Azi";
  if (isTomorrow(d)) return "Mâine";
  if (isYesterday(d)) return "Ieri";
  return null;
}

/** Group key (yyyy-MM-dd) for bucketing matches by day. */
export function dayKey(iso: string | null): string {
  const d = kickoffDate(iso);
  return d ? format(d, "yyyy-MM-dd") : "tbd";
}

export function percent(n: number): string {
  return `${Math.round(n * 100)}%`;
}
