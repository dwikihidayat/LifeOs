"use client";

import * as React from "react";
import {
  Button,
  ConfirmModal,
  Modal,
  NotificationToast,
  PageHeader,
  SectionTitle,
  inputClass,
} from "@/components/dashboard/ui";
import { Icon } from "@/components/dashboard/icons";
import { useCurrentDate } from "@/hooks/use-current-date";
import type { ToneKey } from "@/lib/dashboard-data";
import { useDashboard } from "@/components/dashboard/store";
import { FluxCard, FluxStatBlock } from "@/components/dashboard/flux";

const weekdayLabels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function parseEventDetails(title: string) {
  if (title.startsWith("[") && title.includes("]")) {
    const end = title.indexOf("]");
    return {
      tag: title.slice(1, end),
      cleanTitle: title.slice(end + 1).trim(),
      isMilestone: true,
    };
  }
  return {
    tag: null,
    cleanTitle: title,
    isMilestone: false,
  };
}

function toDateInputValue(year: number, monthIndex: number, day: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function CalendarPage() {
  const { calendarEvents, addCalendarEvent, deleteCalendarEvent } = useDashboard();
  const today = useCurrentDate();
  const [monthOffset, setMonthOffset] = React.useState(0);
  const [selectedDay, setSelectedDay] = React.useState<number | null>(null);
  const [addOpen, setAddOpen] = React.useState(false);
  const [eventToDelete, setEventToDelete] = React.useState<{ id: string; title: string } | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState("");
  const [time, setTime] = React.useState("09:00");
  const [eventDate, setEventDate] = React.useState("");
  const [tone, setTone] = React.useState<ToneKey>("lime");

  if (!today) {
    return (
      <div className="py-20 text-center text-xs font-semibold text-muted-foreground animate-pulse">
        Loading calendar...
      </div>
    );
  }

  const activeDay = selectedDay ?? today.getDate();
  const base = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const year = base.getFullYear();
  const month = base.getMonth();
  const monthLabel = base.toLocaleString("id-ID", {
    month: "long",
    year: "numeric",
  });
  const monthShort = base.toLocaleString("id-ID", { month: "short" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells: (number | null)[] = [
    ...Array.from({ length: startDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const monthEvents = calendarEvents.filter(
    (event) => event.month === month && event.year === year,
  );
  const selectedEvents = monthEvents.filter((event) => event.day === activeDay);
  const isCurrentMonth = monthOffset === 0;
  const isToday = (value: number) => isCurrentMonth && value === today.getDate();

  const busyDays = new Set(monthEvents.map((event) => event.day)).size;
  const upcoming = monthEvents
    .filter((event) => (isCurrentMonth ? event.day >= today.getDate() : true))
    .slice(0, 5);

  const selectedDate = new Date(year, month, activeDay);
  const selectedLabel = selectedDate.toLocaleDateString("id-ID", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  function changeMonth(direction: number) {
    setMonthOffset((current) => current + direction);
    setSelectedDay(1);
  }

  function jumpToToday() {
    if (!today) return;
    setMonthOffset(0);
    setSelectedDay(today.getDate());
  }

  function submitEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!today) return;
    const clean = title.trim();
    if (!clean || !eventDate) return;
    const [targetYear, targetMonth, targetDay] = eventDate
      .split("-")
      .map(Number);
    if (!targetYear || !targetMonth || !targetDay) return;

    addCalendarEvent({
      title: clean,
      date: eventDate,
      time,
      tone,
    });

    const target = new Date(targetYear, targetMonth - 1, 1);
    const baseMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    setMonthOffset(
      (target.getFullYear() - baseMonth.getFullYear()) * 12 +
        (target.getMonth() - baseMonth.getMonth()),
    );
    setSelectedDay(targetDay);
    setTitle("");
    setTime("09:00");
    setEventDate(toDateInputValue(today.getFullYear(), today.getMonth(), today.getDate()));
    setTone("lime");
    setAddOpen(false);
    setToastMessage(`Event "${clean}" scheduled successfully.`);
  }

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Kalender"
        accent=""
        description="Visualize your month, schedule focus blocks, and coordinate upcoming deadlines."
      >
        <Button
          variant="secondary"
          size="md"
          onClick={jumpToToday}
        >
          <Icon name="calendar" size={14} />
          <span>Jump to Today</span>
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setEventDate(toDateInputValue(year, month, activeDay));
            setAddOpen(true);
          }}
        >
          <Icon name="plus" size={14} />
          <span>Add Event</span>
        </Button>
      </PageHeader>

      {/* Calendar Metrics (Open KPI Summary Bar) */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Bulan ini" icon="calendar" className="min-h-40">
          <FluxStatBlock label={monthShort} value={monthEvents.length} unit="acara" />
        </FluxCard>
        <FluxCard title="Hari aktif" icon="activity" className="min-h-40">
          <FluxStatBlock label="Berkegiatan" value={busyDays} unit="hari" />
        </FluxCard>
        <FluxCard title="Tanggal dipilih" icon="star" className="min-h-40">
          <FluxStatBlock label={selectedLabel} value={activeDay} unit="hari" />
        </FluxCard>
        <FluxCard title="Berikutnya" icon="clock" tone="dark" className="min-h-40">
          <FluxStatBlock label={upcoming[0]?.title ? parseEventDetails(upcoming[0].title).cleanTitle : "Belum ada"} value={upcoming[0]?.time ?? "-"} tone="dark" />
        </FluxCard>
      </section>

      {/* Main Grid: Calendar View + Selected Day Panel */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* Main Calendar Grid (8 cols) */}
        <section className="border border-border/60 bg-card/90 p-5 sm:p-6 shadow-xs xl:col-span-8 rounded-2xl">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-border/50 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Calendar View
              </p>
              <h2 className="mt-0.5 text-lg font-bold tracking-tight text-foreground">
                {monthLabel}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-border/60 bg-card/60 px-2.5 text-xs font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <Icon name="chevronLeft" size={13} />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={jumpToToday}
                className="hidden rounded-lg border border-border/60 bg-card/60 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted sm:inline-flex"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-border/60 bg-card/60 px-2.5 text-xs font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <span>Next</span>
                <Icon name="chevronRight" size={13} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {weekdayLabels.map((label) => (
              <div
                key={label}
                className="pb-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
              >
                {label}
              </div>
            ))}
            {cells.map((value, index) => {
              if (value === null) {
                return <div key={`empty-${index}`} />;
              }
              const dayEvents = monthEvents.filter(
                (event) => event.day === value,
              );
              const active = activeDay === value;
              const isTodayDate = isToday(value);
              const firstEvent = dayEvents[0];
              const parsedFirst = firstEvent ? parseEventDetails(firstEvent.title) : null;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSelectedDay(value)}
                  aria-label={`Select ${monthLabel} day ${value}`}
                  className={`relative flex min-h-[52px] flex-col items-start rounded-lg border p-1 text-left transition-all sm:min-h-[80px] sm:p-2 ${
                    active
                      ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                      : isTodayDate
                        ? "border-[var(--lime)] bg-[var(--lime)]"
                        : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <span
                    className={`text-xs font-bold leading-none ${
                      isTodayDate
                        ? "flex h-6 w-6 items-center justify-center rounded-full bg-[var(--lime)] text-[var(--lime-ink)] font-bold"
                        : active
                          ? "text-[#204BD8] font-extrabold"
                          : "text-foreground"
                    }`}
                  >
                    {value}
                  </span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {dayEvents.slice(0, 3).map((event) => {
                      const isMilestone = event.title.startsWith("[");
                      return (
                        <span
                          key={event.id}
                          title={event.title}
                          className={`h-1.5 w-1.5 rounded-full ${isMilestone ? "bg-[#F25334]" : "bg-[#204BD8]"}`}
                        />
                      );
                    })}
                  </div>
                  {parsedFirst ? (
                    <span className="mt-auto hidden truncate text-[10px] font-medium text-muted-foreground sm:block max-w-full">
                      {parsedFirst.tag === "Project Due"
                        ? `🎯 Due: ${parsedFirst.cleanTitle}`
                        : parsedFirst.isMilestone
                          ? `🚩 ${parsedFirst.cleanTitle}`
                          : parsedFirst.cleanTitle}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day & Upcoming Sidebar (4 cols) */}
        <aside className="space-y-5 xl:col-span-4">
          <section className="border border-border/60 bg-card/90 p-5 shadow-xs rounded-2xl">
            <SectionTitle
              title={selectedLabel}
              action="Add Event"
              onAction={() => {
                setEventDate(toDateInputValue(year, month, activeDay));
                setAddOpen(true);
              }}
              icon="plus"
            />
            <div className="space-y-2 mt-2">
              {selectedEvents.map((event) => {
                const { tag, cleanTitle, isMilestone } = parseEventDetails(event.title);
                return (
                  <div
                    key={event.id}
                    className="flex items-center gap-3 rounded-lg border border-border/50 p-2.5 hover:bg-muted/30 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isMilestone && tag ? (
                          <span
                            className={`rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                              tag === "Project Due"
                                ? "border-[#F25334]/40 bg-[#F25334]/10 text-[#F25334]"
                                : "border-[#204BD8]/40 bg-[#204BD8]/10 text-[#204BD8]"
                            }`}
                          >
                            {tag}
                          </span>
                        ) : null}
                        <p className="truncate text-xs font-bold text-foreground">
                          {cleanTitle}
                        </p>
                      </div>
                      <p className="text-[11px] font-medium text-muted-foreground mt-0.5">
                        {event.time} {isMilestone ? (tag === "Project Due" ? "· Project Deadline" : "· Project Milestone") : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${event.title}`}
                      onClick={() => setEventToDelete({ id: event.id, title: cleanTitle })}
                      className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[10px] font-bold text-muted-foreground hover:bg-[#F25334]/10 hover:text-[#F25334] transition-colors"
                    >
                      <Icon name="trash" size={11} />
                      <span>Delete</span>
                    </button>
                  </div>
                );
              })}
              {selectedEvents.length === 0 ? (
                <div className="rounded-lg border border-border/50 px-4 py-8 text-center text-xs font-medium text-muted-foreground">
                  No events scheduled for this day.
                </div>
              ) : null}
            </div>
          </section>

          <section className="border border-border/60 bg-card/90 p-5 shadow-xs rounded-2xl">
            <SectionTitle title="Upcoming" />
            <div className="space-y-2.5 mt-2">
              {upcoming.map((event) => {
                const { tag, cleanTitle, isMilestone } = parseEventDetails(event.title);
                return (
                  <div
                    key={event.id}
                    className="flex items-center gap-3 border-b border-border/50 pb-2.5 last:border-0 last:pb-0"
                  >
                    <div className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-md border border-border/60 bg-muted text-center">
                      <span className="text-[9px] font-bold uppercase text-muted-foreground">
                        {monthShort}
                      </span>
                      <span className="text-xs font-bold text-foreground leading-none">
                        {event.day}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isMilestone && tag ? (
                          <span
                            className={`rounded-md border border-dashed px-1 py-0.2 text-[8px] font-bold uppercase ${
                              tag === "Project Due"
                                ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                                : "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            }`}
                          >
                            {tag}
                          </span>
                        ) : null}
                        <p className="truncate text-xs font-bold text-foreground">
                          {cleanTitle}
                        </p>
                      </div>
                      <p className="text-[11px] font-medium text-muted-foreground mt-0.5">
                        {event.time} {isMilestone && tag === "Project Due" ? "· Deadline" : ""}
                      </p>
                    </div>
                  </div>
                );
              })}
              {upcoming.length === 0 ? (
                <p className="py-4 text-center text-xs font-medium text-muted-foreground">
                  No upcoming events in queue.
                </p>
              ) : null}
            </div>
          </section>
        </aside>
      </div>

      {/* Add Event Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Calendar Event">
        <form onSubmit={submitEvent} className="space-y-4">
          <div>
            <label
              htmlFor="event-title"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Event Title
            </label>
            <input
              id="event-title"
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g., Weekly Team Planning"
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="event-date"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Date
              </label>
              <input
                id="event-date"
                type="date"
                value={eventDate}
                onChange={(event) => setEventDate(event.target.value)}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label
                htmlFor="event-time"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Time
              </label>
              <input
                id="event-time"
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-dashed border-border/60">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg border border-dashed border-border px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
            >
              <Icon name="plus" size={14} />
              <span>Save Event</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Event Confirmation Modal */}
      <ConfirmModal
        open={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        onConfirm={() => {
          if (eventToDelete) {
            deleteCalendarEvent(eventToDelete.id);
            setToastMessage(`Removed event "${eventToDelete.title}" from calendar.`);
            setEventToDelete(null);
          }
        }}
        title="Delete Calendar Event"
        description={`Are you sure you want to delete "${eventToDelete?.title}"? This event will be removed from your timeline.`}
        confirmLabel="Delete Event"
        variant="danger"
        icon="trash"
      />

      <NotificationToast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
