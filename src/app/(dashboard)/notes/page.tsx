"use client";

import * as React from "react";
import { useDashboard } from "@/components/dashboard/store";
import {
  Badge,
  Button,
  ConfirmModal,
  Modal,
  NotificationToast,
  inputClass,
} from "@/components/dashboard/ui";
import { FluxButton, FluxCard, FluxStatBlock } from "@/components/dashboard/flux";
import { Icon } from "@/components/dashboard/icons";
import { MarkdownEditor } from "@/components/dashboard/markdown-editor";
import { Markdown, markdownToPlainText } from "@/components/dashboard/markdown";
import type {
  Note,
  ToneKey,
} from "@/lib/dashboard-data";

function notePreview(body: string, maxLength = 160) {
  const plainText = markdownToPlainText(body).replace(/\s+/g, " ").trim();
  if (!plainText) return "Belum ada isi";
  return plainText.length > maxLength
    ? `${plainText.slice(0, maxLength).trimEnd()}...`
    : plainText;
}

export default function NotesPage() {
  const { notes, addNote, updateNote, deleteNote, togglePin } = useDashboard();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [newOpen, setNewOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [selectedNote, setSelected] = React.useState<Note | null>(null);
  const [mobileReading, setMobileReading] = React.useState(false);
  const [noteToDelete, setNoteToDelete] = React.useState<Note | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [newCategory, setNewCategory] = React.useState("Personal");
  const [tone, setTone] = React.useState<ToneKey>("butter");

  const categories = ["All", ...Array.from(new Set(notes.map((note) => note.category)))];
  const filtered = [...notes]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    .filter((note) => {
      const matchesQuery =
        note.title.toLowerCase().includes(query.trim().toLowerCase()) ||
        note.body.toLowerCase().includes(query.trim().toLowerCase());
      const matchesCategory = category === "All" || note.category === category;
      return matchesQuery && matchesCategory;
    });

  const selected = React.useMemo(() => {
    if (selectedNote && notes.some((n) => n.id === selectedNote.id)) {
      return notes.find((n) => n.id === selectedNote.id) ?? selectedNote;
    }
    return filtered[0] ?? null;
  }, [selectedNote, notes, filtered]);

  const pinnedCount = notes.filter((note) => note.pinned).length;

  function resetForm() {
    setTitle("");
    setBody("");
    setNewCategory("Personal");
    setTone("butter");
    setEditingId(null);
  }

  function openNewNote() {
    resetForm();
    setNewOpen(true);
  }

  function startEdit(note: Note) {
    setEditingId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setNewCategory(note.category);
    setTone(note.tone);
    setNewOpen(true);
  }

  function submitNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    if (editingId) {
      updateNote(editingId, {
        title: title.trim(),
        body: body.trim(),
        category: newCategory,
      });
      setToastMessage(`Note "${title.trim()}" updated.`);
      if (selected?.id === editingId) {
        setSelected({
          ...selected,
          title: title.trim(),
          body: body.trim(),
          category: newCategory,
        });
      }
    } else {
      addNote({ title: title.trim(), body: body.trim(), category: newCategory, tone });
      setToastMessage("Note created successfully");
    }
    resetForm();
    setNewOpen(false);
  }

  return (
    <div className="w-full space-y-4 font-sans">
      {/* ============================================================ */}
      {/* HEADER: Title & Quick Actions                                */}
      {/* ============================================================ */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[36px] font-semibold leading-[1.02] tracking-[-0.035em] text-[var(--foreground)] sm:text-[40px]">
            Catatan
          </h1>
          <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
            A minimalist editorial workspace for thoughts, meeting notes, and knowledge captures.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <FluxButton variant="lime" onClick={openNewNote}>
            <Icon name="plus" size={14} />
            <span>New Note</span>
          </FluxButton>
        </div>
      </header>

      {/* ============================================================ */}
      {/* KPI SUMMARY BAR (Open Layout, Kurangi Kotak)                  */}
      {/* ============================================================ */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Total catatan" icon="notes" className="min-h-40">
          <FluxStatBlock label="Di perpustakaan" value={notes.length} unit="catatan" />
        </FluxCard>
        <FluxCard title="Disematkan" icon="pin" className="min-h-40">
          <FluxStatBlock label="Favorit" value={pinnedCount} unit="catatan" />
        </FluxCard>
        <FluxCard title="Kategori" icon="fileText" className="min-h-40">
          <FluxStatBlock label="Terorganisasi" value={categories.length - 1} unit="kategori" />
        </FluxCard>
        <FluxCard title="Terkurasi" icon="filter" tone="dark" className="min-h-40">
          <FluxStatBlock label="Hasil filter" value={filtered.length} unit="catatan" tone="dark" />
        </FluxCard>
      </section>

      {/* ============================================================ */}
      {/* 2-PANEL MASTER-DETAIL LAYOUT (Responsive Mobile Master-Detail)*/}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* PANEL KIRI: Notes Navigation & List (5 cols on lg) */}
        <aside
          className={`space-y-3 lg:col-span-5 xl:col-span-4 ${
            mobileReading ? "hidden lg:block" : "block"
          }`}
        >
          {/* Search Bar */}
          <div className="relative">
            <Icon
              name="search"
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title or content..."
              aria-label="Search notes"
              className={`${inputClass} pl-8`}
            />
          </div>

          {/* Category Filter Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setCategory(val)}
                className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  category === val
                    ? "bg-[#204BD8] text-white shadow-xs"
                    : "border border-border/70 bg-card/80 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {val}
              </button>
            ))}
          </div>

          {/* Notes List */}
          <div className="space-y-3">
            {filtered.map((note) => {
              const isSelected = selected?.id === note.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    setSelected(note);
                    setMobileReading(true);
                  }}
                  className={`w-full rounded-[20px] border p-4 text-left transition-all ${
                    isSelected
                      ? "border-[var(--ink)] bg-[var(--surface)]"
                      : "border-[var(--border)] bg-[var(--surface)] hover:-translate-y-0.5 hover:border-[var(--text-tertiary)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="max-w-[70%] truncate text-xs font-bold text-foreground" title={note.title}>
                      {note.title}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {note.pinned ? (
                        <Icon name="pin" size={11} className="text-[#F25334] fill-[#F25334]" />
                      ) : null}
                      <span className="text-[10px] text-muted-foreground">
                        {note.time}
                      </span>
                    </div>
                  </div>
                  <p
                    className="mt-1 line-clamp-2 max-w-full break-words text-xs leading-relaxed text-muted-foreground font-normal"
                    title={notePreview(note.body)}
                  >
                    {notePreview(note.body)}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant="neutral">{note.category}</Badge>
                  </div>
                </button>
              );
            })}

            {filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                No notes found matching your criteria.
              </div>
            ) : null}
          </div>
        </aside>

        {/* PANEL KANAN: Reader / Editorial Detail View (7 cols on lg) */}
        <main
          className={`rounded-xl border border-border/60 bg-card p-5 sm:p-6 shadow-xs lg:col-span-7 xl:col-span-8 flex flex-col justify-between min-h-[420px] lg:min-h-[500px] ${
            mobileReading ? "block" : "hidden lg:flex"
          }`}
        >
          {selected ? (
            <div className="space-y-6">
              {/* Mobile Back Button */}
              <button
                type="button"
                onClick={() => setMobileReading(false)}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#204BD8] hover:underline lg:hidden"
              >
                <Icon name="arrowRight" size={13} className="rotate-180" />
                <span>Back to notes list</span>
              </button>

              {/* Note Reader Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-4">
                <div className="flex items-center gap-2.5">
                  <Badge variant="blue">{selected.category}</Badge>
                  <span className="text-xs text-muted-foreground font-medium">
                    {selected.time}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => togglePin(selected.id)}
                    aria-label={selected.pinned ? "Unpin note" : "Pin note"}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                      selected.pinned
                        ? "border-[#F25334]/30 bg-[#F25334]/10 text-[#F25334]"
                        : "border-border/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon
                      name="pin"
                      size={12}
                      className={selected.pinned ? "fill-[#F25334]" : ""}
                    />
                    <span>{selected.pinned ? "Pinned" : "Pin"}</span>
                  </button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => startEdit(selected)}
                  >
                    <Icon name="pen" size={12} />
                    <span>Edit</span>
                  </Button>
                  <button
                    type="button"
                    onClick={() => setNoteToDelete(selected)}
                    aria-label="Delete note"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:border-[#F25334]/40 hover:bg-[#F25334]/10 hover:text-[#F25334]"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>

              {/* Note Title & Body */}
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
                  {selected.title}
                </h2>
                <div className="max-w-prose leading-relaxed text-foreground text-sm font-normal">
                  <Markdown content={selected.body} />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <Icon name="notes" size={32} className="text-muted-foreground/40 mb-3" />
              <p className="text-sm font-bold text-foreground">No Note Selected</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Select a note from the left panel or create a new note.
              </p>
            </div>
          )}
        </main>
      </div>

      {/* ============================================================ */}
      {/* FLOATING MODALS & TOASTS                                     */}
      {/* ============================================================ */}
      <ConfirmModal
        open={Boolean(noteToDelete)}
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => {
          if (noteToDelete) {
            deleteNote(noteToDelete.id);
            if (selected?.id === noteToDelete.id) {
              setSelected(null);
            }
            setToastMessage(`Note "${noteToDelete.title}" deleted.`);
            setNoteToDelete(null);
          }
        }}
        title="Delete Note"
        description={`Are you sure you want to delete "${noteToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Note"
        variant="danger"
        icon="trash"
      />

      <NotificationToast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />

      {/* Create / Edit Note Modal */}
      <Modal
        open={newOpen}
        onClose={() => {
          setNewOpen(false);
          resetForm();
        }}
        title={editingId ? "Edit Note" : "Create New Note"}
        wide
      >
        <form onSubmit={submitNote} className="space-y-4">
          <div>
            <label
              htmlFor="note-title"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Title
            </label>
            <input
              id="note-title"
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g., Weekly Strategic Plan"
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="note-category"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Category
            </label>
            <input
              id="note-category"
              list="note-category-options"
              value={newCategory}
              onChange={(event) => setNewCategory(event.target.value)}
              placeholder="e.g., Personal, Work, Strategy"
              className={inputClass}
            />
            <datalist id="note-category-options">
              {categories
                .filter((value) => value !== "All")
                .map((value) => (
                  <option key={value} value={value} />
                ))}
            </datalist>
          </div>
          <div>
            <label
              htmlFor="note-body"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Content (Markdown Supported)
            </label>
            <MarkdownEditor
              id="note-body"
              value={body}
              onChange={setBody}
              placeholder="Write your thoughts... Headings (#), lists (-), checkboxes (- [ ]), and code blocks are supported."
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-border/40">
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setNewOpen(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" size="md" type="submit">
              <Icon name={editingId ? "save" : "plus"} size={14} />
              <span>{editingId ? "Save Changes" : "Create Note"}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
