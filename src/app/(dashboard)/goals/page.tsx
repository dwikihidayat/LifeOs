"use client";

import Link from "next/link";
import * as React from "react";
import { useDashboard } from "@/components/dashboard/store";
import {
  Button,
  ConfirmModal,
  Modal,
  NotificationToast,
  PageHeader,
  Progress,
  SectionTitle,
  inputClass,
  selectClass,
} from "@/components/dashboard/ui";
import { Icon } from "@/components/dashboard/icons";
import { type Goal, type ToneKey } from "@/lib/dashboard-data";
import { FluxCard, FluxStatBlock } from "@/components/dashboard/flux";
import { RingProgress } from "@/components/dashboard/flux-charts";

export default function GoalsPage() {
  const {
    goals,
    goalMilestones,
    addGoalMilestone,
    toggleGoalMilestone,
    deleteGoalMilestone,
    addGoal,
    deleteGoal,
    updateGoal,
  } = useDashboard();

  const [filter, setFilter] = React.useState("All");
  const [newOpen, setNewOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("Creative");
  const [target, setTarget] = React.useState("");
  const [initialMilestonesText, setInitialMilestonesText] = React.useState("");
  const [tone, setTone] = React.useState<ToneKey>("lime");

  // Milestone inline input state per goal id
  const [milestoneInputs, setMilestoneInputs] = React.useState<Record<string, string>>({});

  // Edit Goal modal state
  const [editGoal, setEditGoal] = React.useState<Goal | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [editCategory, setEditCategory] = React.useState("Creative");
  const [editTarget, setEditTarget] = React.useState("");

  // Delete Goal confirmation state
  const [goalToDelete, setGoalToDelete] = React.useState<Goal | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  function openEditModal(goal: Goal) {
    setEditGoal(goal);
    setEditTitle(goal.title);
    setEditCategory(goal.category);
    setEditTarget(goal.target);
  }

  function handleSaveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editGoal || !editTitle.trim()) return;
    updateGoal(editGoal.id, {
      title: editTitle.trim(),
      category: editCategory.trim(),
      target: editTarget.trim(),
    });
    setToastMessage(`Goal "${editTitle.trim()}" updated successfully.`);
    setEditGoal(null);
  }

  function handleAddMilestone(event: React.FormEvent<HTMLFormElement>, goalId: string) {
    event.preventDefault();
    const draft = (milestoneInputs[goalId] ?? "").trim();
    if (!draft) return;
    addGoalMilestone(goalId, draft);
    setMilestoneInputs((prev) => ({ ...prev, [goalId]: "" }));
  }

  const categories = ["All", ...Array.from(new Set(goals.map((goal) => goal.category)))];
  const filtered = goals.filter(
    (goal) => filter === "All" || goal.category === filter,
  );
  const average = goals.length
    ? Math.round(goals.reduce((total, goal) => total + goal.progress, 0) / goals.length)
    : 0;
  const complete = goals.filter((goal) => goal.progress >= 100).length;
  const close = goals.filter((goal) => goal.progress >= 75).length;

  function submitGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    const milestones = initialMilestonesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    addGoal({
      title: title.trim(),
      category,
      target: target.trim(),
      tone,
      milestones,
    });
    setTitle("");
    setTarget("");
    setInitialMilestonesText("");
    setCategory("Creative");
    setTone("lime");
    setNewOpen(false);
    setToastMessage(`Goal "${title.trim()}" created successfully.`);
  }

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Tujuan"
        accent=""
        description="Set direction, break goals into actionable milestones, and let your checklist drive progress."
      >
        <Link
          href="/analytics"
          className="inline-flex items-center gap-1.5 border border-border bg-card/60 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted hover:border-foreground/30 transition-colors shadow-xs rounded-lg"
        >
          <Icon name="analytics" size={14} />
          <span>Progress Analytics</span>
        </Link>
        <Button
          variant="primary"
          size="md"
          onClick={() => setNewOpen(true)}
        >
          <Icon name="plus" size={14} />
          <span>New Goal</span>
        </Button>
      </PageHeader>

      {/* Goal Statistics (Open KPI Summary Bar) */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Progres rata-rata" icon="goals" className="min-h-40">
          <FluxStatBlock label="Keseluruhan" value={goals.length ? average : "-"} unit={goals.length ? "%" : undefined} />
        </FluxCard>
        <FluxCard title="Tercapai" icon="checkCircle" className="min-h-40">
          <FluxStatBlock label="Tujuan" value={complete} unit="tujuan" />
        </FluxCard>
        <FluxCard title="Dalam jangkauan" icon="trendingUp" className="min-h-40">
          <FluxStatBlock label="Tujuan" value={close} unit="tujuan" />
        </FluxCard>
        <FluxCard title="Dilacak" icon="activity" tone="dark" className="min-h-40">
          <FluxStatBlock label="Aktif" value={goals.length} unit="tujuan" tone="dark" />
        </FluxCard>
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Progress Overview (4 cols) */}
        <section className="card-pattern border border-border/60 bg-card/90 p-5 shadow-xs xl:col-span-4 rounded-2xl">
          <SectionTitle title="Overall Momentum" />
          <div className="flex flex-col items-center rounded-[24px] bg-[var(--surface-muted)] p-5 text-center">
            <RingProgress value={goals.length ? average : null} label="Progres keseluruhan" />
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Check off milestones on each goal card to automatically advance your completion rate.
            </p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              ["Selesai", complete],
              ["Dalam jangkau", close],
              ["Total", goals.length],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-lg border border-border/50 bg-card p-2 text-center">
                <span className="block text-lg font-bold tabular-nums text-foreground">{value}</span>
                <span className="text-[10px] font-semibold text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Goals List (8 cols) */}
        <section className="space-y-4 xl:col-span-8">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`border px-3 py-1.5 text-xs font-bold transition-all rounded-lg ${
                  filter === value
                    ? "border-[#204BD8] bg-[#204BD8] text-white shadow-xs"
                    : "border-border/60 bg-card/60 text-muted-foreground hover:text-foreground hover:border-foreground/30"
                }`}
              >
                {value}
              </button>
            ))}
            <span className="ml-auto text-xs font-semibold text-muted-foreground">
              {filtered.length} goal{filtered.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((goal) => {
              const milestones = goalMilestones.filter((m) => m.goal_id === goal.id);
              const doneCount = milestones.filter((m) => m.is_done).length;
              const hasMilestones = milestones.length > 0;
              const draft = milestoneInputs[goal.id] ?? "";

              return (
                <article
                  key={goal.id}
                  className="card-interactive card-pattern flex flex-col justify-between border border-border/60 bg-card/90 p-4 sm:p-5 shadow-xs hover:border-foreground/30 transition-all rounded-2xl"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-md border border-border/60 bg-muted/60 px-2 py-0.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        {goal.category}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(goal)}
                          aria-label={`Edit ${goal.title}`}
                          className="rounded-md border border-border/60 bg-muted/40 p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                        >
                          <Icon name="pencil" size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setGoalToDelete(goal)}
                          aria-label={`Delete ${goal.title}`}
                          className="rounded-md border border-border/60 bg-muted/40 p-1 text-muted-foreground hover:border-[#F25334]/30 hover:bg-[#F25334]/10 hover:text-[#F25334] transition-colors"
                        >
                          <Icon name="trash" size={12} />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEditModal(goal)}
                      className="mt-3 block w-full text-left group"
                    >
                      <h3 className="text-base font-bold tracking-tight text-foreground group-hover:text-[#204BD8] transition-colors">
                        {goal.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Target: {goal.target || "Belum ditetapkan"}
                      </p>
                    </button>

                    {/* Progress bar */}
                    <div className="mt-3.5">
                      <div className="flex items-center justify-between text-xs font-bold text-foreground mb-1">
                        <span className="text-muted-foreground font-semibold">
                          {hasMilestones
                            ? `Milestones (${doneCount}/${milestones.length})`
                            : "Progress"}
                        </span>
                        <span
                          className={`tabular-nums ${
                            goal.progress >= 100
                              ? "text-[#20D646]"
                              : "text-foreground"
                          }`}
                        >
                          {goal.progress}%
                        </span>
                      </div>
                      <Progress
                        value={goal.progress}
                        height="h-1.5"
                        barClassName={goal.progress >= 100 ? "bg-[#20D646]" : "bg-[#204BD8]"}
                      />
                    </div>

                    {/* Milestone Checklist */}
                    <div className="mt-3.5 pt-3 border-t border-border/50 space-y-1.5">
                      {milestones.map((m) => (
                        <div
                          key={m.id}
                          className="group/item flex items-start gap-2 rounded-lg px-1.5 py-1 hover:bg-muted/40 transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => toggleGoalMilestone(m.id)}
                            aria-label={`${m.is_done ? "Uncheck" : "Check"} milestone ${m.title}`}
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all ${
                              m.is_done
                                ? "border-[#20D646] bg-[#20D646] text-white"
                                : "border-border bg-card hover:border-[#204BD8]"
                            }`}
                          >
                            {m.is_done ? (
                              <Icon name="check" size={10} strokeWidth={3} />
                            ) : null}
                          </button>
                          <span
                            onClick={() => toggleGoalMilestone(m.id)}
                            className={`flex-1 text-xs leading-snug cursor-pointer select-none ${
                              m.is_done
                                ? "text-muted-foreground line-through"
                                : "text-foreground font-medium"
                            }`}
                          >
                            {m.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteGoalMilestone(m.id)}
                            aria-label={`Remove milestone ${m.title}`}
                            className="opacity-0 group-hover/item:opacity-100 focus:opacity-100 p-0.5 text-muted-foreground hover:text-[#F25334] transition-opacity"
                          >
                            <Icon name="close" size={12} />
                          </button>
                        </div>
                      ))}

                      {/* Inline Add Milestone Input */}
                      <form
                        onSubmit={(e) => handleAddMilestone(e, goal.id)}
                        className="flex items-center gap-1.5 pt-1"
                      >
                        <input
                          value={draft}
                          onChange={(e) =>
                            setMilestoneInputs((prev) => ({
                              ...prev,
                              [goal.id]: e.target.value,
                            }))
                          }
                          placeholder="+ Tambah milestone..."
                          aria-label={`Add milestone for ${goal.title}`}
                          className="h-7 flex-1 rounded-md border border-border/60 bg-muted/30 px-2 text-[11px] text-foreground placeholder:text-muted-foreground/70 focus:border-[#204BD8] focus:bg-card focus:outline-none transition-colors"
                        />
                        {draft.trim() ? (
                          <button
                            type="submit"
                            className="h-7 rounded-md bg-[#204BD8] px-2.5 text-[11px] font-bold text-white hover:bg-[#204BD8]/90 transition-colors shrink-0"
                          >
                            Add
                          </button>
                        ) : null}
                      </form>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-border/50 flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span>Tenggat: {goal.deadline === "No deadline" ? "Belum ada tenggat" : goal.deadline}</span>
                    {hasMilestones ? (
                      <span className="text-[10px] font-bold text-[#20D646]">
                        {doneCount}/{milestones.length} milestones
                      </span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground/75">
                        Add milestones to track
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* New Goal Modal */}
      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Create New Goal">
        <form onSubmit={submitGoal} className="space-y-4">
          <div>
            <label
              htmlFor="goal-title"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Goal Title
            </label>
            <input
              id="goal-title"
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g., Read 20 Non-Fiction Books"
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="goal-target"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Target / Milestone
            </label>
            <input
              id="goal-target"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              placeholder="e.g., 20 Books by December"
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="goal-category"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Category
            </label>
            <select
              id="goal-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={selectClass}
            >
              <option value="Creative">Creative</option>
              <option value="Career">Career</option>
              <option value="Health">Health</option>
              <option value="Finance">Finance</option>
              <option value="Personal">Personal</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="goal-milestones"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Milestones (optional, one per line)
            </label>
            <textarea
              id="goal-milestones"
              rows={3}
              value={initialMilestonesText}
              onChange={(event) => setInitialMilestonesText(event.target.value)}
              placeholder={"Step 1: Outline reading list\nStep 2: Finish first 10 books\nStep 3: Finish remaining 10 books"}
              className={`${inputClass} h-auto py-2 resize-none`}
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
            >
              <Icon name="plus" size={14} />
              <span>Create Goal</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Goal Modal */}
      <Modal
        open={Boolean(editGoal)}
        onClose={() => setEditGoal(null)}
        title="Edit Goal"
      >
        {editGoal ? (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label
                htmlFor="edit-goal-title"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Goal Title
              </label>
              <input
                id="edit-goal-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label
                htmlFor="edit-goal-target"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Target / Milestone
              </label>
              <input
                id="edit-goal-target"
                value={editTarget}
                onChange={(e) => setEditTarget(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="edit-goal-category"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Category
                </label>
                <select
                  id="edit-goal-category"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className={selectClass}
                >
                  <option value="Creative">Creative</option>
                  <option value="Career">Career</option>
                  <option value="Health">Health</option>
                  <option value="Finance">Finance</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>
              <div>
                <p className="mb-1 text-xs font-bold text-foreground">
                  Milestone Progress
                </p>
                <div className="flex h-9 items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 text-xs">
                  <span className="text-muted-foreground">
                    {goalMilestones.filter((m) => m.goal_id === editGoal.id && m.is_done).length}
                    /
                    {goalMilestones.filter((m) => m.goal_id === editGoal.id).length}{" "}
                    done
                  </span>
                  <span className="font-bold tabular-nums text-[#204BD8]">
                    {editGoal.progress}%
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-dashed border-border/60">
              <button
                type="button"
                onClick={() => {
                  setGoalToDelete(editGoal);
                  setEditGoal(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-destructive hover:underline"
              >
                <Icon name="trash" size={13} />
                <span>Delete Goal</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditGoal(null)}
                  className="rounded-lg border border-dashed border-border px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
                >
                  <Icon name="save" size={14} />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </form>
        ) : null}
      </Modal>

      {/* Delete Goal Confirmation Modal */}
      <ConfirmModal
        open={Boolean(goalToDelete)}
        onClose={() => setGoalToDelete(null)}
        onConfirm={() => {
          if (goalToDelete) {
            deleteGoal(goalToDelete.id);
            setToastMessage(`Goal "${goalToDelete.title}" deleted.`);
            setGoalToDelete(null);
          }
        }}
        title="Delete Goal"
        description={`Are you sure you want to delete "${goalToDelete?.title}"? All tracking progress for this goal will be lost.`}
        confirmLabel="Delete Goal"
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
