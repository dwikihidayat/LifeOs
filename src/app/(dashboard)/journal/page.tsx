"use client";

import * as React from "react";
import { useDashboard } from "@/components/dashboard/store";
import {
  ConfirmModal,
  Modal,
  NotificationToast,
  PageHeader,
  EmptyState,
  SectionTitle,
  inputClass,
  selectClass,
} from "@/components/dashboard/ui";
import { FluxButton, FluxCard, FluxStatBlock } from "@/components/dashboard/flux";
import { Icon } from "@/components/dashboard/icons";
import { MarkdownEditor } from "@/components/dashboard/markdown-editor";
import { Markdown, markdownToPlainText } from "@/components/dashboard/markdown";
import { localDateKey, useCurrentDate } from "@/hooks/use-current-date";
import { getWeekMoodKeys, getWeekMoods } from "@/lib/journal";
import {
  type JournalEntry,
  type ToneKey,
} from "@/lib/dashboard-data";

const prompts = [
  "What made you feel focused and energized today?",
  "What friction or blocker did you navigate through?",
  "Describe a small achievement worth remembering.",
  "What priority will make tomorrow feel calm and productive?",
];
const moods = ["Calm", "Grateful", "Inspired", "Tired", "Hopeful"];

export default function JournalPage() {
  const { journal, healthLogs, addJournal, updateJournal, deleteJournal } = useDashboard();
  const [newOpen, setNewOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<JournalEntry | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [entryToDelete, setEntryToDelete] = React.useState<JournalEntry | null>(null);
  const [title, setTitle] = React.useState("");
  const [excerpt, setExcerpt] = React.useState("");
  const [mood, setMood] = React.useState("Calm");
  const [tone, setTone] = React.useState<ToneKey>("mint");
  const [promptIndex, setPromptIndex] = React.useState<number | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const today = useCurrentDate();
  const todayKey = today ? localDateKey(today) : "";
  const weekMoodKeys = getWeekMoodKeys(today);
  const weekMood = getWeekMoods(today, journal);
  const todayMood =
    healthLogs.find((log) => log.log_date === todayKey)?.mood ?? "Belum dicatat";
  const writtenDates = new Set(
    journal.map((entry) => entry.dateKey).filter((date): date is string => Boolean(date)),
  );
  let writingStreak = 0;
  if (today) {
    const streakCursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!writtenDates.has(todayKey)) streakCursor.setDate(streakCursor.getDate() - 1);
    while (true) {
      const dateKey = localDateKey(streakCursor);
      if (!writtenDates.has(dateKey)) break;
      writingStreak += 1;
      streakCursor.setDate(streakCursor.getDate() - 1);
    }
  }

  const promptSeed = todayKey
    ? todayKey.split("-").join("").split("").reduce((sum, digit) => sum + Number(digit), 0)
    : 0;
  const currentPrompt =
    prompts[((promptIndex ?? promptSeed) + promptSeed) % prompts.length];

  function submitEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    if (editingId) {
      updateJournal(editingId, {
        title: title.trim(),
        excerpt: excerpt.trim(),
        mood,
      });
      setToastMessage(`Journal entry "${title.trim()}" updated.`);
    } else {
      addJournal({ title: title.trim(), excerpt: excerpt.trim(), mood, tone });
      setToastMessage(`Journal entry "${title.trim()}" saved.`);
    }
    setTitle("");
    setExcerpt("");
    setMood("Calm");
    setTone("mint");
    setEditingId(null);
    setNewOpen(false);
  }

  function openWithPrompt() {
    setEditingId(null);
    setTitle(currentPrompt);
    setNewOpen(true);
  }

  function startEdit(entry: JournalEntry) {
    setEditingId(entry.id);
    setTitle(entry.title);
    setExcerpt(entry.excerpt);
    setMood(entry.mood);
    setSelected(null);
    setNewOpen(true);
  }

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Jurnal"
        accent=""
        description="A quiet daily space to record insights, reflect on milestones, and align your thoughts."
      >
        <FluxButton
          variant="secondary"
          type="button"
          onClick={() => setPromptIndex((index) => (index ?? 0) + 1)}
          className="inline-flex items-center gap-1.5 border border-border bg-card/60 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted hover:border-foreground/30 transition-colors shadow-xs rounded-lg"
        >
          <Icon name="sparkles" size={14} />
          <span>Ganti Prompt</span>
        </FluxButton>
        <FluxButton
          variant="lime"
          onClick={() => {
            setEditingId(null);
            setNewOpen(true);
          }}
        >
          <Icon name="pen" size={14} />
          <span>Tulis jurnal</span>
        </FluxButton>
      </PageHeader>

      {/* Journal Statistics (Open KPI Summary Bar) */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Entri" icon="journal" className="min-h-40">
          <FluxStatBlock label="Tercatat" value={journal.length} unit="entri" />
        </FluxCard>
        <FluxCard title="Minggu ini" icon="calendar" className="min-h-40">
          <FluxStatBlock label="Hari dicatat" value={`${weekMood.filter(Boolean).length}/7`} />
        </FluxCard>
        <FluxCard title="Mood hari ini" icon="activity" className="min-h-40">
          <FluxStatBlock label="Refleksi" value={todayMood} />
        </FluxCard>
        <FluxCard title="Streak menulis" icon="flame" tone="dark" className="min-h-40">
          <FluxStatBlock label="Beruntun" value={writingStreak} unit="hari" tone="dark" />
        </FluxCard>
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Entries Timeline (8 cols) */}
        <section className="border border-border/60 bg-card/90 p-5 shadow-xs xl:col-span-8 rounded-2xl">
          <SectionTitle
            title="Recent Journal Entries"
            action={`${journal.length} entries`}
          />
          <div className="space-y-3">
            {journal.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelected(entry)}
                className="card-interactive w-full text-left border border-border/60 p-4 hover:border-foreground/30 hover:bg-muted/30 transition-all group rounded-xl"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-2">
                  <span className="text-xs font-bold text-muted-foreground">
                    {entry.date}
                  </span>
                  <span className="rounded-md border border-border/60 bg-muted px-2 py-0.5 text-[10px] font-bold text-foreground">
                    {entry.mood}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-base font-semibold tracking-tight text-foreground group-hover:text-[#204BD8] transition-colors">
                  {entry.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                  {markdownToPlainText(entry.excerpt) || "No content."}
                </p>
              </button>
            ))}
            {journal.length === 0 ? (
              <EmptyState
                title="Mulai jurnal pertamamu"
                description="Catat perasaan, pencapaian, atau refleksi hari ini."
                icon="journal"
                actionLabel="Tulis jurnal"
                onAction={() => setNewOpen(true)}
              />
            ) : null}
          </div>
        </section>

        {/* Reflection Prompts & Weekly Mood (4 cols) */}
        <aside className="space-y-4 xl:col-span-4">
          <section className="glass-surface border border-border/60 p-5 shadow-xs rounded-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#204BD8]">
              Daily Reflection Prompt
            </p>
            <h3 className="mt-1.5 font-serif italic text-base font-medium text-foreground leading-snug">
              &ldquo;{currentPrompt}&rdquo;
            </h3>
            <button
              type="button"
              onClick={openWithPrompt}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#204BD8] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#204BD8]/90 transition-colors shadow-xs"
            >
              <Icon name="pen" size={14} />
              <span>Write Response</span>
            </button>
          </section>

          <section className="border border-border/60 bg-card/90 p-5 shadow-xs rounded-2xl">
            <SectionTitle title="Emotional Arc" />
            <div className="flex items-end justify-between gap-1.5 mt-2">
              {weekMood.map((dayMood, index) => (
                <div
                  key={weekMoodKeys[index]}
                  className="flex flex-1 flex-col items-center justify-center border border-border/50 bg-muted/30 p-2 text-center rounded-lg"
                >
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">
                    {["Sen","Sel","Rab","Kam","Jum","Sab","Min"][index]}
                  </span>
                  <span className="mt-1 text-xs font-bold text-foreground">
                    {dayMood ? dayMood.slice(0, 1) : "—"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {/* Entry Reader Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? "Journal Entry"}
        wide
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-dashed border-border/60 pb-2 text-xs">
              <span className="font-semibold text-muted-foreground">{selected.date}</span>
              <span className="rounded-md border border-dashed border-border/70 bg-muted px-2 py-0.5 font-bold text-foreground">
                Mood: {selected.mood}
              </span>
            </div>
            <div className="max-h-[60vh] overflow-y-auto pr-1">
              <Markdown content={selected.excerpt} />
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-dashed border-border/60">
              <button
                type="button"
                onClick={() => setEntryToDelete(selected)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
              >
                <Icon name="trash" size={13} />
                <span>Delete</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(selected)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted transition-colors"
                >
                  <Icon name="pen" size={13} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 shadow-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* New Entry Modal */}
      <Modal
        open={newOpen}
        onClose={() => {
          setNewOpen(false);
          setEditingId(null);
        }}
        title={editingId ? "Edit Journal Entry" : "New Journal Entry"}
      >
        <form onSubmit={submitEntry} className="space-y-4">
          <div>
            <label htmlFor="journal-title" className="mb-1 block text-xs font-bold text-foreground">
              Title / Prompt
            </label>
            <input
              id="journal-title"
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g., Evening reflection..."
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="journal-mood" className="mb-1 block text-xs font-bold text-foreground">
              Mood
            </label>
            <select
              id="journal-mood"
              value={mood}
              onChange={(event) => setMood(event.target.value)}
              className={selectClass}
            >
              {moods.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="journal-body" className="mb-1 block text-xs font-bold text-foreground">
              Reflection
            </label>
            <MarkdownEditor
              id="journal-body"
              value={excerpt}
              onChange={setExcerpt}
              placeholder="What is on your mind today?... Markdown is supported."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-dashed border-border/60">
            <button
              type="button"
              onClick={() => {
                setNewOpen(false);
                setEditingId(null);
              }}
              className="rounded-lg border border-border px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
            >
              <Icon name="plus" size={14} />
              <span>{editingId ? "Save Changes" : "Save Entry"}</span>
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(entryToDelete)}
        onClose={() => setEntryToDelete(null)}
        onConfirm={() => {
          if (entryToDelete) {
            deleteJournal(entryToDelete.id);
            if (selected?.id === entryToDelete.id) setSelected(null);
            setToastMessage(`Journal entry "${entryToDelete.title}" deleted.`);
            setEntryToDelete(null);
          }
        }}
        title="Delete Journal Entry"
        description={`Are you sure you want to delete "${entryToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Entry"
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
