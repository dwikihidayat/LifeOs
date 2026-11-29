import { describe, expect, it } from "vitest";
import {
  priorityStyles,
  toneStyles,
  type Priority,
  type ToneKey,
} from "./dashboard-data";

const toneKeys: ToneKey[] = [
  "lime",
  "sand",
  "butter",
  "mint",
  "blush",
  "clay",
  "forest",
];

const priorities: Priority[] = ["High", "Medium", "Low"];

describe("toneStyles", () => {
  it("defines a style for every tone key", () => {
    expect(Object.keys(toneStyles).sort()).toEqual([...toneKeys].sort());
  });

  it("gives each tone a background, soft, text and dot class", () => {
    for (const key of toneKeys) {
      const tone = toneStyles[key];
      expect(tone.bg).toMatch(/bg-/);
      expect(tone.soft).toMatch(/bg-/);
      expect(tone.text).toMatch(/text-/);
      expect(tone.dot).toMatch(/bg-/);
    }
  });
});

describe("priorityStyles", () => {
  it("defines a style for every priority", () => {
    expect(Object.keys(priorityStyles).sort()).toEqual([...priorities].sort());
  });

  it("includes background, text and border classes", () => {
    for (const priority of priorities) {
      expect(priorityStyles[priority]).toMatch(/bg-/);
      expect(priorityStyles[priority]).toMatch(/text-/);
      expect(priorityStyles[priority]).toMatch(/border/);
    }
  });
});
