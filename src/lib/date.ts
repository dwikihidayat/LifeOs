export const JAKARTA_TIME_ZONE = "Asia/Jakarta";

export type WeekStart = "monday" | "sunday";

function partsInJakarta(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    hour: value("hour"),
    minute: value("minute"),
    second: value("second"),
  };
}

export function getTodayJakarta(now = new Date()) {
  const parts = partsInJakarta(now);
  return new Date(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
}

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(value: string | null | undefined) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day), 12);
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return null;
  }
  return date;
}

export function startOfWeek(
  date: Date,
  weekStart: WeekStart = "monday",
) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const current = result.getDay();
  const offset =
    weekStart === "monday"
      ? (current + 6) % 7
      : current;
  result.setDate(result.getDate() - offset);
  return result;
}

export function endOfWeek(date: Date, weekStart: WeekStart = "monday") {
  const result = startOfWeek(date, weekStart);
  result.setDate(result.getDate() + 6);
  return result;
}

export function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

export function getWeekDateKeys(
  date = getTodayJakarta(),
  weekStart: WeekStart = "monday",
) {
  const start = startOfWeek(date, weekStart);
  return Array.from({ length: 7 }, (_, index) =>
    toDateKey(addDays(start, index)),
  );
}

export function toJakartaDateKey(value: Date | string) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return parseDateKey(value) ? value : null;
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = partsInJakarta(date);
  const key = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
  return parseDateKey(key) ? key : null;
}

export function daysUntil(dateKey: string, todayKey = toDateKey(getTodayJakarta())) {
  const date = parseDateKey(dateKey);
  const today = parseDateKey(todayKey);
  if (!date || !today) return null;

  const dateUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((dateUtc - todayUtc) / 86_400_000);
}

export function isOverdue(dateKey: string | null | undefined, todayKey = toDateKey(getTodayJakarta())) {
  if (!dateKey) return false;
  const remaining = daysUntil(dateKey, todayKey);
  return remaining != null && remaining < 0;
}

