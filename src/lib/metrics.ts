import { calcProgress } from "@/lib/format";

export function taskMetrics(tasks: Array<{ status: string }>) {
  const todo = tasks.filter((task) => task.status === "todo").length;
  const doing = tasks.filter((task) => task.status === "doing").length;
  const done = tasks.filter((task) => task.status === "done").length;

  return {
    todo,
    doing,
    done,
    active: todo + doing,
    total: tasks.length,
    completion: calcProgress(done, tasks.length),
  };
}

export function habitMetrics(
  habits: Array<{ days: boolean[] }>,
  todayIndex: number,
) {
  const todayDone = habits.filter((habit) => habit.days[todayIndex]).length;
  const totalCheckins = habits.reduce(
    (total, habit) => total + habit.days.filter(Boolean).length,
    0,
  );
  const weeklyPossible = habits.length * 7;

  return {
    todayDone,
    todayCompletion: calcProgress(todayDone, habits.length),
    weeklyCompletion: calcProgress(totalCheckins, weeklyPossible),
    totalCheckins,
  };
}

export function goalMetrics(goals: Array<{ progress: number | null }>) {
  const progressValues = goals
    .map((goal) => goal.progress)
    .filter((progress): progress is number => progress != null && Number.isFinite(progress));
  const average =
    progressValues.length > 0
      ? Math.round(
          progressValues.reduce((total, progress) => total + progress, 0) /
            progressValues.length,
        )
      : null;

  return {
    average,
    complete: progressValues.filter((progress) => progress >= 100).length,
    withinReach: progressValues.filter(
      (progress) => progress >= 75 && progress < 100,
    ).length,
  };
}
