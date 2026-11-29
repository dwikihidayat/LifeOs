"use client";

import * as React from "react";
import { useDashboard } from "@/components/dashboard/store";
import {
  NotificationToast,
  PageHeader,
  Progress,
  SectionTitle,
  inputClass,
} from "@/components/dashboard/ui";
import { Icon } from "@/components/dashboard/icons";
import { useCurrentDate } from "@/hooks/use-current-date";
import { weekDays } from "@/lib/dashboard-data";
import { getWeekDateKeys } from "@/lib/date";
import { formatPercent } from "@/lib/format";
import { DotMatrix } from "@/components/dashboard/flux-charts";
import { FluxButton, FluxCard, FluxStatBlock } from "@/components/dashboard/flux";

export default function HabitsPage() {
  const { habits, todayIndex, toggleHabit, addHabit } = useDashboard();
  const today = useCurrentDate();
  const [newHabit, setNewHabit] = React.useState("");
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  // Mobile view mode: "today" (fast mobile check-in) vs "week" (full matrix)
  const [mobileView, setMobileView] = React.useState<"today" | "week">("today");

  const heatmapData = React.useMemo(() => {
    if (!today) return [];
    return getWeekDateKeys(today).map((dateStr, idx) => {
      const count = habits.filter((h) => h.days[idx]).length;
      return { date: dateStr, count, max: Math.max(1, habits.length) };
    });
  }, [today, habits]);

  const totalCheckins = habits.reduce(
    (total, habit) => total + habit.days.filter(Boolean).length,
    0,
  );
  const totalPossible = habits.length * 7;
  const weekPercent = totalPossible
    ? Math.round((totalCheckins / totalPossible) * 100)
    : 0;
  const todayDone = habits.filter((habit) => habit.days[todayIndex]).length;
  const todayPercent = habits.length
    ? Math.round((todayDone / habits.length) * 100)
    : null;
  const bestStreak = habits.reduce(
    (best, habit) => Math.max(best, habit.streak),
    0,
  );
  const bestHabit = habits.reduce(
    (best, habit) => (habit.streak > best.streak ? habit : best),
    habits[0],
  );

  function submitHabit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newHabit.trim()) return;
    const name = newHabit.trim();
    addHabit(name);
    setNewHabit("");
    setToastMessage(`Habit "${name}" created.`);
  }

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Kebiasaan"
        accent=""
        description="Build daily momentum with small, repeatable actions that shape your lifestyle."
      >
        <FluxButton
          variant="secondary"
          type="button"
          onClick={() =>
            document
              .getElementById("habit-grid")
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
          className="inline-flex items-center gap-1.5 border border-border bg-card/60 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted hover:border-foreground/30 transition-colors shadow-xs rounded-lg"
        >
          <Icon name="habits" size={14} />
          <span>Kebiasaan hari ini</span>
        </FluxButton>
      </PageHeader>

      {/* Habit Statistics (Open KPI Summary Bar) */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Hari ini" icon="checkCircle" className="min-h-40">
          <FluxStatBlock label="Selesai" value={todayPercent == null ? "-" : todayPercent} unit={todayPercent == null ? undefined : "%"} />
        </FluxCard>
        <FluxCard title="Konsistensi" icon="activity" className="min-h-40">
          <FluxStatBlock label="Minggu ini" value={weekPercent} unit="%" />
        </FluxCard>
        <FluxCard title="Streak" icon="flame" tone="dark" className="min-h-40">
          <FluxStatBlock label="Terpanjang" value={bestStreak} unit="hari" tone="dark" />
        </FluxCard>
        <FluxCard title="Check-in" icon="star" className="min-h-40">
          <FluxStatBlock label="Minggu ini" value={totalCheckins} unit="kali" />
        </FluxCard>
      </section>

      <div className="grid gap-4 sm:gap-5 xl:grid-cols-12">
        {/* Main Habit Matrix (8 cols) */}
        <section
          id="habit-grid"
          className="scroll-mt-24 border border-border/60 bg-card/90 p-3.5 sm:p-5 md:p-6 shadow-xs xl:col-span-8 rounded-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <SectionTitle
              title="Habit Matrix"
              action={`${todayDone}/${habits.length} done today`}
              onAction={() => undefined}
            />

            {/* Mobile View Toggle Switch */}
            <div className="flex sm:hidden items-center border border-border/70 rounded-lg p-0.5 bg-muted/40 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setMobileView("today")}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  mobileView === "today"
                    ? "bg-[#204BD8] text-white shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Today&apos;s View
              </button>
              <button
                type="button"
                onClick={() => setMobileView("week")}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  mobileView === "week"
                    ? "bg-[#204BD8] text-white shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Full Week
              </button>
            </div>
          </div>

          <form onSubmit={submitHabit} className="mb-4 flex gap-2">
            <input
              value={newHabit}
              onChange={(event) => setNewHabit(event.target.value)}
              placeholder="Create a new habit to track..."
              aria-label="New habit name"
              className={`${inputClass} flex-1 text-xs`}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#204BD8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#204BD8]/90 transition-colors shadow-xs shrink-0"
            >
              <Icon name="plus" size={13} />
              <span>Add</span>
            </button>
          </form>

          {/* MOBILE ONLY: Quick Today Check-in View */}
          <div className={`space-y-2 sm:hidden ${mobileView === "today" ? "block" : "hidden"}`}>
            {habits.map((habit) => {
              const isDone = habit.days[todayIndex];
              return (
                <div
                  key={`mobile-${habit.id}`}
                  onClick={() => toggleHabit(habit.id, todayIndex)}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer active:scale-[0.99] ${
                    isDone
                      ? "border-[#20D646]/40 bg-[#20D646]/5"
                      : "border-border/60 bg-card hover:bg-muted/40"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-bold truncate ${isDone ? "text-foreground line-through opacity-70" : "text-foreground"}`}>
                      {habit.name}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1 font-semibold text-muted-foreground">
                        <Icon name="flame" size={10} />
                        {habit.streak}d streak
                      </span>
                      <span>•</span>
                      <span className="tabular-nums font-semibold">
                        {habit.days.filter(Boolean).length}/7 this week
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Toggle ${habit.name}`}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all ${
                      isDone
                        ? "border-[#20D646] bg-[#20D646] text-white shadow-xs"
                        : "border-[#204BD8]/40 bg-[#204BD8]/5 text-muted-foreground"
                    }`}
                  >
                    {isDone ? (
                      <Icon name="check" size={14} strokeWidth={2.5} />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-[#204BD8]" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* WEEKLY MATRIX: Desktop & Mobile "Week" Toggle */}
          <div className={`overflow-x-auto ${mobileView === "week" ? "block" : "hidden sm:block"}`}>
            <div className="min-w-[480px] sm:min-w-[560px]">
              <div className="grid grid-cols-[minmax(130px,1fr)_repeat(7,36px)] sm:grid-cols-[minmax(160px,1fr)_repeat(7,40px)] items-center gap-1.5 sm:gap-2">
                <div className="sticky left-0 z-10 bg-card py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Habit Name
                </div>
                {weekDays.map((day, index) => (
                  <div
                    key={day}
                    className={`text-center text-[10px] sm:text-xs font-bold uppercase tracking-wider ${
                      index === todayIndex
                        ? "text-[#204BD8] border-b-2 border-[#204BD8] pb-0.5"
                        : "text-muted-foreground/70"
                    }`}
                  >
                    {day}
                  </div>
                ))}

                {habits.map((habit) => (
                  <React.Fragment key={habit.id}>
                    <div className="sticky left-0 z-10 flex items-center gap-2 border border-border/50 bg-card px-2.5 py-2 sm:px-3 sm:py-2.5 rounded-lg shadow-xs">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-foreground">
                          {habit.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-muted-foreground">
                          <span>{habit.streak}d streak</span>
                        </p>
                      </div>
                      <span className="text-[11px] sm:text-xs font-bold tabular-nums text-muted-foreground">
                        {habit.days.filter(Boolean).length}/7
                      </span>
                    </div>
                    {habit.days.map((done, dayIndex) => (
                      <button
                        key={`${habit.id}-${dayIndex}`}
                        type="button"
                        onClick={() => toggleHabit(habit.id, dayIndex)}
                        aria-label={`${done ? "Undo" : "Check in"} ${habit.name} on ${weekDays[dayIndex]}`}
                        className={`mx-auto flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center border transition-all rounded-lg active:scale-95 ${
                          done
                            ? "border-[#20D646] bg-[#20D646] text-white shadow-xs"
                            : dayIndex === todayIndex
                              ? "border-[#204BD8]/50 bg-[#204BD8]/5 hover:bg-[#204BD8]/10 hover:border-[#204BD8] text-muted-foreground/30 hover:text-[#204BD8]"
                              : "border-border/60 bg-card hover:bg-muted text-transparent"
                        }`}
                      >
                        {done ? <Icon name="check" size={12} strokeWidth={2.5} /> : null}
                      </button>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 sm:mt-5 flex items-center gap-3 border border-border/50 bg-muted/30 p-2.5 sm:p-3 rounded-lg">
            <Progress value={weekPercent} className="flex-1" barClassName="bg-[#20D646]" />
            <span className="shrink-0 text-xs font-bold text-foreground">
              {weekPercent}% Target
            </span>
          </div>
        </section>

        {/* Sidebar Insights (4 cols) */}
        <aside className="space-y-4 xl:col-span-4">
          <section className="border border-border/60 bg-card/90 p-4 sm:p-5 shadow-xs rounded-2xl">
            <SectionTitle title="Weekly Heatmap" />
            <div className="overflow-x-auto">
              <DotMatrix
                columns={16}
                data={heatmapData.map((item) => ({
                  date: item.date,
                  value: item.count,
                }))}
              />
            </div>
          </section>

          <section className="border border-border/60 bg-card/90 p-4 sm:p-5 shadow-xs rounded-2xl">
            <SectionTitle title="Today's Momentum" />
            <div className="flex items-center gap-3 sm:gap-4 border border-border/50 bg-muted/30 p-3 sm:p-4 rounded-xl">
              <div className="flex flex-col items-center justify-center bg-card p-2 sm:p-3 border border-border/60 shrink-0 text-center min-w-14 sm:min-w-16 rounded-lg">
                <span className={`text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight ${todayPercent && todayPercent > 0 ? "text-foreground" : "text-muted-foreground"}`}>
                  {todayPercent == null ? "-" : formatPercent(todayPercent)}
                </span>
                <span className="text-[9px] sm:text-[10px] font-semibold text-muted-foreground uppercase">Done</span>
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">
                  {todayDone} of {habits.length} habits completed
                </p>
                <p className="mt-0.5 sm:mt-1 text-[11px] text-muted-foreground leading-relaxed">
                  Focus on steady consistency rather than perfection.
                </p>
              </div>
            </div>

            <div className="mt-3 sm:mt-4 space-y-1.5 sm:space-y-2">
              {habits.slice(0, 4).map((habit) => (
                <div
                  key={habit.id}
                  className="flex items-center justify-between gap-2 border border-border/50 p-2 sm:p-2.5 hover:bg-muted/30 transition-colors rounded-lg"
                >
                  <span className="truncate text-xs font-semibold text-foreground">
                    {habit.name}
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold tabular-nums text-muted-foreground">
                    {habit.days.filter(Boolean).length}/7 days
                  </span>
                </div>
              ))}
            </div>
          </section>

          {bestHabit ? (
            <section className="glass-surface border border-border/60 p-4 sm:p-5 shadow-xs rounded-2xl">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Top Performing Rhythm
              </p>
              <h3 className="mt-1 font-serif italic text-base sm:text-lg font-medium text-foreground">
                &ldquo;{bestHabit.name}&rdquo;
              </h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                You have maintained a <strong className="font-bold text-foreground">{bestHabit.streak} days</strong> continuous streak with this habit.
              </p>
            </section>
          ) : null}
        </aside>
      </div>

      <NotificationToast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
