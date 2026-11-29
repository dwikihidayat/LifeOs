"use client";

import * as React from "react";
import { Icon, type IconName } from "./icons";

export type FluxCardTone = "surface" | "dark" | "lime";

export function FluxCard({
  title,
  icon,
  children,
  tone = "surface",
  className = "",
  action,
}: {
  title: string;
  icon: IconName;
  children: React.ReactNode;
  tone?: FluxCardTone;
  className?: string;
  action?: React.ReactNode;
}) {
  const tones = {
    surface:
      "bg-[var(--surface)] text-[var(--foreground)]",
    dark:
      "bg-[var(--ink)] text-[var(--sidebar-foreground)]",
    lime:
      "bg-[var(--lime)] text-[var(--lime-ink)]",
  };

  return (
    <section
      className={`rounded-[24px] p-6 ${tones[tone]} ${className}`}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <FluxIconBadge icon={icon} tone={tone === "surface" ? "lavender" : "lime"} />
          <h2 className="truncate text-[16px] font-semibold text-inherit">{title}</h2>
        </div>
        {action ?? (
          <button
            type="button"
            aria-label={`Opsi ${title}`}
            title={`Opsi ${title}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-inherit opacity-70 hover:opacity-100"
          >
            <Icon name="menu" size={18} />
          </button>
        )}
      </header>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function FluxIconBadge({
  icon,
  tone = "lavender",
  size = "md",
}: {
  icon: IconName;
  tone?: "lavender" | "lime" | "neutral";
  size?: "sm" | "md";
}) {
  const tones = {
    lavender: "bg-[var(--lavender)] text-[var(--lavender-ink)]",
    lime: "bg-[var(--lime)] text-[var(--lime-ink)]",
    neutral: "bg-[var(--surface-muted)] text-[var(--foreground)]",
  };
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-[14px] ${tones[tone]} ${
        size === "sm" ? "h-9 w-9" : "h-10 w-10"
      }`}
    >
      <Icon name={icon} size={size === "sm" ? 16 : 18} />
    </span>
  );
}

export function FluxStatBlock({
  label,
  value,
  unit,
  delta,
  tone = "surface",
  className = "",
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  delta?: string;
  tone?: FluxCardTone;
  className?: string;
}) {
  const displayValue = value === null || value === undefined || value === "" ? "-" : value;
  const textTone =
    tone === "dark"
      ? "text-[var(--sidebar-foreground)]"
      : tone === "lime"
        ? "text-[var(--lime-ink)]"
        : "text-[var(--foreground)]";

  return (
    <div className={className}>
      <p className={`text-[13px] font-medium ${tone === "surface" ? "text-[var(--text-secondary)]" : "text-inherit opacity-70"}`}>
        {label}
      </p>
      <div className="mt-2 flex items-end gap-2">
        <span className={`text-[56px] font-medium leading-none tracking-[-0.04em] tabular-nums ${textTone}`}>
          {displayValue}
        </span>
        {unit ? (
          <span className={`mb-1 text-[14px] ${tone === "surface" ? "text-[var(--text-secondary)]" : "text-inherit opacity-75"}`}>
            {unit}
          </span>
        ) : null}
        {delta ? (
          <span className="mb-1 ml-auto rounded-full bg-[var(--lime)] px-2.5 py-1 text-[12px] font-semibold text-[var(--lime-ink)]">
            {delta}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export type FluxButtonVariant = "lime" | "ink" | "secondary" | "ghost" | "danger";

export function fluxButtonClasses(
  variant: FluxButtonVariant = "lime",
  size: "sm" | "md" | "lg" = "md",
  className = "",
) {
  const heights = {
    sm: "h-10 px-4 text-[13px]",
    md: "h-11 px-5 text-[13px]",
    lg: "h-12 px-6 text-[14px]",
  };
  const variants = {
    lime: "bg-[var(--lime)] text-[var(--lime-ink)] hover:brightness-[0.96]",
    ink: "bg-[var(--ink)] text-white hover:bg-[var(--ink-2)]",
    secondary: "border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-muted)]",
    ghost: "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]",
    danger: "bg-[var(--destructive)] text-[var(--lime-ink)] hover:brightness-95",
  };
  return `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,color,opacity,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 ${heights[size]} ${variants[variant]} ${className}`;
}

export function FluxButton({
  variant = "lime",
  size = "md",
  className = "",
  children,
  ...props
}: React.ComponentProps<"button"> & {
  variant?: FluxButtonVariant;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <button type="button" className={fluxButtonClasses(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

export function FluxBadge({
  children,
  tone = "lime",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "lime" | "lavender" | "neutral" | "ink";
  className?: string;
}) {
  const tones = {
    lime: "bg-[var(--lime)] text-[var(--lime-ink)]",
    lavender: "bg-[var(--lavender)] text-[var(--lavender-ink)]",
    neutral: "bg-[var(--surface-muted)] text-[var(--text-secondary)]",
    ink: "bg-[var(--ink)] text-white",
  };
  return (
    <span className={`inline-flex h-8 items-center rounded-full px-3 text-[12px] font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export const fluxInputClass =
  "h-11 w-full rounded-[16px] border border-[var(--border)] bg-[var(--surface)] px-4 text-[13px] text-[var(--foreground)] placeholder:text-[var(--text-tertiary)] outline-none transition-colors focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/20";

export const fluxTextareaClass =
  "min-h-24 w-full resize-y rounded-[16px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[13px] text-[var(--foreground)] placeholder:text-[var(--text-tertiary)] outline-none transition-colors focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/20";

export function FluxProgress({
  value,
  label,
  detail,
  tone = "lime",
}: {
  value: number | null;
  label: string;
  detail?: string;
  tone?: "lime" | "lavender" | "ink";
}) {
  const safe = value == null ? null : Math.min(100, Math.max(0, value));
  const colors = {
    lime: "bg-[var(--lime)]",
    lavender: "bg-[var(--lavender)]",
    ink: "bg-[var(--ink)]",
  };
  return (
    <div>
      <div className="mb-2 flex items-end justify-between gap-3">
        <p className="text-[28px] font-medium leading-none tabular-nums text-[var(--foreground)]">
          {safe == null ? "-" : `${safe}%`}
        </p>
        <div className="text-right">
          <p className="text-[13px] font-semibold text-[var(--foreground)]">{label}</p>
          {detail ? <p className="text-[12px] text-[var(--text-tertiary)]">{detail}</p> : null}
        </div>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safe ?? undefined}
        className="h-3 overflow-hidden rounded-full bg-[var(--surface-muted)]"
      >
        {safe != null ? (
          <div
            className={`h-full rounded-full transition-[width] duration-200 ${colors[tone]}`}
            style={{ width: `${safe}%` }}
          />
        ) : null}
      </div>
    </div>
  );
}

export function FluxSkeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[16px] bg-[var(--surface-muted)] ${className}`}
    />
  );
}
