"use client";

import * as React from "react";
import {
  NotificationToast,
  PageHeader,
  Progress,
  SectionTitle,
  inputClass,
} from "@/components/dashboard/ui";
import { Icon } from "@/components/dashboard/icons";
import { useDashboard } from "@/components/dashboard/store";
import { localDateKey, useCurrentDate } from "@/hooks/use-current-date";
import { FluxButton, FluxCard, FluxStatBlock } from "@/components/dashboard/flux";
import { ThickProgressList } from "@/components/dashboard/flux-charts";

const activityLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const moods = ["Calm", "Good", "Tired", "Energized", "Low"];

export default function HealthPage() {
  const { healthLogs, saveHealthLog, workouts, addWorkout, toggleWorkout, completeWorkouts } =
    useDashboard();
  const today = useCurrentDate();
  const todayKey = today ? localDateKey(today) : null;
  const todayLog = todayKey
    ? healthLogs.find((log) => log.log_date === todayKey)
    : undefined;
  const todayWorkouts = todayKey
    ? workouts.filter((workout) => workout.workout_date === todayKey)
    : [];
  const [waterOverride, setWaterOverride] = React.useState<number | null>(null);
  const water = waterOverride ?? todayLog?.water_glasses ?? 0;
  const [moodOverride, setMoodOverride] = React.useState<string | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const mood = moodOverride ?? todayLog?.mood ?? null;
  const logged = Boolean(todayLog);
  const [workoutTitle, setWorkoutTitle] = React.useState("");
  const [workoutDetail, setWorkoutDetail] = React.useState("");
  const [workoutMinutes, setWorkoutMinutes] = React.useState("");
  const [sleepHoursOverride, setSleepHoursOverride] = React.useState<string | null>(null);
  const sleepHours =
    sleepHoursOverride ??
    (todayLog?.sleep_minutes == null
      ? ""
      : String((todayLog.sleep_minutes / 60).toFixed(1)));
  const [stepsOverride, setStepsOverride] = React.useState<string | null>(null);
  const steps = stepsOverride ?? todayLog?.steps?.toString() ?? "";

  const startOfWeek = today
    ? new Date(today.getFullYear(), today.getMonth(), today.getDate())
    : null;
  startOfWeek?.setDate(
    startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7),
  );
  const activity = activityLabels.map((_, index) => {
    if (!startOfWeek) return 0;
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + index);
    const key = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
    return workouts
      .filter((workout) => workout.workout_date === key && workout.is_done)
      .reduce((total, workout) => total + (workout.duration_minutes ?? 0), 0);
  });
  const maxActivity = Math.max(...activity, 1);
  const totalActivity = activity.reduce((total, minutes) => total + minutes, 0);
  const bestActivityDay =
    totalActivity > 0 ? activity.indexOf(maxActivity) : -1;
  const waterPercent = Math.round((water / 8) * 100);
  const workoutsDone = todayWorkouts.filter((workout) => workout.is_done).length;

  function submitWorkout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!workoutTitle.trim()) return;
    const duration = Number(workoutMinutes);
    addWorkout({
      title: workoutTitle.trim(),
      detail: workoutDetail.trim(),
      durationMinutes:
        workoutMinutes && Number.isFinite(duration) && duration > 0
          ? duration
          : undefined,
    });
    setWorkoutTitle("");
    setWorkoutDetail("");
    setWorkoutMinutes("");
    setToastMessage(`Workout "${workoutTitle.trim()}" added successfully.`);
  }

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Kesehatan & Kebugaran"
        accent=""
        description="Pantau aktivitas fisik, tidur, air, latihan, dan pola suasana hati harian."
      >
        <FluxButton
          variant="secondary"
          type="button"
          onClick={() => {
            setWaterOverride(8);
            setToastMessage("Asupan air disetel 8 dari 8 gelas.");
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/60 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted hover:border-foreground/30 transition-colors shadow-xs"
        >
          <Icon name="droplets" size={14} />
          <span>Isi penuh (8/8)</span>
        </FluxButton>
        <FluxButton
          variant="lime"
          onClick={() => {
            saveHealthLog({
              waterGlasses: water,
              mood,
              sleepMinutes: sleepHours ? Math.round(Number(sleepHours) * 60) : null,
              steps: steps ? Number(steps) : null,
              note: todayLog?.note,
            });
            setToastMessage("Log kesehatan hari ini tersimpan.");
          }}
        >
          <Icon name="save" size={14} />
          <span>{logged ? "Sudah dicatat" : "Simpan log kesehatan"}</span>
        </FluxButton>
      </PageHeader>

      {/* Health Metrics (Open KPI Summary Bar) */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Tidur" icon="clock" tone="dark" className="min-h-44">
          <FluxStatBlock label="Hari ini" value={sleepHours ? Number(sleepHours).toFixed(1) : "-"} unit={sleepHours ? "jam" : undefined} tone="dark" />
        </FluxCard>
        <FluxCard title="Air" icon="droplets" className="min-h-44">
          <FluxStatBlock label="Asupan" value={`${water}/8`} unit="gelas" />
        </FluxCard>
        <FluxCard title="Langkah" icon="activity" className="min-h-44">
          <FluxStatBlock label="Hari ini" value={steps ? Number(steps).toLocaleString("id-ID") : "-"} unit={steps ? "langkah" : undefined} />
        </FluxCard>
        <FluxCard title="Mood" icon="health" className="min-h-44">
          <FluxStatBlock label={mood ? "Catatan hari ini" : "Belum ada log"} value={mood ?? "-"} />
        </FluxCard>
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Activity & Workouts (8 cols) */}
        <section className="border border-border/60 bg-card/90 p-5 sm:p-6 shadow-xs xl:col-span-8 rounded-2xl">
          <SectionTitle
            title="Activity Minutes"
            action={`${workoutsDone}/${todayWorkouts.length} workouts completed`}
            onAction={completeWorkouts}
          />
          <ThickProgressList
            data={[
              { label: "Aktivitas minggu ini", value: maxActivity > 0 ? Math.min(100, Math.round((totalActivity / (maxActivity * 7)) * 100)) : null, detail: totalActivity + " menit" },
              { label: "Hari terbaik", value: bestActivityDay >= 0 ? Math.round((activity[bestActivityDay] / maxActivity) * 100) : null, detail: bestActivityDay >= 0 ? activityLabels[bestActivityDay] : "Belum ada" },
            ]}
          />

          <div className="mt-3 flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>This Week Total: <strong className="font-bold text-foreground">{totalActivity} min</strong></span>
            <span>Best Day: <strong className="font-bold text-foreground">{bestActivityDay >= 0 ? activityLabels[bestActivityDay] : "—"}</strong></span>
          </div>

          <div className="mt-6">
            <SectionTitle title="Today's Exercises" />
            <form onSubmit={submitWorkout} className="mb-3 grid gap-2 sm:grid-cols-[1fr_1fr_90px_auto]">
              <input
                value={workoutTitle}
                onChange={(event) => setWorkoutTitle(event.target.value)}
                placeholder="Nama latihan"
                aria-label="Workout title"
                className={inputClass}
              />
              <input
                value={workoutMinutes}
                onChange={(event) => setWorkoutMinutes(event.target.value)}
                type="number"
                min="1"
                placeholder="Menit"
                aria-label="Duration"
                className={inputClass}
              />
              <input
                value={workoutDetail}
                onChange={(event) => setWorkoutDetail(event.target.value)}
                placeholder="Catatan"
                aria-label="Details"
                className={inputClass}
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
              >
                <Icon name="plus" size={14} />
                <span>Add</span>
              </button>
            </form>

            <div className="space-y-2">
              {todayWorkouts.map((workout) => (
                <button
                  key={workout.id}
                  type="button"
                  onClick={() => toggleWorkout(workout.id)}
                  className={`flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition-colors ${
                    workout.is_done
                      ? "border-border/60 bg-muted/30"
                      : "border-border/80 bg-card hover:border-foreground/30"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      workout.is_done
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted-foreground/40 bg-background"
                    }`}
                  >
                    {workout.is_done ? <Icon name="check" size={12} strokeWidth={2.5} /> : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-bold leading-none ${
                        workout.is_done
                          ? "text-muted-foreground line-through font-normal"
                          : "text-foreground"
                      }`}
                    >
                      {workout.title}
                    </p>
                    {workout.detail ? (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {workout.detail}
                      </p>
                    ) : null}
                  </div>
                  {workout.duration_minutes ? (
                    <span className="text-xs font-bold text-muted-foreground">
                      {workout.duration_minutes} min
                    </span>
                  ) : null}
                </button>
              ))}
              {todayWorkouts.length === 0 ? (
                <div className="border border-border/50 rounded-xl p-6 text-center text-xs font-medium text-muted-foreground">
                  Belum ada latihan hari ini. Tambahkan latihan di atas.
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* Water & Mood Tracking Sidebar (4 cols) */}
        <aside className="space-y-4 xl:col-span-4">
          <section className="border border-border/60 bg-card/90 p-5 shadow-xs rounded-2xl">
            <SectionTitle title="Water Intake" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 8 }, (_, index) => {
                const filled = index < water;
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() =>
                      setWaterOverride(index + 1 === water ? index : index + 1)
                    }
                    aria-label={`Set water to ${index + 1} glasses`}
                    className={`flex h-10 w-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                      filled
                        ? "border-[#204BD8] bg-[#204BD8] text-white shadow-xs"
                        : "border-border bg-card text-muted-foreground hover:bg-muted hover:border-foreground/30"
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <Progress value={waterPercent} className="flex-1" />
              <span className="text-xs font-bold text-foreground">
                {waterPercent}%
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/50 pt-3">
              <div>
                <label htmlFor="sleep-hours" className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Sleep Hours
                </label>
                <input
                  id="sleep-hours"
                  type="number"
                  min="0"
                  max="24"
                  step="0.1"
                  value={sleepHours}
                  onChange={(event) =>
                    setSleepHoursOverride(event.target.value)
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="steps-today" className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Steps
                </label>
                <input
                  id="steps-today"
                  type="number"
                  min="0"
                  step="1"
                  value={steps}
                  onChange={(event) => setStepsOverride(event.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="border border-border/60 bg-card/90 p-5 shadow-xs rounded-2xl">
            <SectionTitle title="Current Mood" />
            <div className="grid grid-cols-2 gap-2 mt-2">
              {moods.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMoodOverride(item)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition-all ${
                    mood === item
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-card/60 text-muted-foreground hover:text-foreground hover:bg-muted hover:border-foreground/30"
                  }`}
                >
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>

      <NotificationToast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
