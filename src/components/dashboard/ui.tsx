"use client";

import Link from "next/link";
import * as React from "react";
import type { ToneKey } from "@/lib/dashboard-data";
import { Icon, type IconName } from "./icons";

// Distracting elements removed — return null so existing references don't break
export function NoiseFixed() {
  return null;
}

export function NoiseImage() {
  return null;
}

export function Marquee() {
  return null;
}

export function Sticker() {
  return null;
}

export function PageHeader({
  title,
  accent,
  description,
  children,
}: {
  title: string;
  accent?: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex w-full flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 flex-1">
        <h1 className="font-sans text-[36px] font-semibold leading-[1.02] tracking-[-0.035em] text-[var(--foreground)] sm:text-[40px]">
          {title}{accent ? <span className="text-[var(--foreground)]"> {accent}</span> : null}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
        ) : null}
      </div>
      {children ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">{children}</div>
      ) : null}
    </header>
  );
}

export function SectionTitle({
  title,
  action,
  href,
  onAction,
  icon,
}: {
  title: string;
  action?: string;
  href?: string;
  onAction?: () => void;
  icon?: IconName;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[15px] font-bold tracking-[-0.015em] text-foreground sm:text-base">
          {title}
        </h2>
      </div>
      {action ? (
        href ? (
          <Link
            href={href}
            className="group inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-[#204BD8]"
          >
            <span>{action}</span>
            <Icon
              name={icon || "arrowRight"}
              size={13}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        ) : (
          <button
            type="button"
            onClick={onAction}
            className="group inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-[#204BD8]"
          >
            <span>{action}</span>
            {icon ? <Icon name={icon} size={13} /> : null}
          </button>
        )
      ) : null}
    </div>
  );
}

export type ButtonTone =
  | "ink"
  | "lime"
  | "cream"
  | "orange"
  | "forest"
  | "ghost";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  const sizes: Record<ButtonSize, string> = {
    sm: "h-10 px-4 text-[13px] gap-2 rounded-full",
    md: "h-11 px-5 text-[13px] font-semibold gap-2 rounded-full",
    lg: "h-12 px-6 text-[14px] font-semibold gap-2 rounded-full",
  };

  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-[var(--lime)] text-[var(--lime-ink)] hover:brightness-[0.96] border border-transparent focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
    secondary:
      "bg-[var(--surface)] text-[var(--foreground)] border border-[var(--border)] hover:bg-[var(--surface-muted)] focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
    ghost:
      "bg-transparent text-[var(--text-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-muted)] border border-transparent focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
    danger:
      "bg-[var(--danger)] text-white hover:brightness-95 border border-transparent focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
    success:
      "bg-[var(--lime)] text-[var(--lime-ink)] hover:brightness-[0.96] border border-transparent focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
  };

  return `inline-flex items-center justify-center font-semibold transition-all disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] outline-none ${sizes[size]} ${variants[variant]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: React.ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      type="button"
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}

export function btn(tone: ButtonTone = "ink", extra = "") {
  const tones: Record<ButtonTone, string> = {
    ink: "bg-[#204BD8] text-white hover:bg-[#204BD8]/90 shadow-xs border border-transparent",
    lime: "bg-[#20D646] text-white hover:bg-[#20D646]/90 shadow-xs border border-transparent",
    cream: "bg-card/90 text-foreground border border-border/70 hover:bg-muted hover:border-border shadow-xs",
    orange: "bg-[#F25334] text-white hover:bg-[#F25334]/90 shadow-xs border border-transparent",
    forest: "bg-[#204BD8] text-white hover:bg-[#204BD8]/90 shadow-xs border border-transparent",
    ghost: "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70 border border-transparent",
  };

  return `inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] ${tones[tone]} ${extra}`;
}

export function HardButton({
  tone = "ink",
  className = "",
  children,
  ...props
}: React.ComponentProps<"button"> & { tone?: ButtonTone }) {
  return (
    <button type="button" className={btn(tone, className)} {...props}>
      {children}
    </button>
  );
}

export function Pill({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex h-8 items-center gap-1 rounded-full bg-[var(--surface-muted)] px-3 text-[12px] font-semibold text-[var(--text-secondary)] ${className}`}
    >
      {children}
    </span>
  );
}

