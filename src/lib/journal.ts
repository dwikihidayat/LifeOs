import { getWeekDateKeys as getJakartaWeekDateKeys } from "@/lib/date";
import {
  weekDays,
  type JournalEntry,
} from "@/lib/dashboard-data";

export function startOfWeek(date: Date): Date {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - offset);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

export function getWeekDateKeys(today: Date | null): string[] {
  if (!today) return weekDays.map(() => "");
  return getJakartaWeekDateKeys(today);
}

/**
 * Stable, always-unique keys for the weekly mood strip.
 * Before hydration `today` is null, so we fall back to the weekday label
 * instead of returning an empty string for every cell.
 */
export function getWeekMoodKeys(today: Date | null): string[] {
  const dateKeys = getWeekDateKeys(today);
  return weekDays.map(
    (day, index) => dateKeys[index] || `weekday-${day.toLowerCase()}`,
  );
}

export function getWeekMoods(
  today: Date | null,
  entries: JournalEntry[],
): (string | null)[] {
  const dateKeys = getWeekDateKeys(today);
  return dateKeys.map((dateKey) =>
    dateKey
      ? entries.find((entry) => entry.dateKey === dateKey)?.mood ?? null
      : null,
  );
}
