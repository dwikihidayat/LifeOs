import {
  addDays,
  daysUntil,
  getTodayJakarta,
  isOverdue,
  parseDateKey,
  toDateKey,
  toJakartaDateKey,
} from "@/lib/date";
import { calcProgress } from "@/lib/format";

type ProgressValue = {
  done: number;
  total: number;
  percent: number | null;
};

export type FlowTask = {
  id: string;
  title: string;
  status: string;
  project_id?: string | null;
  due_date?: string | null;
  due_at?: string | null;
  due?: string | null;
  completed_at?: string | null;
  completedAt?: string | null;
};

export type FlowProject = {
  id: string;
  name: string;
  status?: string | null;
  due_date?: string | null;
  goal_id?: string | null;
};

export type FlowMilestone = {
  id: string;
  project_id: string;
  title: string;
  is_done: boolean;
  due_date?: string | null;
  done_at?: string | null;
};

export type FlowHabit = {
  id: string;
  name: string;
  goal_id?: string | null;
};

export type FlowHabitCheckin = {
  habit_id: string;
  checkin_date: string;
};

export type FlowGoal = {
  id: string;
};

export type FlowGoalChecklistItem = {
  id: string;
  goal_id: string;
  is_done: boolean;
};

export type FlowCalendarEvent = {
  id: string;
  title: string;
  starts_at: string;
  all_day?: boolean;
  source_type?: string | null;
  source_id?: string | null;
};

export type ProjectProgress = ProgressValue;

export type ProjectHealth = {
  status: "completed" | "overdue" | "due-soon" | "on-track" | "no-deadline";
  daysUntilDue: number | null;
};

export type GoalProgress = ProgressValue & {
  source: "linked" | "checklist" | "none";
};

export type TodayAgenda = {
  tasks: FlowTask[];
  habits: FlowHabit[];
  deadlines: CalendarAgendaItem[];
};

export type CalendarAgendaItem = {
  id: string;
  type: "event" | "task" | "project" | "milestone";
  title: string;
  date: string;
  link: string;
  status: string;
};

function taskDateKey(task: FlowTask) {
  if (task.due_date && parseDateKey(task.due_date)) return task.due_date;
  return task.due_at ? toJakartaDateKey(task.due_at) : null;
}

export function getProjectProgress(
  project: Pick<FlowProject, "id">,
  tasks: FlowTask[],
  milestones: FlowMilestone[],
): ProjectProgress {
  const projectTasks = tasks.filter((task) => task.project_id === project.id);
  const projectMilestones = milestones.filter(
    (milestone) => milestone.project_id === project.id,
  );
  const done =
    projectTasks.filter((task) => task.status === "done").length +
    projectMilestones.filter((milestone) => milestone.is_done).length;
  const total = projectTasks.length + projectMilestones.length;

  return { done, total, percent: calcProgress(done, total) };
}

export function getProjectHealth(
  project: Pick<FlowProject, "status" | "due_date">,
  todayKey = toDateKey(getTodayJakarta()),
): ProjectHealth {
  if (project.status?.toLowerCase() === "completed") {
    return { status: "completed", daysUntilDue: null };
  }
  if (!project.due_date || !parseDateKey(project.due_date)) {
    return { status: "no-deadline", daysUntilDue: null };
  }

  const remaining = daysUntil(project.due_date, todayKey);
  if (remaining == null) return { status: "no-deadline", daysUntilDue: null };
  if (isOverdue(project.due_date, todayKey)) {
    return { status: "overdue", daysUntilDue: remaining };
  }
  if (remaining <= 3) return { status: "due-soon", daysUntilDue: remaining };
  return { status: "on-track", daysUntilDue: remaining };
}

export function getGoalProgress(
  goal: FlowGoal,
  input: {
    projects: FlowProject[];
    tasks: FlowTask[];
    milestones: FlowMilestone[];
    habits: FlowHabit[];
    habitCheckins: FlowHabitCheckin[];
    checklistItems: FlowGoalChecklistItem[];
    todayKey?: string;
  },
): GoalProgress {
  const linkedProjects = input.projects.filter((project) => project.goal_id === goal.id);
  const linkedHabits = input.habits.filter((habit) => habit.goal_id === goal.id);

  if (linkedProjects.length || linkedHabits.length) {
    const values: number[] = [];
    for (const project of linkedProjects) {
      const progress = getProjectProgress(project, input.tasks, input.milestones);
      if (progress.percent != null) values.push(progress.percent);
    }

    const todayKey = input.todayKey ?? toDateKey(getTodayJakarta());
    const startKey = toDateKey(addDays(parseDateKey(todayKey) ?? getTodayJakarta(), -6));
    for (const habit of linkedHabits) {
      const completedDays = new Set(
        input.habitCheckins
          .filter(
            (checkin) =>
              checkin.habit_id === habit.id &&
              checkin.checkin_date >= startKey &&
              checkin.checkin_date <= todayKey,
          )
          .map((checkin) => checkin.checkin_date),
      ).size;
      values.push(calcProgress(completedDays, 7) ?? 0);
    }

    const done = values.reduce((total, value) => total + value, 0);
    const total = values.length;
    return {
      done,
      total,
      percent: total > 0 ? Math.round(done / total) : null,
      source: total > 0 ? "linked" : "none",
    };
  }

  const checklist = input.checklistItems.filter((item) => item.goal_id === goal.id);
  const done = checklist.filter((item) => item.is_done).length;
  return {
    done,
    total: checklist.length,
    percent: calcProgress(done, checklist.length),
    source: checklist.length > 0 ? "checklist" : "none",
  };
}