export type BadgeVariant = "neutral" | "green" | "orange" | "blue";

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  const variants: Record<BadgeVariant, string> = {
    neutral: "bg-[var(--surface-muted)] text-[var(--text-secondary)]",
    green: "bg-[var(--lime)] text-[var(--lime-ink)]",
    orange: "bg-[var(--lavender)] text-[var(--lavender-ink)]",
    blue: "bg-[var(--ink)] text-white",
  };

  return (
    <span
      className={`inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-semibold ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function MetricRow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border/40 py-5 sm:grid-cols-4 sm:gap-8 sm:divide-x sm:divide-border/40 sm:py-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function MetricItem({
  label,
  value,
  detail,
  accent,
  className = "",
}: {
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  accent?: "green" | "orange" | "blue" | "neutral";
  icon?: IconName;
  className?: string;
}) {
  const accentColor =
    accent === "green"
      ? "text-[#20D646]"
      : accent === "orange"
        ? "text-[#F25334]"
        : accent === "blue"
          ? "text-[#204BD8]"
          : "text-foreground";

  return (
    <div
      className={`flex flex-col min-w-0 sm:px-5 sm:first:pl-0 sm:last:pr-0 ${className}`}
    >
      <span className="truncate text-xs font-medium text-muted-foreground">
        {label}
      </span>
      <div
        className={`mt-1.5 truncate text-2xl font-bold tabular-nums tracking-tight sm:text-3xl ${accentColor}`}
      >
        {value}
      </div>
      {detail ? (
        <div className="mt-1 truncate text-xs text-muted-foreground/75">
          {detail}
        </div>
      ) : null}
    </div>
  );
}

export function Progress({
  value,
  className = "",
  barClassName = "bg-[#204BD8]",
  height = "h-2",
}: {
  value: number | null;
  className?: string;
  barClassName?: string;
  height?: string;
}) {
  const safe = value == null ? 0 : Math.min(100, Math.max(0, value));
  return (
    <div
      className={`${height} w-full overflow-hidden rounded-full bg-muted/70 ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ease-out ${barClassName}`}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}

export function Avatar({
  name,
  src,
  className = "h-8 w-8",
}: {
  name: string;
  src?: string | null;
  tone?: ToneKey;
  className?: string;
}) {
  const [erroredSrc, setErroredSrc] = React.useState<string | null>(null);

  const initials = (name || "U")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const validSrc =
    src && !src.includes("isnscgngbvupzzswzafy.supabase.co") ? src : null;
  const showImage = Boolean(validSrc && erroredSrc !== validSrc);

  return (
    <span
      suppressHydrationWarning
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/80 bg-muted text-foreground ${className}`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={validSrc!}
          alt=""
          onError={() => setErroredSrc(validSrc)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="text-xs font-bold uppercase tracking-wider text-foreground">
          {initials}
        </span>
      )}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full border border-border transition-colors focus:outline-none focus:ring-2 focus:ring-ring ${
        checked ? "bg-primary" : "bg-muted"
      }`}
    >
      <span
        className={`block h-5 w-5 rounded-full bg-background shadow-xs transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export const inputClass =
  "h-11 w-full rounded-[16px] border border-[var(--border)] bg-[var(--surface)] px-4 text-[13px] font-medium text-[var(--foreground)] placeholder:text-[var(--text-tertiary)] transition-colors outline-none focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/20";

export const textareaClass =
  "min-h-24 w-full rounded-[16px] resize-y border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[13px] font-medium text-[var(--foreground)] placeholder:text-[var(--text-tertiary)] transition-colors outline-none focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/20";

export const selectClass =
  "h-11 w-full rounded-[16px] border border-[var(--border)] bg-[var(--surface)] px-4 text-[13px] font-medium text-[var(--foreground)] transition-colors outline-none focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/20";

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
  size,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
  size?: "default" | "wide" | "xl";
}) {
  const resolvedSize = size ?? (wide ? "wide" : "default");
  const widthClass =
    resolvedSize === "xl"
      ? "max-w-4xl"
      : resolvedSize === "wide"
        ? "max-w-3xl"
        : "max-w-lg";
  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-border/60 bg-card/95 p-6 text-card-foreground shadow-2xl backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200 ${widthClass}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-border/50 pb-3">
          <div className="min-w-0">
            <span className="mb-1.5 block h-0.5 w-7 rounded-full bg-[#204BD8]" />
            <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border/60 px-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Icon name="close" size={14} />
            <span>Close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = "Confirm Action",
  description = "Are you sure you want to continue with this action?",
  confirmLabel = "Yes, Continue",
  cancelLabel = "Cancel",
  variant = "danger",
  icon = "trash",
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary" | "warning";
  icon?: IconName;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border/60 bg-card/95 p-5 text-card-foreground shadow-2xl backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
              variant === "danger"
                ? "border-[#F25334]/30 bg-[#F25334]/10 text-[#F25334]"
                : variant === "warning"
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "border-[#204BD8]/30 bg-[#204BD8]/10 text-[#204BD8]"
            }`}
          >
            <Icon name={icon} size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold tracking-tight text-foreground">
              {title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-border/50 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border/60 px-3.5 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-muted"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold shadow-xs transition-colors ${
              variant === "danger"
                ? "bg-[#F25334] text-white hover:bg-[#F25334]/90"
                : variant === "warning"
                  ? "bg-amber-600 text-white hover:bg-amber-700"
                  : "bg-[#204BD8] text-white hover:bg-[#204BD8]/90"
            }`}
          >
            <Icon name={icon} size={13} />
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function NotificationModal({
  open,
  onClose,
  title = "Notification",
  message,
  type = "success",
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  type?: "success" | "info" | "warning" | "error";
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const iconName: IconName =
    type === "success"
      ? "checkCircle"
      : type === "warning"
        ? "activity"
        : type === "error"
          ? "trash"
          : "info";

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/40 p-4 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border/60 bg-card/95 p-5 text-card-foreground shadow-2xl backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
              type === "success"
                ? "border-[#20D646]/30 bg-[#20D646]/10 text-[#20D646]"
                : type === "warning"
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : type === "error"
                    ? "border-[#F25334]/30 bg-[#F25334]/10 text-[#F25334]"
                    : "border-[#204BD8]/30 bg-[#204BD8]/10 text-[#204BD8]"
            }`}
          >
            <Icon name={iconName} size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold tracking-tight text-foreground">
              {title}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-4 flex justify-end border-t border-border/50 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#204BD8] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#204BD8]/90"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

export function NotificationToast({
  message,
  onClose,
  actionLabel,
  onAction,
}: {
  message: string | null;
  onClose: () => void;
  actionLabel?: string;
  onAction?: () => void;
}) {
  React.useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => onClose(), 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex max-w-sm items-center justify-between gap-3 rounded-xl border border-[#20D646]/30 bg-card/95 p-3 text-xs font-bold text-foreground shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 duration-200">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#20D646]/30 bg-[#20D646]/10 text-[#20D646]">
          <Icon name="check" size={12} strokeWidth={2.5} />
        </span>
        <span className="truncate">{message}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={() => {
              onAction();
              onClose();
            }}
            className="text-[11px] font-bold text-[#204BD8] underline underline-offset-2 hover:text-[#1839A8]"
          >
            {actionLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemberitahuan"
          className="text-[11px] font-bold text-muted-foreground underline hover:text-foreground"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon = "inbox",
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-muted/25 px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-border/50 bg-card/90 text-muted-foreground shadow-xs">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <p className="text-base font-bold text-foreground">{title}</p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {actionLabel && onAction ? (
        <Button size="sm" onClick={onAction}>
          <Icon name="plus" size={13} />
          <span>{actionLabel}</span>
        </Button>
      ) : null}
    </div>
  );
}

export function Skeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-muted/70 ${className}`}
    />
  );
}

