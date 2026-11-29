"use client";

import * as React from "react";
import { useDashboard } from "@/components/dashboard/store";
import {
  Badge,
  ConfirmModal,
  EmptyState,
  NotificationToast,
  Progress,
  StatusBreakdown,
  inputClass,
  selectClass,
} from "@/components/dashboard/ui";
import { FluxCard, FluxButton, FluxStatBlock } from "@/components/dashboard/flux";
import { Icon } from "@/components/dashboard/icons";
import {
  type Priority,
  type Task,
  type TaskStatus,
} from "@/lib/dashboard-data";

const statusOrder: TaskStatus[] = ["todo", "doing", "done"];

const columns: {
  id: TaskStatus;
  title: string;
  label: string;
}[] = [
  {
    id: "todo",
    title: "To Do",
    label: "Pending",
  },
  {
    id: "doing",
    title: "In Progress",
    label: "Active",
  },
  {
    id: "done",
    title: "Completed",
    label: "Finished",
  },
];

export default function TasksPage() {
  const {
    tasks,
    addTask,
    toggleTask,
    setTaskStatus,
    deleteTask,
    toggleFocus,
  } = useDashboard();
  const [query, setQuery] = React.useState("");
  const [priority, setPriority] = React.useState<Priority | "All">("All");
  const [focusOnly, setFocusOnly] = React.useState(false);
  const [mobileTab, setMobileTab] = React.useState<TaskStatus | "all">("all");
  const [newTitle, setNewTitle] = React.useState("");
  const [newPriority, setNewPriority] = React.useState<Priority>("Medium");

  // Confirmation & Toast Modal states
  const [clearConfirmOpen, setClearConfirmOpen] = React.useState(false);
  const [taskToDelete, setTaskToDelete] = React.useState<Task | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const filtered = tasks.filter((task) => {
    const matchesQuery = task.title
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchesPriority = priority === "All" || task.priority === priority;
    const matchesFocus = !focusOnly || task.focus;
    return matchesQuery && matchesPriority && matchesFocus;
  });

  const done = tasks.filter((task) => task.status === "done").length;
  const active = tasks.filter((task) => task.status !== "done").length;
  const focused = tasks.filter((task) => task.focus).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  function submitNewTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = newTitle.trim();
    if (!clean) return;
    addTask({
      title: clean,
      project: "Inbox",
      priority: newPriority,
      due: "Today",
      status: "todo",
    });
    setToastMessage(`Task "${clean}" added successfully.`);
    setNewTitle("");
    setNewPriority("Medium");
  }

  function clearDone() {
    const completedTasks = tasks.filter((task) => task.status === "done");
    completedTasks.forEach((task) => deleteTask(task.id));
    setToastMessage(`${completedTasks.length} completed tasks cleared.`);
  }

  return (
    <div className="w-full space-y-4 font-sans">
      {/* ============================================================ */}
      {/* HEADER: Title & Quick Actions                                */}
      {/* ============================================================ */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[36px] font-semibold leading-[1.02] tracking-[-0.035em] text-[var(--foreground)] sm:text-[40px]">
            Tugas
          </h1>
          <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
            Organize, prioritize, and track all your active work items in one clean view.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <FluxButton
            variant="secondary"
            onClick={() => setClearConfirmOpen(true)}
          >
            <Icon name="checkAll" size={14} />
            <span>Bersihkan selesai</span>
          </FluxButton>
        </div>
      </header>

      {/* ============================================================ */}
      {/* KPI SUMMARY BAR (Open Layout, Kurangi Kotak)                  */}
      {/* ============================================================ */}
      <StatusBreakdown
        todo={tasks.filter((task) => task.status === "todo").length}
        inProgress={tasks.filter((task) => task.status === "doing").length}
        completed={done}
        onSelect={(status) => setMobileTab(status)}
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Total tugas" icon="tasks" className="min-h-40">
          <FluxStatBlock label="Semua item" value={tasks.length} unit="tugas" />
        </FluxCard>
        <FluxCard title="Aktif" icon="clock" className="min-h-40">
          <FluxStatBlock label="Belum selesai" value={active} unit="tugas" />
        </FluxCard>
        <FluxCard title="Selesai" icon="checkCircle" className="min-h-40">
          <FluxStatBlock label="Progres" value={tasks.length ? percent : "-"} unit={tasks.length ? "%" : undefined} />
        </FluxCard>
        <FluxCard title="Prioritas" icon="star" tone="dark" className="min-h-40">
          <FluxStatBlock label="Hari ini" value={focused} unit="tugas" tone="dark" />
        </FluxCard>
      </section>

      {/* ============================================================ */}
      {/* TOOLBAR: Quick Add Inline & Filters                           */}
      {/* ============================================================ */}
      <FluxCard title="Tambahkan dan filter" icon="tasks" className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form
            onSubmit={submitNewTask}
            className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row"
          >
            <input
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder="Tambah tugas baru..."
              aria-label="New task title"
              className={`${inputClass} flex-1`}
            />
            <select
              value={newPriority}
              onChange={(event) =>
                setNewPriority(event.target.value as Priority)
              }
              aria-label="New task priority"
              className={`${selectClass} sm:w-32 font-medium`}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <FluxButton variant="lime" type="submit" className="shrink-0">
              <Icon name="plus" size={14} />
              <span>Add</span>
            </FluxButton>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Icon
                name="search"
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search..."
                aria-label="Search tasks"
                className="h-9 w-28 rounded-lg border border-border/60 bg-background/60 pl-8 pr-2 text-xs font-medium text-foreground outline-none transition-colors focus:border-[#204BD8] sm:w-36"
              />
            </div>
            <select
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as Priority | "All")
              }
              aria-label="Filter by priority"
              className="h-9 rounded-lg border border-border/60 bg-background/60 px-2.5 text-xs font-medium text-foreground outline-none transition-colors focus:border-[#204BD8]"
            >
              <option value="All">Semua prioritas</option>
              <option value="High">Tinggi</option>
              <option value="Medium">Sedang</option>
              <option value="Low">Rendah</option>
            </select>
            <button
              type="button"
              onClick={() => setFocusOnly((val) => !val)}
              className={`flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                focusOnly
                  ? "border-[#204BD8] bg-[#204BD8] text-white shadow-xs"
                  : "border-border/70 bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon
                name="star"
                size={13}
                className={focusOnly ? "fill-white text-white" : ""}
              />
              <span>Prioritas hari ini</span>
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3 flex items-center gap-3 border-t border-border/40 pt-3">
          <Progress value={percent} className="flex-1" barClassName="bg-[#20D646]" />
          <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
            {tasks.length === 0 ? "Belum ada data" : `${done} dari ${tasks.length} selesai`}
          </span>
        </div>
      </FluxCard>

      {/* ============================================================ */}
      {/* KANBAN BOARD LAYOUT (Responsive Mobile Column Tabs)          */}
      {/* ============================================================ */}
      {/* Mobile Column Switcher (Visible only on mobile) */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 md:hidden">
        {(["all", "todo", "doing", "done"] as const).map((tabId) => {
          const count =
            tabId === "all"
              ? filtered.length
              : filtered.filter((t) => t.status === tabId).length;
          const label =
            tabId === "all"
              ? `All (${count})`
              : tabId === "todo"
                ? `To Do (${count})`
                : tabId === "doing"
                  ? `In Progress (${count})`
                  : `Completed (${count})`;
          const active = mobileTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => setMobileTab(tabId)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#204BD8] text-white shadow-xs"
                  : "border border-border/70 bg-card/80 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {columns.map((column) => {
          const columnTasks = filtered.filter(
            (task) => task.status === column.id,
          );
          return (
            <div
              key={column.id}
              className={`flex flex-col rounded-[24px] bg-[var(--surface-muted)] p-4 ${
                mobileTab !== "all" && mobileTab !== column.id ? "hidden md:flex" : "flex"
              }`}
            >
              <div className="mb-3 flex items-center justify-between pb-2.5">
                <div className="flex items-center gap-2">
                  <h3 className="text-[13px] font-semibold text-[var(--foreground)]">
                    {column.title}
                  </h3>
                </div>
                <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-[var(--lime)] px-2 text-[12px] font-semibold tabular-nums text-[var(--lime-ink)]">
                  {columnTasks.length}
                </span>
              </div>

              <div className="space-y-2.5 flex-1">
                {columnTasks.map((task) => {
                  const indexInOrder = statusOrder.indexOf(task.status);
                  const isDone = task.status === "done";
                  return (
                    <article
                      key={task.id}
                      className="rounded-[20px] bg-[var(--surface)] p-4 transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleTask(task.id)}
                          aria-label={
                            isDone
                              ? `Undo ${task.title}`
                              : `Complete ${task.title}`
                          }
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                            isDone
                              ? "border-[#20D646] bg-[#20D646] text-white"
                              : "border-muted-foreground/40 bg-background hover:border-[#204BD8]"
                          }`}
                        >
                          {isDone ? (
                            <Icon name="check" size={10} strokeWidth={2.5} />
                          ) : null}
                        </button>
                        <p
                          className={`min-w-0 flex-1 text-xs font-semibold leading-snug ${
                            isDone
                              ? "text-muted-foreground line-through font-normal"
                              : "text-foreground"
                          }`}
                        >
                          {task.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleFocus(task.id)}
                          aria-label={
                            task.focus ? "Remove focus" : "Set focus"
                          }
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[9px] font-bold transition-colors ${
                            task.focus
                              ? "text-[#F25334]"
                              : "text-muted-foreground/40 hover:text-[#F25334]"
                          }`}
                        >
                          <Icon
                            name="star"
                            size={14}
                            className={task.focus ? "fill-[#F25334] text-[#F25334]" : ""}
                          />
                        </button>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant={
                            task.priority === "High"
                              ? "orange"
                              : task.priority === "Medium"
                                ? "blue"
                                : "neutral"
                          }
                        >
                          {task.priority}
                        </Badge>
                        <Badge variant="neutral">{task.project}</Badge>
                        <span className="ml-auto text-[11px] font-medium tabular-nums text-muted-foreground">
                          {task.due}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5 border-t border-border/40 pt-2">
                        <button
                          type="button"
                          disabled={indexInOrder === 0}
                          onClick={() =>
                            setTaskStatus(
                              task.id,
                              statusOrder[indexInOrder - 1],
                            )
                          }
                          aria-label="Move back"
                          className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-20 sm:h-6 sm:px-1.5 sm:text-[10px]"
                        >
                          <Icon name="chevronLeft" size={12} />
                          <span>Prev</span>
                        </button>
                        <button
                          type="button"
                          disabled={indexInOrder === statusOrder.length - 1}
                          onClick={() =>
                            setTaskStatus(
                              task.id,
                              statusOrder[indexInOrder + 1],
                            )
                          }
                          aria-label="Move forward"
                          className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-20 sm:h-6 sm:px-1.5 sm:text-[10px]"
                        >
                          <span>Next</span>
                          <Icon name="chevronRight" size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTaskToDelete(task)}
                          aria-label={`Delete ${task.title}`}
                          className="ml-auto inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-[#F25334]/10 hover:text-[#F25334] sm:h-6 sm:px-1.5 sm:text-[10px]"
                        >
                          <Icon name="trash" size={12} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </article>
                  );
                })}

                {columnTasks.length === 0 ? (
                  <EmptyState
                    title="Belum ada tugas"
                    description="Tambahkan tugas baru atau pindahkan tugas ke kolom ini."
                    icon="tasks"
                  />
                ) : null}
              </div>
            </div>
          );
        })}
      </section>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No tasks found"
            description="Try adjusting your search query, priority filter, or turn off the focus toggle."
            icon="tasks"
          />
        </div>
      ) : null}

      {/* ============================================================ */}
      {/* FLOATING CONFIRMATION MODALS & TOASTS                        */}
      {/* ============================================================ */}
      <ConfirmModal
        open={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={clearDone}
        title="Clear Completed Tasks?"
        description={`Hapus permanen ${done} tugas yang sudah selesai?`}
        confirmLabel={`Hapus ${done} tugas`}
        cancelLabel="Batal"
        variant="warning"
        icon="checkAll"
      />

      <ConfirmModal
        open={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={() => {
          if (taskToDelete) {
            deleteTask(taskToDelete.id);
            setToastMessage(`Task "${taskToDelete.title}" deleted.`);
          }
        }}
        title="Delete Task?"
        description={`Are you sure you want to delete the task "${taskToDelete?.title}"?`}
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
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
