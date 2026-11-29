"use client";

import * as React from "react";
import { Icon, type IconName } from "@/components/dashboard/icons";
import { Markdown } from "@/components/dashboard/markdown";
import { cn } from "@/lib/utils";

type EditorMode = "write" | "preview";

type TransformState = { value: string; start: number; end: number };

type TransformResult = { value: string; start: number; end: number };

type Transform = (state: TransformState) => TransformResult;

function wrapSelection(
  before: string,
  after: string,
  fallback: string,
): Transform {
  return ({ value, start, end }) => {
    const selected = value.slice(start, end) || fallback;
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    const cursorStart = start + before.length;
    return {
      value: next,
      start: cursorStart,
      end: cursorStart + selected.length,
    };
  };
}

function lineTransform(
  prefix: (line: string, index: number) => string,
): Transform {
  return ({ value, start, end }) => {
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const lineEndRaw = value.indexOf("\n", end);
    const lineEnd = lineEndRaw === -1 ? value.length : lineEndRaw;
    const block = value.slice(lineStart, lineEnd);
    const lines = block.split("\n");
    const nextBlock = lines
      .map((line, index) => (line.trim() ? prefix(line, index) : line))
      .join("\n");
    const next =
      value.slice(0, lineStart) + nextBlock + value.slice(lineEnd);
    return { value: next, start: lineStart, end: lineStart + nextBlock.length };
  };
}

const heading: Transform = lineTransform((line) =>
  `## ${line.replace(/^#{1,6}\s+/, "")}`,
);

const bulletList: Transform = lineTransform((line) =>
  line.startsWith("- ") ? line : `- ${line}`,
);

const numberedList: Transform = lineTransform((line, index) => {
  const stripped = line.replace(/^\d+[.)]\s+/, "");
  return `${index + 1}. ${stripped}`;
});

const checklist: Transform = lineTransform((line) =>
  /^- \[[ xX]\]\s+/.test(line)
    ? line
    : `- [ ] ${line.replace(/^[-*+]\s+/, "")}`,
);

const bold = wrapSelection("**", "**", "bold text");
const italic = wrapSelection("*", "*", "italic text");

const toolbar: Array<{
  icon: IconName;
  label: string;
  transform: Transform;
}> = [
  { icon: "heading", label: "Heading", transform: heading },
  { icon: "bold", label: "Bold", transform: bold },
  { icon: "italic", label: "Italic", transform: italic },
  { icon: "list", label: "Bullet list", transform: bulletList },
  { icon: "listOrdered", label: "Numbered list", transform: numberedList },
  { icon: "checklist", label: "Checklist", transform: checklist },
];

export function MarkdownEditor({
  id,
  value,
  onChange,
  placeholder = "Write your note content...",
  className,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [mode, setMode] = React.useState<EditorMode>("write");
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  function applyTransform(transform: Transform) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const result = transform({
      value,
      start: textarea.selectionStart,
      end: textarea.selectionEnd,
    });
    onChange(result.value);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(result.start, result.end);
    });
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border/80 bg-background/50 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-border/70 bg-muted/30 px-1.5 py-1">
        <div className="flex flex-wrap items-center gap-0.5">
          {toolbar.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => applyTransform(item.transform)}
              disabled={mode === "preview"}
              title={item.label}
              aria-label={item.label}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name={item.icon} size={14} />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-0.5 rounded-md border border-border/70 bg-card/60 p-0.5">
          <button
            type="button"
            onClick={() => setMode("write")}
            aria-pressed={mode === "write"}
            className={cn(
              "inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-bold transition-colors",
              mode === "write"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon name="pen" size={12} />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            aria-pressed={mode === "preview"}
            className={cn(
              "inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-bold transition-colors",
              mode === "preview"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon name="eye" size={12} />
            Preview
          </button>
        </div>
      </div>

      {mode === "write" ? (
        <textarea
          id={id}
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-h-40 w-full resize-y bg-transparent px-3 py-2 font-mono text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/60"
        />
      ) : (
        <div className="min-h-40 px-3 py-2">
          {value.trim() ? (
            <Markdown content={value} />
          ) : (
            <p className="text-sm text-muted-foreground/60">
              Nothing to preview yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
