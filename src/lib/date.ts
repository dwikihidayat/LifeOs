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
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(value: string | null | undefined) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function startOfWeek(
  date: Date,
  weekStart: WeekStart = "monday",
) {
  const result = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const current = result.getUTCDay();
  const offset =
    weekStart === "monday"
      ? (current + 6) % 7
      : current;
  result.setUTCDate(result.getUTCDate() - offset);
  return result;
}

export function endOfWeek(date: Date, weekStart: WeekStart = "monday") {
  const result = startOfWeek(date, weekStart);
  result.setUTCDate(result.getUTCDate() + 6);
  return result;
}

export function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + amount);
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

