import { describe, expect, it } from "vitest";
import {
  getCalendarItems,
  getGoalProgress,
  getHabitStreak,
  getProjectHealth,
  getProjectProgress,
  getTodayAgenda,
} from "./flow";

describe("shared flow aggregations", () => {
  it("returns null progress when there are no project tasks or milestones", () => {
    expect(getProjectProgress({ id: "p1" }, [], [])).toEqual({
      done: 0,
      total: 0,
      percent: null,
    });
  });

  it("combines completed tasks and milestones into one project progress", () => {
    expect(
      getProjectProgress(
        { id: "p1" },
        [
          { id: "t1", title: "Task", status: "done", project_id: "p1" },
          { id: "t2", title: "Task", status: "todo", project_id: "p1" },
          { id: "t3", title: "Other", status: "done", project_id: "p2" },
        ],
        [
          { id: "m1", project_id: "p1", title: "Milestone", is_done: true },
          { id: "m2", project_id: "p1", title: "Milestone", is_done: false },
        ],
      ),
    ).toEqual({ done: 2, total: 4, percent: 50 });
  });

  it("classifies project deadlines consistently, including completed projects", () => {
    expect(getProjectHealth({ status: "active", due_date: "2026-11-26" }, "2026-11-29"))
      .toEqual({ status: "overdue", daysUntilDue: -3 });
    expect(getProjectHealth({ status: "active", due_date: "2026-12-02" }, "2026-11-29"))
      .toEqual({ status: "due-soon", daysUntilDue: 3 });
    expect(getProjectHealth({ status: "active", due_date: null }, "2026-11-29"))
      .toEqual({ status: "no-deadline", daysUntilDue: null });
    expect(getProjectHealth({ status: "completed", due_date: "2026-11-26" }, "2026-11-29"))
      .toEqual({ status: "completed", daysUntilDue: null });
  });

  it("averages linked project and habit progress and falls back to checklist", () => {
    const linked = getGoalProgress(
      { id: "g1" },
      {
        projects: [{ id: "p1", name: "Project", goal_id: "g1" }],
        tasks: [
          { id: "t1", title: "Done", status: "done", project_id: "p1" },
          { id: "t2", title: "Open", status: "todo", project_id: "p1" },
        ],
        milestones: [],
        habits: [{ id: "h1", name: "Habit", goal_id: "g1" }],
        habitCheckins: [
          { habit_id: "h1", checkin_date: "2026-11-23" },
          { habit_id: "h1", checkin_date: "2026-11-24" },
          { habit_id: "h1", checkin_date: "2026-11-25" },
          { habit_id: "h1", checkin_date: "2026-11-26" },
          { habit_id: "h1", checkin_date: "2026-11-27" },
          { habit_id: "h1", checkin_date: "2026-11-28" },
          { habit_id: "h1", checkin_date: "2026-11-29" },
        ],
        checklistItems: [],
        todayKey: "2026-11-29",
      },
    );
    expect(linked).toEqual({ done: 150, total: 2, percent: 75, source: "linked" });

    expect(
      getGoalProgress(
        { id: "g2" },
        {
          projects: [],
          tasks: [],
          milestones: [],
          habits: [],
          habitCheckins: [],
          checklistItems: [
            { id: "c1", goal_id: "g2", is_done: true },
            { id: "c2", goal_id: "g2", is_done: false },
          ],
        },
      ),
    ).toEqual({ done: 1, total: 2, percent: 50, source: "checklist" });

    expect(
      getGoalProgress(
        { id: "g3" },
        {
          projects: [],
          tasks: [],
          milestones: [],
          habits: [],
          habitCheckins: [],
          checklistItems: [],
        },
      ),
    ).toEqual({ done: 0, total: 0, percent: null, source: "none" });
  });

  it("counts a habit streak through today or from yesterday when not checked in today", () => {
    expect(
      getHabitStreak(
        "h1",
        [
          { habit_id: "h1", checkin_date: "2026-11-27" },
          { habit_id: "h1", checkin_date: "2026-11-28" },
        ],
        "2026-11-29",
      ),
    ).toBe(2);
    expect(
      getHabitStreak(
        "h1",
        [{ habit_id: "h1", checkin_date: "2026-11-27" }],
        "2026-11-29",
      ),
    ).toBe(0);
  });

  it("builds today's agenda from due tasks, unchecked habits and upcoming deadlines", () => {
    const agenda = getTodayAgenda({
      todayKey: "2026-11-29",
      tasks: [
        { id: "late", title: "Late", status: "todo", due_date: "2026-11-28" },
        { id: "today", title: "Today", status: "doing", due_date: "2026-11-29" },
        { id: "future", title: "Future", status: "todo", due_date: "2026-11-30" },
        { id: "done", title: "Done", status: "done", due_date: "2026-11-29" },
      ],
      habits: [
        { id: "checked", name: "Checked" },
        { id: "unchecked", name: "Unchecked" },
      ],
      habitCheckins: [{ habit_id: "checked", checkin_date: "2026-11-29" }],
      projects: [{ id: "p1", name: "Project", due_date: "2026-12-01" }],
      milestones: [
        {
          id: "m1",
          project_id: "p1",
          title: "Milestone",
          is_done: false,
          due_date: "2026-12-02",
        },
      ],
    });
    expect(agenda.tasks.map((task) => task.id)).toEqual(["late", "today"]);
    expect(agenda.habits.map((habit) => habit.id)).toEqual(["unchecked"]);
    expect(agenda.deadlines.map((item) => item.type)).toEqual([
      "task",
      "project",
      "milestone",
    ]);
    expect(agenda.deadlines[0].id).toBe("task:future");
  });

  it("aggregates calendar events, tasks, project deadlines and milestones", () => {
    const items = getCalendarItems({
      rangeStart: "2026-11-29",
      rangeEnd: "2026-12-02",
      events: [
        { id: "e1", title: "Event", starts_at: "2026-11-29T18:00:00.000Z" },
      ],
      tasks: [
        { id: "t1", title: "Task", status: "todo", due_date: "2026-11-30" },
      ],
      projects: [{ id: "p1", name: "Project", due_date: "2026-12-01" }],
      milestones: [
        {
          id: "m1",
          project_id: "p1",
          title: "Milestone",
          is_done: false,
          due_date: "2026-12-02",
        },
      ],
    });
    expect(items.map((item) => item.type)).toEqual([
      "event",
      "task",
      "project",
      "milestone",
    ]);
    expect(items[0].date).toBe("2026-11-30");
    expect(items[2].link).toBe("/projects?project=p1");
  });

  it("returns no calendar items for invalid or reversed date ranges", () => {
    expect(
      getCalendarItems({
        rangeStart: "2026-12-02",
        rangeEnd: "2026-11-29",
        tasks: [],
        projects: [],
        milestones: [],
        events: [],
      }),
    ).toEqual([]);
  });
});
