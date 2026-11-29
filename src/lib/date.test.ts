import { describe, expect, it } from "vitest";
import {
  getWeekDateKeys,
  parseDateKey,
  startOfWeek,
  toDateKey,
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
});
