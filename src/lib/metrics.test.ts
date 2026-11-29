import { describe, expect, it } from "vitest";
import { goalMetrics, habitMetrics, taskMetrics } from "./metrics";

describe("central metrics", () => {
  it("does not turn zero-task completion into 100%", () => {
    expect(taskMetrics([]).completion).toBeNull();
  });

  it("counts task statuses independently", () => {
    expect(
      taskMetrics([
        { status: "todo" },
        { status: "doing" },
        { status: "done" },
      ]),
    ).toMatchObject({ todo: 1, doing: 1, done: 1, completion: 33 });
  });

  it("returns null habit completion when habits are empty", () => {
    expect(habitMetrics([], 0).todayCompletion).toBeNull();
  });

  it("averages only available goal progress", () => {
    expect(
      goalMetrics([{ progress: 50 }, { progress: 100 }]),
    ).toMatchObject({ average: 75, complete: 1, withinReach: 0 });
  });

  it("returns null average for no goal data", () => {
    expect(goalMetrics([]).average).toBeNull();
  });
});
