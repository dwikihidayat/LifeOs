import { describe, expect, it } from "vitest";
import { localDateKey } from "@/hooks/use-current-date";
import type { JournalEntry } from "@/lib/dashboard-data";
import {
  getWeekDateKeys,
  getWeekMoodKeys,
  getWeekMoods,
  startOfWeek,
} from "./journal";

function makeEntry(
  dateKey: string | undefined,
  mood: string,
  id = dateKey ?? "no-date",
): JournalEntry {
  return {
    id,
    date: "Jan 1, 2024",
    dateKey,
    title: "Test entry",
    excerpt: "",
    mood,
    tone: "mint",
  };
}

describe("localDateKey", () => {
  it("pads month and day to two digits", () => {
    expect(localDateKey(new Date(2024, 0, 5))).toBe("2024-01-05");
  });

  it("uses local calendar values", () => {
    expect(localDateKey(new Date(2024, 11, 31))).toBe("2024-12-31");
  });
});

describe("startOfWeek", () => {
  it("returns the Monday of a midweek date", () => {
    const monday = startOfWeek(new Date(2024, 0, 3));
    expect([
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate(),
    ]).toEqual([2024, 0, 1]);
  });

  it("returns the previous Monday for a Sunday", () => {
    const monday = startOfWeek(new Date(2024, 0, 7));
    expect([
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate(),
    ]).toEqual([2024, 0, 1]);
  });

  it("returns the same day for a Monday", () => {
    const monday = startOfWeek(new Date(2024, 0, 1));
    expect(monday.getDate()).toBe(1);
  });

  it("strips the time of day", () => {
    const monday = startOfWeek(new Date(2024, 0, 3, 15, 30, 45));
    expect(monday.getHours()).toBe(0);
    expect(monday.getMinutes()).toBe(0);
    expect(monday.getSeconds()).toBe(0);
  });
});

describe("getWeekDateKeys", () => {
  it("returns seven sequential keys from Monday to Sunday", () => {
    expect(getWeekDateKeys(new Date(2024, 0, 3))).toEqual([
      "2024-01-01",
      "2024-01-02",
      "2024-01-03",
      "2024-01-04",
      "2024-01-05",
      "2024-01-06",
      "2024-01-07",
    ]);
  });

  it("handles week boundaries across months", () => {
    expect(getWeekDateKeys(new Date(2024, 1, 1))).toEqual([
      "2024-01-29",
      "2024-01-30",
      "2024-01-31",
      "2024-02-01",
      "2024-02-02",
      "2024-02-03",
      "2024-02-04",
    ]);
  });

  it("returns empty placeholders before hydration", () => {
    expect(getWeekDateKeys(null)).toEqual(["", "", "", "", "", "", ""]);
  });
});

describe("getWeekMoodKeys", () => {
  it("returns unique fallback keys before hydration", () => {
    const keys = getWeekMoodKeys(null);
    expect(keys).toHaveLength(7);
    expect(new Set(keys).size).toBe(7);
    expect(keys).toEqual([
      "weekday-mon",
      "weekday-tue",
      "weekday-wed",
      "weekday-thu",
      "weekday-fri",
      "weekday-sat",
      "weekday-sun",
    ]);
  });

  it("returns unique date keys after hydration", () => {
    const keys = getWeekMoodKeys(new Date(2024, 0, 3));
    expect(keys).toHaveLength(7);
    expect(new Set(keys).size).toBe(7);
    expect(keys[0]).toBe("2024-01-01");
    expect(keys[6]).toBe("2024-01-07");
  });

  it("never produces duplicate keys for any day of the week", () => {
    for (let day = 1; day <= 7; day += 1) {
      const keys = getWeekMoodKeys(new Date(2024, 0, day));
      expect(new Set(keys).size).toBe(7);
    }
  });
});

describe("getWeekMoods", () => {
  it("maps journal moods onto the current week", () => {
    const moods = getWeekMoods(new Date(2024, 0, 3), [
      makeEntry("2024-01-01", "Calm"),
      makeEntry("2024-01-03", "Inspired"),
      makeEntry("2024-01-07", "Tired"),
      makeEntry("2023-12-31", "Grateful"),
    ]);

    expect(moods).toEqual(["Calm", null, "Inspired", null, null, null, "Tired"]);
  });

  it("prefers the first entry when a day has multiple entries", () => {
    const moods = getWeekMoods(new Date(2024, 0, 3), [
      makeEntry("2024-01-02", "Calm", "a"),
      makeEntry("2024-01-02", "Hopeful", "b"),
    ]);

    expect(moods[1]).toBe("Calm");
  });

  it("ignores entries without a date key", () => {
    const moods = getWeekMoods(new Date(2024, 0, 3), [
      makeEntry(undefined, "Calm"),
    ]);

    expect(moods).toEqual([null, null, null, null, null, null, null]);
  });

  it("returns all null before hydration", () => {
    expect(getWeekMoods(null, [makeEntry("2024-01-01", "Calm")])).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });
});
