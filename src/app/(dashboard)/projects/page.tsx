"use client";

import * as React from "react";
import Link from "next/link";
import {
  Button,
  ConfirmModal,
  Modal,
  NotificationToast,
  PageHeader,
  Progress,
  SectionTitle,
  inputClass,
  textareaClass,
} from "@/components/dashboard/ui";
import { Icon } from "@/components/dashboard/icons";
import type {
  Project,
  ToneKey,
} from "@/lib/dashboard-data";
import { useDashboard } from "@/components/dashboard/store";
import { getTodayJakarta, toDateKey } from "@/lib/date";
import { FluxCard, FluxStatBlock } from "@/components/dashboard/flux";

type Filter = "All" | "Planned" | "Active" | "Paused" | "Completed";

function formatMilestoneDate(dateStr?: string | null) {
  if (!dateStr) return null;
  const d = new Date(`${dateStr.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", { month: "short", day: "numeric", year: "numeric" });
}

export default function ProjectsPage() {
  const {
    projects: projectList,
    addProject,
    updateProject,
    deleteProject,
    projectMilestones,
    addProjectMilestone,
    toggleProjectMilestone,
    deleteProjectMilestone,
  } = useDashboard();

  const [filter, setFilter] = React.useState<Filter>("All");
  const [activeProjectTab, setActiveProjectTab] = React.useState<string>("all");
  const [newOpen, setNewOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<Project | null>(null);

  // Form states for creating a new project
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [tone, setTone] = React.useState<ToneKey>("lime");
  const [projectStatus, setProjectStatus] = React.useState<
    "planned" | "active" | "paused" | "completed"
  >("active");
  const [dueLabel, setDueLabel] = React.useState("");
  const [projectDueDate, setProjectDueDate] = React.useState(
    () => toDateKey(getTodayJakarta()),
  );

  // Form states for adding milestone per project: map of projectId -> { title, date }
  const [milestoneInputs, setMilestoneInputs] = React.useState<
    Record<string, { title: string; date: string }>
  >({});
  const [feedbackNotice, setFeedbackNotice] = React.useState<string | null>(null);

  // Form states for editing a project
  const [editName, setEditName] = React.useState("");
  const [editDescription, setEditDescription] = React.useState("");
  const [editStatus, setEditStatus] = React.useState<
    "planned" | "active" | "paused" | "completed"
  >("planned");
  const [editProgress, setEditProgress] = React.useState(0);
  const [editDue, setEditDue] = React.useState("");
  const [editDueDate, setEditDueDate] = React.useState("");

  // Confirmation modal states
  const [projectToDelete, setProjectToDelete] = React.useState<Project | null>(null);
  const [milestoneToDelete, setMilestoneToDelete] = React.useState<{
    id: string;
    title: string;
  } | null>(null);

  function openEditModal(project: Project) {
    setSelected(project);
    setEditName(project.name);
    setEditDescription(project.description);
    setEditStatus(
      project.status.toLowerCase() as
        | "planned"
        | "active"
        | "paused"
        | "completed",
    );
    setEditProgress(project.progress);
    setEditDue(project.due);
    setEditDueDate(project.due_date ?? "");
  }

  const filtered = projectList.filter(
    (project) => filter === "All" || project.status === filter,
  );
  const activeProjects = projectList.filter((project) => project.status === "Active");
  const completedProjects = projectList.filter(
    (project) => project.status === "Completed",
  );
  const projectsWithProgressData = projectList.filter((project) =>
    projectMilestones.some((milestone) => milestone.project_id === project.id),
  );
  const averageProgress = projectsWithProgressData.length
    ? Math.round(
        projectsWithProgressData.reduce(
          (total, project) => total + project.progress,
          0,
        ) / projectsWithProgressData.length,
      )
    : null;

  // Projects to display in the Roadmap & Milestone section
  const roadmapProjects =
    activeProjectTab === "all"
      ? activeProjects
      : activeProjects.filter((p) => p.id === activeProjectTab);

  function getMilestoneInput(projectId: string) {
    return (
      milestoneInputs[projectId] ?? {
        title: "",
        date: toDateKey(getTodayJakarta()),
      }
    );
  }

  function setMilestoneField(
    projectId: string,
    field: "title" | "date",
    value: string,
  ) {
    setMilestoneInputs((prev) => ({
      ...prev,
      [projectId]: {
        title: field === "title" ? value : prev[projectId]?.title ?? "",
        date:
          field === "date"
            ? value
            : prev[projectId]?.date ?? toDateKey(getTodayJakarta()),
      },
    }));
  }

  function handleAddMilestone(projectId: string, event: React.FormEvent) {
    event.preventDefault();
    const input = getMilestoneInput(projectId);
    const title = input.title.trim();
    if (!title) return;

    addProjectMilestone(projectId, title, input.date);

    const project = projectList.find((p) => p.id === projectId);
    setFeedbackNotice(
      `Milestone "${title}" added to ${project?.name || "project"} & synced to Calendar!`,
    );
    window.setTimeout(() => setFeedbackNotice(null), 3500);

    // Reset input for this project
    setMilestoneInputs((prev) => ({
      ...prev,
      [projectId]: {
        title: "",
        date: toDateKey(getTodayJakarta()),
      },
    }));
  }

  function submitProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    const formattedDue =
      dueLabel.trim() ||
      (projectDueDate
        ? `Tenggat ${new Date(`${projectDueDate}T12:00:00`).toLocaleDateString("id-ID", { month: "short", day: "numeric" })}`
        : "No due date");

    addProject({
      name: clean,
      description: description.trim() || "A new project with room to grow.",
      tone,
      status: projectStatus,
      progress: projectStatus === "completed" ? 100 : 0,
      dueLabel: formattedDue,
      dueDate: projectDueDate || null,
    });
    setFeedbackNotice(
      `Project "${clean}" created and deadline synced to Calendar!`,
    );
    window.setTimeout(() => setFeedbackNotice(null), 3500);
    setName("");
    setDescription("");
    setTone("lime");
    setProjectStatus("active");
    setDueLabel("");
    setNewOpen(false);
  }

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Proyek"
        accent=""
        description="High-level tracking of active initiatives, roadmap milestones, and calendar deadlines."
      >
        <Link
          href="/calendar"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/60 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted hover:border-foreground/30 transition-colors shadow-xs"
        >
          <Icon name="calendar" size={14} />
          <span>View in Calendar</span>
        </Link>
        <Button
          variant="primary"
          size="md"
          onClick={() => setNewOpen(true)}
        >
          <Icon name="plus" size={14} />
          <span>New Project</span>
        </Button>
      </PageHeader>

      {/* Project Statistics (Open KPI Summary Bar) */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Proyek aktif" icon="projects" className="min-h-40">
          <FluxStatBlock label="Sedang berjalan" value={activeProjects.length} unit="proyek" />
        </FluxCard>
        <FluxCard title="Selesai" icon="checkCircle" className="min-h-40">
          <FluxStatBlock label="Diselesaikan" value={completedProjects.length} unit="proyek" />
        </FluxCard>
        <FluxCard title="Milestone" icon="tasks" className="min-h-40">
          <FluxStatBlock label="Terealisasi" value={projectMilestones.filter((m) => m.is_done).length} unit="dari" />
        </FluxCard>
        <FluxCard title="Progres rata-rata" icon="analytics" tone="dark" className="min-h-40">
          <FluxStatBlock label="Keseluruhan" value={averageProgress ?? "-"} unit={averageProgress == null ? undefined : "%"} tone="dark" />
        </FluxCard>
      </section>

      {/* ROADMAP & MILESTONES HUB: ALL ACTIVE PROJECTS BEING WORKED ON */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Project Execution &amp; Roadmap
            </p>
            <h2 className="mt-0.5 text-base sm:text-lg font-bold tracking-tight text-foreground">
              Active Projects &amp; Milestones ({activeProjects.length} in progress)
            </h2>
          </div>

          {/* Project Switcher Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveProjectTab("all")}
              className={`rounded-lg border border-dashed px-3 py-1.5 text-xs font-bold transition-all ${
                activeProjectTab === "all"
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-foreground/30"
              }`}
            >
              All Active ({activeProjects.length})
            </button>
            {activeProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setActiveProjectTab(project.id)}
                className={`rounded-lg border border-dashed px-3 py-1.5 text-xs font-bold transition-all ${
                  activeProjectTab === project.id
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-foreground/30"
                }`}
              >
                {project.name}
              </button>
            ))}
          </div>
        </div>

        {/* List of Active Project Roadmap Cards */}
        {roadmapProjects.length > 0 ? (
          <div className="space-y-5">
            {roadmapProjects.map((project) => {
              const milestones = projectMilestones.filter(
                (m) => m.project_id === project.id,
              );
              const doneCount = milestones.filter((m) => m.is_done).length;
              const progressPercent = milestones.length
                ? Math.round((doneCount / milestones.length) * 100)
                : project.progress;
              const input = getMilestoneInput(project.id);

              return (
                <article
                  key={project.id}
                  className="overflow-hidden rounded-xl border border-dashed border-border/80 bg-card shadow-xs"
                >
                  <div className="grid lg:grid-cols-12">
                    {/* Left Project Identity Column */}
                    <div className="flex flex-col justify-between border-b border-dashed border-border/80 bg-muted/40 p-5 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex rounded-md bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-xs">
                              Active Project
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(project)}
                              className="inline-flex items-center gap-1 rounded-lg border border-dashed border-border/80 bg-card/60 px-2 py-0.5 text-[10px] font-bold text-foreground hover:bg-muted hover:border-foreground/30 transition-colors"
                              title="Edit project details & deadline"
                            >
                              <Icon name="settings" size={11} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setProjectToDelete(project)}
                              className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-[10px] font-bold text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
                              title="Delete project"
                            >
                              <Icon name="trash" size={11} />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>

                        <h3 className="mt-3 text-xl font-extrabold tracking-tight text-foreground">
                          {project.name}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                          {project.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-muted-foreground">
                          <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <Icon name="calendar" size={13} className="text-muted-foreground" />
                            <span>{project.due}</span>
                          </div>
                          <span>·</span>
                          <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <Icon name="tasks" size={13} className="text-muted-foreground" />
                            <span>{project.tasks} tasks assigned</span>
                          </div>
                        </div>
                      </div>

                      {/* Progress summary bar */}
                      <div className="mt-6 border-t border-dashed border-border/60 pt-4">
                        <div className="mb-2 flex items-center justify-between text-xs font-bold text-foreground">
                          <span>Milestone Completion</span>
                          <span>
                            {doneCount}/{milestones.length} completed ({progressPercent}%)
                          </span>
                        </div>
                        <Progress value={progressPercent} height="h-2" />
                      </div>
                    </div>

                    {/* Right Roadmap & Milestones Column */}
                    <div className="p-5 sm:p-6 lg:col-span-7 flex flex-col justify-between">
                      <div>
                        <div className="mb-3 flex items-center justify-between">
                          <SectionTitle
                            title="Milestones & Timeline"
                            action={`${milestones.length} milestone${milestones.length === 1 ? "" : "s"}`}
                          />
                        </div>

                        {/* List of Milestones */}
                        <div className="space-y-2">
                          {milestones.map((milestone) => (
                            <div
                              key={milestone.id}
                              className={`flex items-center justify-between gap-3 rounded-lg border border-dashed p-3 transition-colors ${
                                milestone.is_done
                                  ? "border-border/60 bg-muted/20"
                                  : "border-border/80 bg-card hover:border-foreground/30"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => toggleProjectMilestone(milestone.id)}
                                className="flex flex-1 items-center gap-3 text-left"
                              >
                                <span
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border border-dashed transition-colors ${
                                    milestone.is_done
                                      ? "border-primary bg-primary text-primary-foreground"
                                      : "border-muted-foreground/40 bg-background"
                                  }`}
                                >
                                  {milestone.is_done ? (
                                    <Icon name="check" size={11} strokeWidth={2.5} />
                                  ) : null}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={`text-xs font-bold ${
                                      milestone.is_done
                                        ? "text-muted-foreground line-through font-normal"
                                        : "text-foreground"
                                    }`}
                                  >
                                    {milestone.title}
                                  </p>
                                </div>
                              </button>

                              {/* Target Date Badge & Calendar Indicator */}
                              {milestone.due_date ? (
                                <Link
                                  href="/calendar"
                                  title="View on Calendar"
                                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-dashed border-border/80 bg-muted/40 px-2 py-0.5 text-[10px] font-bold text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors"
                                >
                                  <Icon name="calendar" size={11} />
                                  <span>{formatMilestoneDate(milestone.due_date)}</span>
                                </Link>
                              ) : null}

                              {/* Delete Milestone Button */}
                              <button
                                type="button"
                                onClick={() =>
                                  setMilestoneToDelete({
                                    id: milestone.id,
                                    title: milestone.title,
                                  })
                                }
                                title="Delete milestone"
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-dashed border-transparent hover:border-destructive/30 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <Icon name="trash" size={12} />
                              </button>
                            </div>
                          ))}

                          {milestones.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-border/60 bg-muted/10 p-4 text-center text-xs font-medium text-muted-foreground">
                              No milestones added yet. Add your first project milestone below with a calendar date!
                            </div>
                          ) : null}
                        </div>
                      </div>

                      {/* Add Milestone Form with Calendar Date Picker */}
                      <form
                        onSubmit={(e) => handleAddMilestone(project.id, e)}
                        className="mt-5 border-t border-dashed border-border/70 pt-4"
                      >
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                          <Icon name="plus" size={12} />
                          <span>Add Milestone to {project.name}</span>
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            value={input.title}
                            onChange={(e) =>
                              setMilestoneField(project.id, "title", e.target.value)
                            }
                            aria-label={`Milestone title for ${project.name}`}
                            placeholder="Milestone title (e.g. Beta release, Design sign-off)..."
                            className={`${inputClass} flex-1`}
                            required
                          />
                          <div className="flex items-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/60 px-2 py-1 shrink-0">
                            <Icon name="calendar" size={14} className="text-muted-foreground" />
                            <input
                              type="date"
                              value={input.date}
                              onChange={(e) =>
                                setMilestoneField(project.id, "date", e.target.value)
                              }
                              title="Pick milestone target date (syncs to Calendar)"
                              className="bg-transparent text-xs font-semibold text-foreground focus:outline-none"
                              required
                            />
                          </div>
                          <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs shrink-0"
                          >
                            <Icon name="plus" size={13} />
                            <span>Add Milestone</span>
                          </button>
                        </div>
                        <p className="mt-1 text-[10px] font-medium text-muted-foreground flex items-center gap-1">
                          <Icon name="calendar" size={10} />
                          <span>Dates selected here are automatically scheduled and visible in the Calendar section.</span>
                        </p>
                      </form>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border/80 bg-card p-6 text-center">
            <p className="text-sm font-bold text-foreground">No active projects found.</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Create a new project or set an existing project&apos;s status to &quot;Active&quot; to build its roadmap.
            </p>
          </div>
        )}
      </section>

      {/* Filter Tabs for All Projects Grid */}
      <section className="flex flex-wrap items-center gap-2 pt-2 border-t border-dashed border-border/70">
        {(["All", "Planned", "Active", "Paused", "Completed"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-lg border border-dashed px-3 py-1.5 text-xs font-bold transition-all ${
              filter === value
                ? "border-primary bg-primary text-primary-foreground shadow-xs"
                : "border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-foreground/30"
            }`}
          >
            {value}
          </button>
        ))}
        <span className="ml-auto text-xs font-semibold text-muted-foreground">
          {filtered.length} project{filtered.length === 1 ? "" : "s"}
        </span>
      </section>

      {/* Projects Grid - Full-Width Responsive */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
        {filtered.map((project) => {
          const pMilestones = projectMilestones.filter((m) => m.project_id === project.id);
          const pDone = pMilestones.filter((m) => m.is_done).length;

          return (
            <button
              key={project.id}
              type="button"
              onClick={() => openEditModal(project)}
              className="flex flex-col justify-between rounded-xl border border-dashed border-border/80 bg-card p-5 text-left shadow-xs hover:border-foreground/30 hover:shadow-sm transition-all group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted text-sm font-bold text-foreground">
                    {project.mark}
                  </span>
                  <span
                    className={`rounded-md border border-dashed px-2 py-0.5 text-[10px] font-bold ${
                      project.status === "Completed"
                        ? "bg-success-soft text-success-ink border-success/30"
                        : project.status === "Paused"
                          ? "bg-brand-soft text-brand-ink border-brand/30"
                          : project.status === "Planned"
                            ? "bg-blue-500/10 text-blue-600 border-blue-500/30 dark:text-blue-400"
                            : "bg-muted text-muted-foreground border-border"
                    }`}
                  >
                    {project.status}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                  {project.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {project.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-dashed border-border/60">
                <div className="flex items-center justify-between text-xs font-bold text-foreground mb-1.5">
                  <span>Progress</span>
                  <span>
                    {projectMilestones.some((milestone) => milestone.project_id === project.id)
                      ? `${project.progress}%`
                      : project.status === "Completed"
                        ? "100%"
                        : "-"}
                  </span>
                </div>
                {projectMilestones.some((milestone) => milestone.project_id === project.id) ||
                project.status === "Completed" ? (
                  <Progress
                    value={project.status === "Completed" ? 100 : project.progress}
                    height="h-1.5"
                  />
                ) : (
                  <div className="h-1.5 w-full rounded-full bg-muted" />
                )}
                <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Icon name="calendar" size={11} />
                    <span>{project.due}</span>
                  </span>
                  <span>{pMilestones.length > 0 ? `${pDone}/${pMilestones.length} milestones` : `${project.tasks} tasks`}</span>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Project Detail Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? "Project Details"}
        wide
      >
        {selected ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-project-name" className="mb-1 block text-xs font-bold text-foreground">
                  Project Name
                </label>
                <input
                  id="edit-project-name"
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="edit-project-status" className="mb-1 block text-xs font-bold text-foreground">
                  Lifecycle Status
                </label>
                <select
                  id="edit-project-status"
                  value={editStatus}
                  onChange={(event) => {
                    const status = event.target.value as typeof editStatus;
                    setEditStatus(status);
                    if (status === "completed") setEditProgress(100);
                    if (status === "planned" && editProgress >= 100) setEditProgress(0);
                  }}
                  className={inputClass}
                >
                  <option value="planned">Planned - not started</option>
                  <option value="active">Active - in progress</option>
                  <option value="paused">Paused - temporarily on hold</option>
                  <option value="completed">Completed - finished</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="edit-project-desc" className="mb-1 block text-xs font-bold text-foreground">
                Description
              </label>
              <textarea
                id="edit-project-desc"
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
                className={textareaClass}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-project-due-date" className="mb-1 block text-xs font-bold text-foreground">
                  Target Deadline (Calendar Date)
                </label>
                <div className="flex items-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/60 px-2.5 py-1">
                  <Icon name="calendar" size={14} className="text-muted-foreground" />
                  <input
                    id="edit-project-due-date"
                    type="date"
                    value={editDueDate}
                    onChange={(event) => {
                      const val = event.target.value;
                      setEditDueDate(val);
                      if (val) {
                        const d = new Date(`${val}T12:00:00`);
                        if (!Number.isNaN(d.getTime())) {
                          setEditDue(`Tenggat ${d.toLocaleDateString("id-ID", { month: "short", day: "numeric" })}`);
                        }
                      }
                    }}
                    className="bg-transparent text-xs font-semibold text-foreground focus:outline-none w-full"
                  />
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  Automatically linked and synced to the Schedule / Calendar.
                </p>
              </div>
              <div>
                <label htmlFor="edit-project-due" className="mb-1 block text-xs font-bold text-foreground">
                  Custom Due Label (optional)
                </label>
                <input
                  id="edit-project-due"
                  value={editDue}
                  onChange={(event) => setEditDue(event.target.value)}
                  placeholder="e.g. Due Dec 12"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Dynamic Milestone Progress Breakdown */}
            {(() => {
              const pMilestones = projectMilestones.filter((m) => m.project_id === selected.id);
              const done = pMilestones.filter((m) => m.is_done).length;
              const computedPercent = pMilestones.length
                ? Math.round((done / pMilestones.length) * 100)
                : selected.progress;

              return (
                <div className="rounded-lg border border-dashed border-border/70 bg-muted/30 p-3.5">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-foreground">
                    <span>Milestone Progress (Automatic)</span>
                    <span>
                      {pMilestones.length > 0
                        ? `${done}/${pMilestones.length} milestones completed (${computedPercent}%)`
                        : `${selected.progress}% (no milestones yet)`}
                    </span>
                  </div>
                  <Progress value={pMilestones.length > 0 ? computedPercent : selected.progress} height="h-2" />
                  <p className="mt-1.5 text-[10px] text-muted-foreground">
                    {pMilestones.length > 0
                      ? "Progress is calculated automatically from the milestones completed on the roadmap."
                      : "Add milestones on the roadmap above to calculate progress automatically."}
                  </p>
                </div>
              );
            })()}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-dashed border-border/60">
              <button
                type="button"
                onClick={() => setProjectToDelete(selected)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2 text-xs font-bold text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
              >
                <Icon name="trash" size={13} />
                <span>Delete Project</span>
              </button>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg border border-dashed border-border px-4 py-2 text-xs font-bold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateProject(selected.id, {
                      name: editName,
                      description: editDescription,
                      status: editStatus,
                      progress:
                        editStatus === "completed"
                          ? 100
                          : editStatus === "planned"
                            ? 0
                            : editProgress,
                      dueLabel: editDue,
                      dueDate: editDueDate || null,
                    });
                    setSelected(null);
                    setFeedbackNotice(
                      `Project "${editName}" updated and synced to Calendar!`,
                    );
                    window.setTimeout(() => setFeedbackNotice(null), 3500);
                  }}
                  className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Create Project Modal */}
      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Create New Project"
      >
        <form onSubmit={submitProject} className="space-y-4">
          <div>
            <label
              htmlFor="project-name"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Project Name
            </label>
            <input
              id="project-name"
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g., Mobile App Redesign"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label
              htmlFor="project-desc"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Description
            </label>
            <textarea
              id="project-desc"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What are the goals and deliverables?"
              className={textareaClass}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="project-status" className="mb-1 block text-xs font-bold text-foreground">
                Initial Status
              </label>
              <select
                id="project-status"
                value={projectStatus}
                onChange={(event) =>
                  setProjectStatus(
                    event.target.value as typeof projectStatus,
                  )
                }
                className={inputClass}
              >
                <option value="active">Active - in progress</option>
                <option value="planned">Planned - not started</option>
                <option value="paused">Paused - temporarily on hold</option>
                <option value="completed">Completed - finished</option>
              </select>
            </div>
            <div>
              <label htmlFor="project-due-date" className="mb-1 block text-xs font-bold text-foreground">
                Target Deadline
              </label>
              <div className="flex items-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/60 px-2.5 py-1">
                <Icon name="calendar" size={14} className="text-muted-foreground" />
                <input
                  id="project-due-date"
                  type="date"
                  value={projectDueDate}
                  onChange={(event) => setProjectDueDate(event.target.value)}
                  className="bg-transparent text-xs font-semibold text-foreground focus:outline-none w-full"
                />
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="project-due-label" className="mb-1 block text-xs font-bold text-foreground">
              Custom Due Label (optional)
            </label>
            <input
              id="project-due-label"
              value={dueLabel}
              onChange={(event) => setDueLabel(event.target.value)}
              placeholder="e.g. Due Dec 12 (leave empty to use date above)"
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-dashed border-border/60">
            <button
              type="button"
              onClick={() => setNewOpen(false)}
              className="rounded-lg border border-dashed border-border px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors"
            >
              <Icon name="plus" size={14} />
              <span>Create Project</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Project Confirmation Modal */}
      <ConfirmModal
        open={Boolean(projectToDelete)}
        onClose={() => setProjectToDelete(null)}
        onConfirm={() => {
          if (projectToDelete) {
            deleteProject(projectToDelete.id);
            if (selected?.id === projectToDelete.id) setSelected(null);
            setFeedbackNotice(
              `Project "${projectToDelete.name}" and its roadmap and schedule were deleted.`,
            );
          }
        }}
        title="Delete Project?"
        description={`Are you sure you want to delete the project "${projectToDelete?.name}"? This will remove its entire milestone roadmap and calendar schedule.`}
        confirmLabel="Yes, Delete Project"
        cancelLabel="Cancel"
        variant="danger"
        icon="trash"
      />

      {/* Delete Milestone Confirmation Modal */}
      <ConfirmModal
        open={Boolean(milestoneToDelete)}
        onClose={() => setMilestoneToDelete(null)}
        onConfirm={() => {
          if (milestoneToDelete) {
            deleteProjectMilestone(milestoneToDelete.id);
            setFeedbackNotice(
              `Milestone "${milestoneToDelete.title}" removed from the roadmap.`,
            );
          }
        }}
        title="Delete Milestone?"
        description={`Are you sure you want to delete the milestone "${milestoneToDelete?.title}" from the roadmap?`}
        confirmLabel="Yes, Delete Milestone"
        cancelLabel="Cancel"
        variant="danger"
        icon="trash"
      />

      {/* Action Notification Toast */}
      <NotificationToast
        message={feedbackNotice}
        onClose={() => setFeedbackNotice(null)}
      />
    </div>
  );
}
