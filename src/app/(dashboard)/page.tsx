"use client";

import Link from "next/link";
import { useDashboard } from "@/components/dashboard/store";
import { Icon } from "@/components/dashboard/icons";
import {
  SectionTitle,
} from "@/components/dashboard/ui";
import { Badge } from "@/components/dashboard/ui";
import { TaskDistributionChart } from "@/components/dashboard/charts";
import { markdownToPlainText } from "@/components/dashboard/markdown";
import { useCurrentDate } from "@/hooks/use-current-date";
import { formatPercent, formatRupiah } from "@/lib/format";
import {
  FluxCard,
  FluxStatBlock,
  FluxButton,
} from "@/components/dashboard/flux";
import { PairedBarChart } from "@/components/dashboard/flux-charts";
import { habitMetrics, taskMetrics } from "@/lib/metrics";

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export default function OverviewPage() {
  const {
    tasks,
    toggleTask,
    habits,
    toggleHabit,
    notes,
    transactions,
    calendarEvents,
    todayIndex,
    profile,
    setQuickAddOpen,
  } = useDashboard();
  const now = useCurrentDate();

  const todayTasks = tasks
    .filter((task) => task.due.toLowerCase().startsWith("today"))
    .slice(0, 6);
  const todayTaskMetrics = taskMetrics(todayTasks);
  const completed = todayTaskMetrics.done;
  const firstName =
    profile?.display_name && profile.display_name !== "New user"
      ? profile.display_name.split(" ")[0]
      : "there";
  const focusTasks = tasks.filter((task) => task.focus).slice(0, 3);
  const todayHabitMetrics = habitMetrics(habits, todayIndex);
  const habitsDone = todayHabitMetrics.todayDone;
  const habitPercent = todayHabitMetrics.todayCompletion;
  const year = now?.getFullYear() ?? 0;
  const monthKey = now
    ? `${year}-${String(now.getMonth() + 1).padStart(2, "0")}`
    : null;
  const spent = Math.abs(
    transactions
      .filter(
        (transaction) =>
          transaction.type === "expense" &&
          monthKey !== null &&
          transaction.dateKey?.startsWith(monthKey),
      )
      .reduce((total, transaction) => total + transaction.amount, 0),
  );
  const income = transactions
    .filter(
      (transaction) =>
        transaction.type === "income" &&
        monthKey !== null &&
        transaction.dateKey?.startsWith(monthKey),
    )
    .reduce((total, transaction) => total + transaction.amount, 0);

  const monthlyFinanceData = monthLabels.map((label, month) => {
    if (!now) return { month: label, income: 0, expense: 0 };
    const key = `${year}-${String(month + 1).padStart(2, "0")}`;
    const monthTx = transactions.filter((t) => t.dateKey?.startsWith(key));
    const inc = monthTx
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const exp = Math.abs(
      monthTx
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0),
    );
    return { month: label, income: inc, expense: exp };
  });

  const monthNet = income - spent;

  const taskDistData = [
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
      count: tasks.filter((t) => t.status === "done").length,
      color: "#20D646",
    },
  ];
  const longestHabitStreak = Math.max(0, ...habits.map((habit) => habit.streak));
  const schedule = now
    ? calendarEvents
        .filter(
          (event) =>
            event.month === now.getMonth() && event.year === now.getFullYear(),
        )
        .filter((event) => event.day >= now.getDate())
        .slice(0, 3)
    : [];

  const hour = now ? now.getHours() : 12;
  const greetingTime =
    hour < 4
      ? "Selamat malam"
      : hour < 11
        ? "Selamat pagi"
        : hour < 15
          ? "Selamat siang"
          : hour < 18
            ? "Selamat sore"
            : "Selamat malam";

  const formattedDate = now
    ? now.toLocaleDateString("id-ID", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <div className="w-full space-y-4 font-sans">
      {/* ============================================================ */}
      {/* BARIS 1: PAGE HEADER (Greeting, Tanggal, 1 Tombol Aksi Utama) */}
      {/* ============================================================ */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[36px] font-semibold leading-[1.02] tracking-[-0.035em] text-[var(--foreground)] sm:text-[40px]">
            {greetingTime}, {firstName}
          </h1>
          <p className="mt-2 text-[13px] text-[var(--text-secondary)]">
            {formattedDate ? `${formattedDate} · ` : ""}
            {todayTasks.length === 0
              ? "Belum ada tugas hari ini"
              : completed === todayTasks.length
                ? "Semua tugas hari ini selesai"
                : `${todayTasks.length - completed} tugas tersisa`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <FluxButton
            variant="lime"
            onClick={() => setQuickAddOpen(true)}
          >
            <Icon name="plus" size={14} />
            <span>Tambah cepat</span>
          </FluxButton>
          <Link
            href="/analytics"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-border/70 bg-card/90 px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            Analytics
          </Link>
        </div>
      </header>

      {/* ============================================================ */}
      {/* BARIS 2: KPI SUMMARY BAR (Layout Terbuka, Tanpa Box Card)     */}
      {/* ============================================================ */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Tugas hari ini" icon="tasks" className="min-h-44">
          <FluxStatBlock
            label="Selesai"
            value={`${completed}/${todayTasks.length}`}
            unit="tugas"
            delta={todayTasks.length > 0 && completed === todayTasks.length ? "Selesai" : undefined}
          />
        </FluxCard>
        <FluxCard title="Kebiasaan" icon="habits" className="min-h-44">
          <FluxStatBlock
            label="Hari ini"
            value={habitPercent == null ? "-" : habitPercent}
            unit={habitPercent == null ? undefined : "%"}
          />
        </FluxCard>
        <FluxCard title="Arus kas" icon="wallet" className="min-h-44">
          <FluxStatBlock
            label="Bulan ini"
            value={monthNet === 0 ? "-" : formatRupiah(monthNet)}
          />
        </FluxCard>
        <FluxCard title="Streak terbaik" icon="flame" tone="dark" className="min-h-44">
          <FluxStatBlock
            label="Beruntun"
            value={longestHabitStreak}
            unit="hari"
            tone="dark"
          />
        </FluxCard>
      </section>

      {/* ============================================================ */}
      {/* BARIS 3: SATU VISUAL ANCHOR DOMINAN (Main Flow & Status Chart)*/}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
        <FluxCard title="Arus kas" icon="wallet" className="lg:col-span-8">
          <PairedBarChart
            data={monthlyFinanceData.map((item, index) => ({
              label: item.month,
              primary: item.income,
              secondary: item.expense,
              selected: index === monthLabels.length - 1,
            }))}
            primaryLabel="Pemasukan"
            secondaryLabel="Pengeluaran"
          />
        </FluxCard>

        {/* Task Distribution Donut / Status — 4 Cols */}
        <section className="rounded-2xl border border-border/60 bg-card p-6 shadow-xs sm:p-7 lg:col-span-4">
          <SectionTitle
            title="Tasks"
            action="View all"
            href="/tasks"
          />
          <TaskDistributionChart data={taskDistData} height={220} />
        </section>
      </div>

      {/* ============================================================ */}
      {/* BARIS 4: DUA KOLOM KONTEN PENDUKUNG (Supporting Grid)        */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
        {/* Kolom Kiri: Today's Tasks & Daily Focus (7 Cols) */}
        <div className="space-y-6 sm:space-y-8 lg:col-span-7">
          {/* Today's Tasks */}
          <section className="rounded-2xl border border-border/60 bg-card p-6 shadow-xs sm:p-7">
            <SectionTitle
              title="Today's Tasks"
              action="Manage"
              href="/tasks"
            />
            <div className="divide-y divide-border/40">
              {todayTasks.map((task) => {
                const done = task.status === "done";
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3.5 py-3.5 first:pt-1 last:pb-1"
                  >
                    <button
                      type="button"
                      aria-label={done ? `Undo ${task.title}` : `Complete ${task.title}`}
                      onClick={() => toggleTask(task.id)}
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                        done
                          ? "border-[#20D646] bg-[#20D646] text-white"
                          : "border-muted-foreground/40 bg-background hover:border-[#204BD8]"
                      }`}
                    >
                      {done ? <Icon name="check" size={10} strokeWidth={2.5} /> : null}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-medium ${
                          done
                            ? "line-through text-muted-foreground font-normal"
                            : "text-foreground"
                        }`}
                      >
                        {task.title}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {task.due}
                    </span>
                  </div>
                );
              })}
              {todayTasks.length === 0 ? (
                <p className="py-6 text-center text-xs font-medium text-muted-foreground">
                  No tasks due today.
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-border/60 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted/40 hover:text-foreground"
            >
              <Icon name="plus" size={13} />
              <span>Create new task</span>
            </button>
          </section>

          {/* Daily Focus Priorities */}
          {focusTasks.length > 0 ? (
            <section className="rounded-xl border border-border/60 bg-card p-5 shadow-xs sm:p-6">
              <SectionTitle
                title="Daily Focus"
                action="Quick Add"
                onAction={() => setQuickAddOpen(true)}
                icon="plus"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                {focusTasks.map((task, index) => {
                  const done = task.status === "done";
                  return (
                    <div
                      key={task.id}
                      className="flex flex-col justify-between rounded-lg border border-border/50 bg-muted/20 p-3"
                    >
                      <div className="mb-2 flex items-start justify-between gap-1">
                        <span className="text-[10px] font-bold text-muted-foreground">
                          0{index + 1}
                        </span>
                        <Badge
                          variant={task.priority === "High" ? "orange" : task.priority === "Medium" ? "blue" : "neutral"}
                        >
                          {task.priority}
                        </Badge>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="group flex items-start gap-2 text-left"
                      >
                        <span
                          className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                            done
                              ? "border-[#20D646] bg-[#20D646] text-white"
                              : "border-muted-foreground/40 bg-background group-hover:border-[#204BD8]"
                          }`}
                        >
                          {done ? <Icon name="check" size={8} strokeWidth={2.5} /> : null}
                        </span>
                        <p
                          className={`truncate text-xs font-semibold ${
                            done
                              ? "line-through text-muted-foreground font-normal"
                              : "text-foreground"
                          }`}
                        >
                          {task.title}
                        </p>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>

        {/* Kolom Kanan: Habits & Schedule (5 Cols) */}
        <div className="space-y-6 lg:col-span-5">
          {/* Habit Tracker */}
          <section className="rounded-xl border border-border/60 bg-card p-5 shadow-xs sm:p-6">
            <SectionTitle
              title="Habit Tracker"
              action="Manage"
              href="/habits"
            />
            <div className="mb-3 flex items-center justify-between rounded-lg bg-muted/40 p-3">
              <div>
                <p className="text-xs font-bold text-foreground">
                  Daily Momentum
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                  <strong className="font-bold text-foreground">{habitsDone}</strong> of {habits.length} habits completed
                </p>
              </div>
              <span className="text-xl font-extrabold tabular-nums tracking-tight text-foreground">
                {habitPercent == null ? "-" : formatPercent(habitPercent)}
              </span>
            </div>

            <div className="space-y-2">
              {habits.slice(0, 4).map((habit) => {
                const done = habit.days[todayIndex];
                return (
                  <div
                    key={habit.id}
                    className="flex items-center justify-between rounded-lg border border-border/50 p-2.5 transition-colors hover:bg-muted/30"
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-xs font-semibold ${
                          done
                            ? "line-through text-muted-foreground font-normal"
                            : "text-foreground"
                        }`}
                      >
                        {habit.name}
                      </p>
                      <p className="text-[11px] font-medium text-muted-foreground">
                        {habit.streak} day streak
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={done ? `Undo ${habit.name}` : `Check in: ${habit.name}`}
                      onClick={() => toggleHabit(habit.id, todayIndex)}
                      className={`flex h-7 shrink-0 items-center justify-center rounded-md px-3 text-xs font-semibold transition-all active:scale-[0.97] ${
                        done
                          ? "bg-[#20D646] text-white shadow-xs"
                          : "border border-border/70 bg-card text-foreground hover:bg-muted"
                      }`}
                    >
                      {done ? "Done" : "Check in"}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Upcoming Schedule */}
          <section className="rounded-xl border border-border/60 bg-card p-5 shadow-xs sm:p-6">
            <SectionTitle
              title="Upcoming Schedule"
              action="Calendar"
              href="/calendar"
            />
            <div className="space-y-2">
              {schedule.map((event) => (
                <div
                  key={`${event.day}-${event.title}`}
                  className="flex items-center gap-3 rounded-lg border border-border/50 p-2.5 transition-colors hover:bg-muted/30"
                >
                  <div className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-md border border-border/60 bg-muted/60 text-center">
                    <span className="text-[9px] font-bold uppercase text-muted-foreground">
                      {monthLabels[event.month]}
                    </span>
                    <span className="text-xs font-extrabold tabular-nums text-foreground leading-none">
                      {event.day}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {event.title}
                    </p>
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {event.time}
                    </p>
                  </div>
                  <Link
                    href="/calendar"
                    aria-label={`Open ${event.title}`}
                    className="flex h-6 shrink-0 items-center justify-center rounded-md border border-border/60 px-2 text-[10px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    Open
                  </Link>
                </div>
              ))}
              {schedule.length === 0 ? (
                <p className="py-6 text-center text-xs font-medium text-muted-foreground">
                  No upcoming events this week.
                </p>
              ) : null}
            </div>
          </section>

          {/* Quick Notes Link */}
          <section className="rounded-xl border border-border/60 bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="fileText" size={15} className="text-[#204BD8]" />
                <span className="text-xs font-bold text-foreground">Quick Notes</span>
              </div>
              <Link
                href="/notes"
                className="text-[11px] font-semibold text-muted-foreground hover:text-[#204BD8] transition-colors"
              >
                Open Notes Workspace →
              </Link>
            </div>
            {notes.length > 0 ? (
              <p className="mt-2 truncate text-xs text-muted-foreground">
                Latest: <span className="font-semibold text-foreground">{notes[0].title}</span> —{" "}
                {markdownToPlainText(notes[0].body) || "No preview"}
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