export function getHabitStreak(
  habitId: string,
  checkins: FlowHabitCheckin[],
  todayKey = toDateKey(getTodayJakarta()),
) {
  const dates = new Set(
    checkins
      .filter((checkin) => checkin.habit_id === habitId)
      .map((checkin) => checkin.checkin_date),
  );
  let cursorKey = dates.has(todayKey)
    ? todayKey
    : toDateKey(addDays(parseDateKey(todayKey) ?? getTodayJakarta(), -1));
  let streak = 0;

  while (dates.has(cursorKey)) {
    streak += 1;
    const cursor = parseDateKey(cursorKey);
    if (!cursor) break;
    cursorKey = toDateKey(addDays(cursor, -1));
  }

  return streak;
}

export function getTodayAgenda(input: {
  tasks: FlowTask[];
  habits: FlowHabit[];
  habitCheckins: FlowHabitCheckin[];
  projects: FlowProject[];
  milestones: FlowMilestone[];
  todayKey: string;
  daysAhead?: number;
}): TodayAgenda {
  const endKey = toDateKey(
    addDays(parseDateKey(input.todayKey) ?? getTodayJakarta(), input.daysAhead ?? 7),
  );
  const tasks = input.tasks.filter((task) => {
    if (task.status === "done") return false;
    const dueDate = taskDateKey(task);
    return dueDate != null && dueDate <= input.todayKey;
  });
  const checkedToday = new Set(
    input.habitCheckins
      .filter((checkin) => checkin.checkin_date === input.todayKey)
      .map((checkin) => checkin.habit_id),
  );
  const habits = input.habits.filter((habit) => !checkedToday.has(habit.id));
  const deadlines = getCalendarItems({
    rangeStart: input.todayKey,
    rangeEnd: endKey,
    tasks: input.tasks,
    projects: input.projects,
    milestones: input.milestones,
    events: [],
  }).filter(
    (item) =>
      item.type !== "event" &&
      (item.type !== "task" || item.date > input.todayKey),
  );

  return { tasks, habits, deadlines };
}

export function getCalendarItems(input: {
  rangeStart: string;
  rangeEnd: string;
  tasks: FlowTask[];
  projects: FlowProject[];
  milestones: FlowMilestone[];
  events: FlowCalendarEvent[];
}): CalendarAgendaItem[] {
  const { rangeStart, rangeEnd } = input;
  if (!parseDateKey(rangeStart) || !parseDateKey(rangeEnd) || rangeEnd < rangeStart) {
    return [];
  }

  const withinRange = (date: string | null) =>
    date != null && date >= rangeStart && date <= rangeEnd;
  const items: CalendarAgendaItem[] = [];
  const projectById = new Map(input.projects.map((project) => [project.id, project]));

  for (const event of input.events) {
    const date = toJakartaDateKey(event.starts_at);
    if (!date || !withinRange(date)) continue;
    if (event.source_type && event.source_type !== "event") continue;
    items.push({
      id: event.id,
      type: "event",
      title: event.title,
      date,
      link: `/calendar?event=${encodeURIComponent(event.id)}`,
      status: "scheduled",
    });
  }

  for (const task of input.tasks) {
    const date = taskDateKey(task);
    if (!withinRange(date)) continue;
    const isDone = task.status === "done";
    items.push({
      id: `task:${task.id}`,
      type: "task",
      title: task.title,
      date: date!,
      link: `/tasks?task=${encodeURIComponent(task.id)}`,
      status: isDone ? "completed" : isOverdue(date, rangeStart) ? "overdue" : task.status,
    });
  }

  for (const project of input.projects) {
    if (!withinRange(project.due_date ?? null)) continue;
    items.push({
      id: `project:${project.id}`,
      type: "project",
      title: `Tenggat: ${project.name}`,
      date: project.due_date!,
      link: `/projects?project=${encodeURIComponent(project.id)}`,
      status: project.status?.toLowerCase() === "completed"
        ? "completed"
        : isOverdue(project.due_date, rangeStart)
          ? "overdue"
          : project.status ?? "active",
    });
  }

  for (const milestone of input.milestones) {
    if (!withinRange(milestone.due_date ?? null)) continue;
    const project = projectById.get(milestone.project_id);
    items.push({
      id: `milestone:${milestone.id}`,
      type: "milestone",
      title: milestone.title,
      date: milestone.due_date!,
      link: project
        ? `/projects?project=${encodeURIComponent(project.id)}`
        : "/projects",
      status: milestone.is_done
        ? "completed"
        : isOverdue(milestone.due_date, rangeStart)
          ? "overdue"
          : "active",
    });
  }

  return items.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}