export function SkeletonCard({
  rows = 3,
}: {
  rows?: number;
}) {
  return (
    <div
      aria-label="Memuat konten"
      className="rounded-2xl border border-border/50 bg-card p-5 shadow-xs"
    >
      <Skeleton className="h-4 w-28" />
      <div className="mt-5 space-y-3">
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton
            key={index}
            className={`h-3 ${index === rows - 1 ? "w-2/3" : "w-full"}`}
          />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({
  title = "Tidak dapat memuat data",
  description,
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-danger/20 bg-danger-soft/40 px-6 py-10 text-center"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-danger/20 bg-card text-danger">
        <Icon name="activity" size={18} />
      </span>
      <p className="mt-3 text-sm font-bold text-foreground">{title}</p>
      {description ? (
        <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {onRetry ? (
        <Button
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={onRetry}
        >
          <Icon name="reset" size={13} />
          <span>Coba lagi</span>
        </Button>
      ) : null}
    </div>
  );
}

export function StatusBreakdown({
  todo,
  inProgress,
  completed,
  onSelect,
}: {
  todo: number;
  inProgress: number;
  completed: number;
  onSelect?: (status: "todo" | "doing" | "done") => void;
}) {
  const items: Array<{
    status: "todo" | "doing" | "done";
    label: string;
    value: number;
  }> = [
    { status: "todo", label: "To Do", value: todo },
    { status: "doing", label: "Dalam Proses", value: inProgress },
    { status: "done", label: "Selesai", value: completed },
  ];

  return (
    <div className="grid grid-cols-3 divide-x divide-border/50 rounded-xl border border-border/50 bg-card">
      {items.map((item) => (
        <button
          key={item.status}
          type="button"
          onClick={() => onSelect?.(item.status)}
          disabled={!onSelect}
          className="min-h-12 px-2 text-center outline-none transition-colors enabled:hover:bg-muted/50 enabled:focus-visible:ring-2 enabled:focus-visible:ring-ring"
        >
          <span className="block text-lg font-bold tabular-nums text-foreground">
            {item.value}
          </span>
          <span className="mt-0.5 block text-[10px] font-semibold text-muted-foreground">
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  tone = "sand",
  icon,
  large = false,
  className = "",
}: {
  label: string;
  value: string;
  detail: string;
  tone?: ToneKey;
  icon?: IconName;
  large?: boolean;
  className?: string;
}) {
  const tones: Record<
    ToneKey,
    { stripe: string; chip: string; label: string; value: string; detail: string }
  > = {
    sand: {
      stripe: "bg-foreground/20",
      chip: "border-border/50 bg-muted/60 text-muted-foreground",
      label: "text-muted-foreground",
      value: "text-foreground",
      detail: "text-muted-foreground",
    },
    lime: {
      stripe: "bg-[#20D646]",
      chip: "border-[#20D646]/25 bg-[#20D646]/10 text-[#20D646]",
      label: "text-muted-foreground",
      value: "text-foreground",
      detail: "text-muted-foreground",
    },
    mint: {
      stripe: "bg-[#20D646]",
      chip: "border-[#20D646]/25 bg-[#20D646]/10 text-[#20D646]",
      label: "text-muted-foreground",
      value: "text-foreground",
      detail: "text-muted-foreground",
    },
    butter: {
      stripe: "bg-[#204BD8]",
      chip: "border-[#204BD8]/25 bg-[#204BD8]/10 text-[#204BD8]",
      label: "text-muted-foreground",
      value: "text-foreground",
      detail: "text-muted-foreground",
    },
    forest: {
      stripe: "bg-[#204BD8]",
      chip: "border-[#204BD8]/25 bg-[#204BD8]/10 text-[#204BD8]",
      label: "text-muted-foreground",
      value: "text-foreground",
      detail: "text-muted-foreground",
    },
    blush: {
      stripe: "bg-[#F25334]",
      chip: "border-[#F25334]/25 bg-[#F25334]/10 text-[#F25334]",
      label: "text-muted-foreground",
      value: "text-foreground",
      detail: "text-muted-foreground",
    },
    clay: {
      stripe: "bg-[#F25334]",
      chip: "border-[#F25334]/25 bg-[#F25334]/10 text-[#F25334]",
      label: "text-muted-foreground",
      value: "text-foreground",
      detail: "text-muted-foreground",
    },
  };
  const style = tones[tone] || tones.sand;

  return (
    <div
      className={`card-interactive relative flex flex-col justify-between overflow-hidden rounded-xl border border-border/40 bg-card/90 p-4 shadow-xs backdrop-blur-xs sm:p-5 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-[3px] ${style.stripe}`}
      />
      <div className="flex items-center gap-2.5">
        {icon ? (
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${style.chip}`}
          >
            <Icon name={icon} size={14} />
          </span>
        ) : null}
        <p className={`truncate text-[10px] font-bold uppercase tracking-[0.16em] ${style.label}`}>
          {label}
        </p>
      </div>

      {/* Main Value and Supporting Detail - tabular figures, tightened tracking */}
      <div className="mt-4 pt-1">
        <p
          className={`font-extrabold tabular-nums tracking-[-0.03em] ${large ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"} ${style.value}`}
        >
          {value}
        </p>
        <p className={`mt-1.5 text-[11px] font-medium leading-snug ${style.detail}`}>
          {detail}
        </p>
      </div>
    </div>
  );
}
