"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDashboard } from "@/components/dashboard/store";
import {
  Badge,
  ConfirmModal,
  EmptyState,
  NotificationToast,
  inputClass,
  selectClass,
} from "@/components/dashboard/ui";
import { FluxCard, FluxButton } from "@/components/dashboard/flux";
import { Icon } from "@/components/dashboard/icons";
import { isOverdue, toDateKey, toJakartaDateKey, getTodayJakarta } from "@/lib/date";
import {
  type Priority,
  type Task,
  type TaskStatus,
} from "@/lib/dashboard-data";

const columns: {
  id: TaskStatus;
  title: string;
}[] = [
  {
    id: "todo",
    title: "Akan dikerjakan",
  },
  {
    id: "doing",
    title: "Berlangsung",
  },
  {
    id: "done",
    title: "Selesai",
  },
];

function TasksPageContent() {
  const searchParams = useSearchParams();
  const requestedProject = searchParams.get("project");
  const {
    tasks,
    projects,
    addTask,
    updateTask,
    toggleTask,
    setTaskStatus,
    deleteTasks,
    restoreTasks,
    toggleFocus,
  } = useDashboard();
  const [query, setQuery] = React.useState("");
  const [priority, setPriority] = React.useState<Priority | "All">("All");
  const [focusOnly, setFocusOnly] = React.useState(false);
  const [mobileTab, setMobileTab] = React.useState<TaskStatus | "all">("all");
  const [newTitle, setNewTitle] = React.useState("");
  const [newPriority, setNewPriority] = React.useState<Priority>("Medium");
  const [projectFilter, setProjectFilter] = React.useState(requestedProject ?? "all");
  const [newProjectId, setNewProjectId] = React.useState(requestedProject ?? "none");
  const [newDueDate, setNewDueDate] = React.useState("");

  // Confirmation & Toast Modal states
  const [clearConfirmOpen, setClearConfirmOpen] = React.useState(false);
  const [taskToDelete, setTaskToDelete] = React.useState<Task | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [deletedForUndo, setDeletedForUndo] = React.useState<Task[] | null>(null);

  const activeProjectFilter =
    projectFilter !== "all" &&
    projectFilter !== "none" &&
    !projects.some((project) => project.id === projectFilter)
      ? "all"
      : projectFilter;
  const activeNewProjectId =
    newProjectId !== "none" &&
    !projects.some((project) => project.id === newProjectId)
      ? "none"
      : newProjectId;

  const filtered = tasks.filter((task) => {
    const matchesQuery = task.title
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchesPriority = priority === "All" || task.priority === priority;
    const matchesFocus = !focusOnly || task.focus;
    const matchesProject =
      activeProjectFilter === "all" ||
      (activeProjectFilter === "none"
        ? !task.projectId
        : task.projectId === activeProjectFilter);
    return matchesQuery && matchesPriority && matchesFocus && matchesProject;
  });

  const doneTasks = tasks.filter((task) => task.status === "done");
  const todayKey = toDateKey(getTodayJakarta());

  function submitNewTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = newTitle.trim();
    if (!clean) return;
    addTask({
      title: clean,
      projectId: newProjectId === "none" ? null : newProjectId,
      priority: newPriority,
      dueDate: newDueDate || null,
    });
    setDeletedForUndo(null);
    setToastMessage(`Tugas "${clean}" ditambahkan.`);
    setNewTitle("");
    setNewPriority("Medium");
    setNewDueDate("");
  }

  async function deleteSelectedTasks(selectedTasks: Task[]) {
    const success = await deleteTasks(selectedTasks.map((task) => task.id));
    if (!success) return;
    setDeletedForUndo(selectedTasks);
    setToastMessage(
      selectedTasks.length === 1
        ? `Tugas "${selectedTasks[0].title}" dihapus.`
        : `${selectedTasks.length} tugas selesai dihapus.`,
    );
  }

  async function undoDelete() {
    if (!deletedForUndo) return;
    const success = await restoreTasks(deletedForUndo);
    if (success) {
      setToastMessage(
        deletedForUndo.length === 1
          ? `Tugas "${deletedForUndo[0].title}" dipulihkan.`
          : `${deletedForUndo.length} tugas dipulihkan.`,
      );
    }
    setDeletedForUndo(null);
  }

  async function clearDone() {
    await deleteSelectedTasks(doneTasks);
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
            Atur prioritas, tenggat, dan proyek untuk semua tugasmu.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <FluxButton
            variant="secondary"
            disabled={doneTasks.length === 0}
            onClick={() => setClearConfirmOpen(true)}
          >
            <Icon name="checkAll" size={14} />
            <span>Bersihkan selesai</span>
          </FluxButton>
        </div>
      </header>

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
              aria-label="Judul tugas baru"
              className={`${inputClass} flex-1`}
            />
            <select
              value={activeNewProjectId}
              onChange={(event) => setNewProjectId(event.target.value)}
              aria-label="Pilih proyek untuk tugas"
              className={`${selectClass} sm:w-44`}
            >
              <option value="none">Tanpa proyek</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
            <select
              value={newPriority}
              onChange={(event) =>
                setNewPriority(event.target.value as Priority)
              }
              aria-label="Prioritas tugas baru"
              className={`${selectClass} sm:w-32 font-medium`}
            >
              <option value="High">Tinggi</option>
              <option value="Medium">Sedang</option>
              <option value="Low">Rendah</option>
            </select>
            <input
              type="date"
              value={newDueDate}
              onChange={(event) => setNewDueDate(event.target.value)}
              aria-label="Tenggat tugas"
              className={`${inputClass} sm:w-40`}
            />
            <FluxButton variant="lime" type="submit" className="shrink-0">
              <Icon name="plus" size={14} />
              <span>Tambah</span>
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
                placeholder="Cari tugas..."
                aria-label="Cari tugas"
                className="h-9 w-28 rounded-lg border border-border/60 bg-background/60 pl-8 pr-2 text-xs font-medium text-foreground outline-none transition-colors focus:border-[#204BD8] sm:w-36"
              />
            </div>
            <select
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as Priority | "All")
              }
              aria-label="Filter berdasarkan prioritas"
              className="h-9 rounded-lg border border-border/60 bg-background/60 px-2.5 text-xs font-medium text-foreground outline-none transition-colors focus:border-[#204BD8]"
            >
              <option value="All">Semua prioritas</option>
              <option value="High">Tinggi</option>
              <option value="Medium">Sedang</option>
              <option value="Low">Rendah</option>
            </select>
            <select
              value={activeProjectFilter}
              onChange={(event) => {
                const value = event.target.value;
                setProjectFilter(value);
                setNewProjectId(value === "all" ? "none" : value);
              }}
              aria-label="Filter berdasarkan proyek"
              className="h-9 max-w-48 rounded-lg border border-border/60 bg-background/60 px-2.5 text-xs font-medium text-foreground outline-none transition-colors focus:border-[#204BD8]"
            >
              <option value="all">Semua proyek</option>
              <option value="none">Tanpa proyek</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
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
              ? `Semua (${count})`
              : tabId === "todo"
                ? `Akan dikerjakan (${count})`
                : tabId === "doing"
                  ? `Berlangsung (${count})`
                  : `Selesai (${count})`;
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
                  const isDone = task.status === "done";
                    const dueDateKey = task.dueDate
                      ? toJakartaDateKey(task.dueDate)
                      : null;
                    const overdue =
                      isDone === false &&
                      dueDateKey != null &&
                      isOverdue(dueDateKey, todayKey);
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
                              ? `Batalkan penyelesaian ${task.title}`
                              : `Selesaikan ${task.title}`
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
                            task.focus
                              ? "Hapus dari prioritas hari ini"
                              : "Jadikan prioritas hari ini"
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
                          {task.priority === "High"
                            ? "Tinggi"
                            : task.priority === "Medium"
                              ? "Sedang"
                              : "Rendah"}
                        </Badge>
                        {task.projectId ? (
                          <Link href={`/projects?project=${encodeURIComponent(task.projectId)}`}>
                            <Badge variant="neutral">{task.project}</Badge>
                          </Link>
                        ) : (
                          <Badge variant="neutral">Tanpa proyek</Badge>
                        )}
                        <span className={`ml-auto text-[11px] font-medium tabular-nums ${overdue ? "text-destructive" : "text-muted-foreground"}`}>
                          {overdue ? `Terlambat · ${task.due}` : task.due}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5 border-t border-border/40 pt-2">
                        <label className="sr-only" htmlFor={`task-status-${task.id}`}>
                          Pindahkan tugas {task.title}
                        </label>
                        <select
                          id={`task-status-${task.id}`}
                          value={task.status}
                          onChange={(event) =>
                            setTaskStatus(task.id, event.target.value as TaskStatus)
                          }
                          aria-label={`Pindahkan "${task.title}" ke status`}
                          className="h-8 min-w-36 rounded-md border border-border/60 bg-background px-2 text-xs font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="todo">Pindahkan ke: Akan dikerjakan</option>
                          <option value="doing">Pindahkan ke: Berlangsung</option>
                          <option value="done">Pindahkan ke: Selesai</option>
                        </select>

                        <details className="relative ml-auto">
                          <summary
                            aria-label={`Opsi untuk tugas ${task.title}`}
                            className="flex h-8 cursor-pointer list-none items-center gap-1 rounded-md border border-border/60 px-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Opsi
                            <Icon name="chevronRight" size={12} className="rotate-90" />
                          </summary>
                          <div className="absolute right-0 z-20 mt-2 grid w-64 gap-3 rounded-xl border border-border bg-card p-3 shadow-xl">
                            <label className="grid gap-1.5 text-xs font-semibold text-foreground">
                              Proyek
                              <select
                                value={task.projectId ?? "none"}
                                onChange={(event) =>
                                  void updateTask(task.id, {
                                    projectId:
                                      event.target.value === "none"
                                        ? null
                                        : event.target.value,
                                  })
                                }
                                className="h-9 rounded-lg border border-border bg-background px-2 text-xs"
                              >
                                <option value="none">Tanpa proyek</option>
                                {projects.map((project) => (
                                  <option key={project.id} value={project.id}>
                                    {project.name}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="grid gap-1.5 text-xs font-semibold text-foreground">
                              Tenggat
                              <input
                                type="date"
                                value={dueDateKey ?? ""}
                                onChange={(event) =>
                                  void updateTask(task.id, {
                                    dueDate: event.target.value || null,
                                  })
                                }
                                className="h-9 rounded-lg border border-border bg-background px-2 text-xs"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => setTaskToDelete(task)}
                              className="inline-flex h-9 items-center gap-2 rounded-lg border border-destructive/40 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                            >
                              <Icon name="trash" size={13} />
                              Hapus tugas
                            </button>
                          </div>
                        </details>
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
            title="Tugas tidak ditemukan"
            description="Coba ubah pencarian, prioritas, proyek, atau filter prioritas hari ini."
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
        onConfirm={() => {
          void clearDone();
          setClearConfirmOpen(false);
        }}
        title="Hapus tugas selesai?"
        description={`Hapus permanen ${doneTasks.length} tugas yang sudah selesai?`}
        confirmLabel={`Hapus ${doneTasks.length} tugas`}
        cancelLabel="Batal"
        variant="warning"
        icon="checkAll"
      />

      <ConfirmModal
        open={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={() => {
          if (taskToDelete) {
            void deleteSelectedTasks([taskToDelete]);
            setTaskToDelete(null);
          }
        }}
        title="Hapus tugas?"
        description={`Yakin ingin menghapus "${taskToDelete?.title}"? Tugas dapat dipulihkan dari notifikasi setelah dihapus.`}
        confirmLabel="Hapus tugas"
        cancelLabel="Batal"
        variant="danger"
        icon="trash"
      />

      <NotificationToast
        message={toastMessage}
        actionLabel={deletedForUndo ? "Urungkan" : undefined}
        onAction={deletedForUndo ? () => void undoDelete() : undefined}
        onClose={() => {
          setToastMessage(null);
          setDeletedForUndo(null);
        }}
      />
    </div>
  );
}

export default function TasksPage() {
  return (
    <React.Suspense fallback={<div className="min-h-24" aria-busy="true" />}>
      <TasksPageContent />
    </React.Suspense>
  );
}
