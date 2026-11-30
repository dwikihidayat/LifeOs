import { describe, expect, it } from "vitest";
import {
  daysUntil,
  getTodayJakarta,
  getWeekDateKeys,
  isOverdue,
  parseDateKey,
  startOfWeek,
  toDateKey,
  toJakartaDateKey,
} from "./date";

describe("Jakarta date utilities", () => {
  it("formats date-only values without UTC day drift", () => {
    const date = parseDateKey("2026-11-29");
    expect(date).not.toBeNull();
    expect(toDateKey(date!)).toBe("2026-11-29");
  });

  it("starts a week on Monday by default", () => {
    const date = parseDateKey("2026-11-29")!;
    expect(toDateKey(startOfWeek(date))).toBe("2026-11-23");
  });

  it("returns seven consecutive Monday-based date keys", () => {
    const date = parseDateKey("2026-11-29")!;
    expect(getWeekDateKeys(date)).toEqual([
      "2026-11-23",
      "2026-11-24",
      "2026-11-25",
      "2026-11-26",
      "2026-11-27",
      "2026-11-28",
      "2026-11-29",
    ]);
  });

  it("uses Jakarta calendar dates when an instant crosses midnight there", () => {
    const justBeforeJakartaMidnight = new Date("2026-11-29T16:59:59.000Z");
    const justAfterJakartaMidnight = new Date("2026-11-29T17:00:00.000Z");

    expect(toDateKey(getTodayJakarta(justBeforeJakartaMidnight))).toBe("2026-11-29");
    expect(toDateKey(getTodayJakarta(justAfterJakartaMidnight))).toBe("2026-11-30");
    expect(toJakartaDateKey("2026-11-29T17:00:00.000Z")).toBe("2026-11-30");
  });

  it("validates date keys and computes date-only deadline offsets", () => {
    expect(parseDateKey("2026-02-30")).toBeNull();
    expect(daysUntil("2026-11-28", "2026-11-29")).toBe(-1);
    expect(daysUntil("2026-12-02", "2026-11-29")).toBe(3);
    expect(isOverdue("2026-11-28", "2026-11-29")).toBe(true);
    expect(isOverdue("2026-11-29", "2026-11-29")).toBe(false);
  });
});
