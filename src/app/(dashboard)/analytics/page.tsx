"use client";

import * as React from "react";
import { useDashboard } from "@/components/dashboard/store";
import {
  NotificationToast,
  PageHeader,
  Progress,
  SectionTitle,
} from "@/components/dashboard/ui";
import { FluxButton, FluxCard, FluxStatBlock } from "@/components/dashboard/flux";
import { MiniTrend } from "@/components/dashboard/flux-charts";
import {
  ProductivityChart,
  TaskDistributionChart,
} from "@/components/dashboard/charts";
import { Icon } from "@/components/dashboard/icons";
import { useCurrentDate } from "@/hooks/use-current-date";
import { weekDays } from "@/lib/dashboard-data";
import { getTodayJakarta, getWeekDateKeys, toDateKey } from "@/lib/date";

export default function AnalyticsPage() {
  const {
    tasks,
    habits,
    goals,
  } = useDashboard();
  const today = useCurrentDate();
  const done = tasks.filter((task) => task.status === "done").length;
  const completion = tasks.length
    ? Math.round((done / tasks.length) * 100)
    : 0;
  const habitCheckins = habits.reduce(
    (total, habit) => total + habit.days.filter(Boolean).length,
    0,
  );
  const habitPercent = habits.length
    ? Math.round((habitCheckins / (habits.length * 7)) * 100)
    : 0;
  const goalAverage = goals.length
    ? Math.round(
        goals.reduce((total, goal) => total + goal.progress, 0) / goals.length,
      )
    : 0;

  const weekDates = today ? getWeekDateKeys(today) : weekDays.map(() => "");

  const dailyCompletions = weekDates.map((date) =>
    tasks.filter(
      (task) =>
        task.status === "done" && task.completedAt?.slice(0, 10) === date,
    ).length,
  );
  const totalWeeklyCompletions = dailyCompletions.reduce(
    (total, count) => total + count,
    0,
  );
  const productivityData = weekDays.map((day, index) => ({
    day,
    completed: dailyCompletions[index] ?? 0,
    created: 0,
  }));
  const taskDistributionData = [
    {
      status: "To Do",
      count: tasks.filter((t) => t.status === "todo").length,
      color: "color-mix(in srgb, var(--muted-foreground) 70%, transparent)",
    },
    {
      status: "In Progress",
      count: tasks.filter((t) => t.status === "doing").length,
      color: "#204BD8",
    },
    {
      status: "Completed",
      count: done,
      color: "#20D646",
    },
  ];

  const projectCounts = tasks.reduce<Record<string, number>>((counts, task) => {
    const label = task.project || "Tanpa proyek";
    counts[label] = (counts[label] ?? 0) + 1;
    return counts;
  }, {});

  const projectDistribution = Object.entries(projectCounts)
    .map(([name, count]) => ({
      name,
      percent: tasks.length ? Math.round((count / tasks.length) * 100) : 0,
    }))
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 4);

  const [notice, setNotice] = React.useState<string | null>(null);
  const [period, setPeriod] = React.useState<"7d" | "30d" | "90d">("7d");

  function saveSnapshot() {
    try {
      const snapshot = {
        generated_at: new Date().toISOString(),
        task_completion: completion,
        weekly_completions: totalWeeklyCompletions,
        habit_consistency: habitPercent,
        goal_average: goalAverage,
        projects: projectDistribution,
      };
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `life-os-analitik-${toDateKey(getTodayJakarta())}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setNotice("Analytics snapshot exported.");
    } catch {
      setNotice("Could not export the snapshot. Please try again.");
    }
  }

  return (
    <div className="w-full space-y-4 font-sans">
      <PageHeader
        title="Analitik"
        accent=""
        description="Tinjau produktivitas tugas, kebiasaan, tujuan, keuangan, kesehatan, dan jurnal."
      >
        <FluxButton
          variant="secondary"
          onClick={saveSnapshot}
        >
          <Icon name="save" size={14} />
          <span>Ekspor JSON</span>
        </FluxButton>
      </PageHeader>

      {/* Analytics Statistics (Open KPI Summary Bar) */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Tugas selesai" icon="tasks" className="min-h-40">
          <FluxStatBlock label="Minggu ini" value={totalWeeklyCompletions} unit="tugas" />
        </FluxCard>
        <FluxCard title="Tingkat selesai" icon="checkCircle" className="min-h-40">
          <FluxStatBlock label="Keseluruhan" value={completion} unit="%" />
        </FluxCard>
        <FluxCard title="Konsistensi" icon="flame" className="min-h-40">
          <FluxStatBlock label="Kebiasaan" value={habitPercent} unit="%" />
        </FluxCard>
        <FluxCard title="Tujuan" icon="goals" tone="dark" className="min-h-40">
          <FluxStatBlock label="Progres" value={goalAverage} unit="%" tone="dark" />
        </FluxCard>
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Weekly Task Velocity (8 cols) */}
        <FluxCard title="Produktivitas" icon="analytics" tone="dark" className="xl:col-span-8">
          <MiniTrend values={dailyCompletions} className="h-16" />
          <div>
            <SectionTitle
              title="Tasks Completed Over Time"
              action={`${totalWeeklyCompletions} tasks`}
            />
            <ProductivityChart
              data={productivityData}
              height={240}
              period={period}
              onPeriodChange={setPeriod}
            />
          </div>

          <div className="border-t border-border/50 pt-5">
            <SectionTitle title="Task Status Distribution" />
            <TaskDistributionChart data={taskDistributionData} height={150} />
          </div>
        </FluxCard>

        {/* Project Distribution (4 cols) */}
        <aside className="space-y-4 xl:col-span-4">
          <section className="border border-border/60 bg-card/90 p-5 shadow-xs rounded-2xl">
            <SectionTitle title="Tasks by Project" />
            <div className="space-y-3 mt-3">
              {projectDistribution.map((item) => (
                <div key={item.name}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">{item.name}</span>
                    <span className="font-bold tabular-nums text-muted-foreground">{item.percent}%</span>
                  </div>
                  <Progress value={item.percent} height="h-1.5" />
                </div>
              ))}
              {projectDistribution.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No project tasks recorded.
                </p>
              ) : null}
            </div>
          </section>

          <section className="glass-surface border border-border/60 p-5 shadow-xs rounded-2xl">
            <div className="flex items-center gap-2">
              <Icon name="sparkles" size={14} className="text-[#204BD8] shrink-0" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#204BD8]">
                Productivity Insight
              </p>
            </div>
            <h3 className="mt-1 text-base font-bold text-foreground">
              Rhythm & Momentum
            </h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              {tasks.length < 3
                ? "Belum cukup data untuk menghasilkan insight yang dapat diandalkan."
                : done === 0
                  ? "Belum ada tugas selesai pada sampel saat ini."
                  : `Sampel saat ini menunjukkan ${completion}% tugas selesai. Tinjau kembali tugas yang masih terbuka sebelum menambah beban baru.`}
            </p>
          </section>
        </aside>
      </div>

      <NotificationToast
        message={notice}
        onClose={() => setNotice(null)}
      />
    </div>
  );
}
