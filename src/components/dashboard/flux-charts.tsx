"use client";

import * as React from "react";

export type FluxBubbleDatum = {
  label: string;
  value: number;
  tone?: "lime" | "lavender" | "ink";
};

export function BubbleCluster({
  data,
  unit,
  className = "",
}: {
  data: FluxBubbleDatum[];
  unit?: string;
  className?: string;
}) {
  const usable = data.filter((item) => Number.isFinite(item.value) && item.value >= 0);
  const max = usable.length ? Math.max(...usable.map((item) => item.value), 1) : 1;
  if (usable.length === 0) {
    return <FluxChartEmpty message="Belum ada data untuk ditampilkan." className={className} />;
  }

  const toneClass = {
    lime: "bg-[var(--lime)] text-[var(--lime-ink)]",
    lavender: "bg-[var(--lavender)] text-[var(--lavender-ink)]",
    ink: "bg-[var(--ink)] text-white",
  };

  return (
    <div
      className={`flex min-h-52 items-end justify-center gap-2 overflow-hidden ${className}`}
      role="img"
      aria-label={`Klaster nilai: ${usable.map((item) => `${item.label} ${item.value}`).join(", ")}`}
    >
      {usable.slice(0, 4).map((item, index) => {
        const size = 72 + (item.value / max) * 84;
        const tone = item.tone ?? (index === 0 ? "lime" : index === 1 ? "lavender" : "ink");
        return (
          <div
            key={`${item.label}-${index}`}
            title={`${item.label}: ${item.value}${unit ? ` ${unit}` : ""}`}
            className={`relative flex shrink-0 flex-col items-center justify-center rounded-full text-center ${toneClass[tone]}`}
            style={{
              width: `${size}px`,
              height: `${size}px`,
              marginLeft: index === 0 ? 0 : "-14px",
            }}
          >
            <span className="text-[22px] font-semibold leading-none tabular-nums">{item.value}</span>
            {unit ? <span className="mt-1 text-[11px]">{unit}</span> : null}
            <span className="mt-1 max-w-[72%] truncate text-[11px] font-medium">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export type DotMatrixDatum = {
  date: string;
  value: number | null;
};

export function DotMatrix({
  data,
  columns = 7,
  className = "",
}: {
  data: DotMatrixDatum[];
  columns?: number;
  className?: string;
}) {
  if (data.length === 0) {
    return <FluxChartEmpty message="Belum ada riwayat untuk ditampilkan." className={className} />;
  }

  const valid = data.filter((item) => item.value != null && Number.isFinite(item.value));
  const max = valid.length ? Math.max(...valid.map((item) => item.value as number), 1) : 1;

  return (
    <div className={className}>
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(8px, 1fr))` }}
        role="img"
        aria-label={`Matriks aktivitas untuk ${data.length} periode`}
      >
        {data.map((item, index) => {
          const ratio = item.value == null ? 0 : Math.min(1, item.value / max);
          const hasData = item.value != null;
          return (
            <button
              key={`${item.date}-${index}`}
              type="button"
              title={hasData ? `${item.date}: ${item.value}` : `${item.date}: tidak ada data`}
              aria-label={hasData ? `${item.date}: ${item.value}` : `${item.date}: tidak ada data`}
              className={`aspect-square min-h-3 min-w-3 rounded-full border transition-[opacity,transform] duration-150 hover:scale-110 ${
                hasData
                  ? "border-transparent bg-[var(--lavender)]"
                  : "border-[var(--border)] bg-transparent"
              }`}
              style={hasData ? { opacity: 0.24 + ratio * 0.76 } : undefined}
            />
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-[12px] text-[var(--text-tertiary)]">
        <span>Lebih sedikit</span>
        <div className="flex gap-1" aria-hidden="true">
          {[0.25, 0.5, 0.75, 1].map((opacity) => (
            <span
              key={opacity}
              className="h-3 w-3 rounded-full bg-[var(--lavender)]"
              style={{ opacity }}
            />
          ))}
        </div>
        <span>Lebih banyak</span>
      </div>
    </div>
  );
}

export type PairedBarDatum = {
  label: string;
  primary: number;
  secondary: number;
  selected?: boolean;
};

export function PairedBarChart({
  data,
  primaryLabel = "Utama",
  secondaryLabel = "Sekunder",
  className = "",
  dark = false,
}: {
  data: PairedBarDatum[];
  primaryLabel?: string;
  secondaryLabel?: string;
  className?: string;
  dark?: boolean;
}) {
  if (data.length === 0) {
    return <FluxChartEmpty message="Belum ada data bulanan." className={className} />;
  }

  const max = Math.max(
    1,
    ...data.flatMap((item) => [item.primary, item.secondary]).map((value) => Number.isFinite(value) ? value : 0),
  );

  return (
    <div className={className}>
      <div className="mb-3 flex gap-4 text-[12px]">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--lime)]" />
          {primaryLabel}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--lavender)]" />
          {secondaryLabel}
        </span>
      </div>
      <div
        className="flex h-56 items-end gap-2"
        role="img"
        aria-label={`${primaryLabel} dan ${secondaryLabel} untuk ${data.length} periode`}
      >
        {data.map((item, index) => {
          const primaryHeight = Math.max(4, (item.primary / max) * 180);
          const secondaryHeight = Math.max(4, (item.secondary / max) * 180);
          return (
            <div key={`${item.label}-${index}`} className="flex min-w-0 flex-1 flex-col items-center">
              <div className="flex h-44 w-full items-end justify-center gap-1">
                <button
                  type="button"
                  title={`${item.label}, ${primaryLabel}: ${item.primary}`}
                  aria-label={`${item.label}, ${primaryLabel}: ${item.primary}`}
                  className={`w-[38%] max-w-5 rounded-t-full ${
                    item.selected
                      ? "bg-[var(--lime)]"
                      : "striped-bar bg-[var(--surface-muted)]"
                  }`}
                  style={{ height: `${primaryHeight}px` }}
                />
                <button
                  type="button"
                  title={`${item.label}, ${secondaryLabel}: ${item.secondary}`}
                  aria-label={`${item.label}, ${secondaryLabel}: ${item.secondary}`}
                  className={`w-[38%] max-w-5 rounded-t-full ${
                    item.selected
                      ? "bg-[var(--lavender)]"
                      : "striped-bar bg-[var(--surface-muted)]"
                  }`}
                  style={{ height: `${secondaryHeight}px` }}
                />
              </div>
              <span
                className={`mt-2 max-w-full truncate text-[12px] ${
                  item.selected
                    ? "rounded-full bg-[var(--lime)] px-2 py-1 font-semibold text-[var(--lime-ink)]"
                    : dark
                      ? "text-[var(--text-tertiary)]"
                      : "text-[var(--text-tertiary)]"
                }`}
              >
                {item.selected ? `⌃ ${item.label}` : item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ThickProgressList({
  data,
  className = "",
}: {
  data: Array<{ label: string; value: number | null; detail?: string }>;
  className?: string;
}) {
  if (data.length === 0) {
    return <FluxChartEmpty message="Belum ada aktivitas untuk ditampilkan." className={className} />;
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {data.map((item, index) => {
        const safe = item.value == null
          ? null
          : Math.min(100, Math.max(0, item.value));
        return (
          <div key={`${item.label}-${index}`}>
            <div className="mb-2 flex items-end justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold text-[var(--foreground)]">{item.label}</p>
                {item.detail ? <p className="text-[12px] text-[var(--text-tertiary)]">{item.detail}</p> : null}
              </div>
              <span className="text-[28px] font-medium leading-none tabular-nums text-[var(--foreground)]">
                {safe == null ? "-" : `${safe}%`}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={item.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={safe ?? undefined}
              className="h-3 overflow-hidden rounded-full bg-[var(--surface-muted)]"
            >
              {safe != null ? (
                <div
                  className={`h-full rounded-full ${index % 2 === 0 ? "bg-[var(--lime)]" : "bg-[var(--lavender)]"}`}
                  style={{ width: `${safe}%` }}
                />
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MiniTrend({
  values,
  className = "",
}: {
  values: Array<number | null>;
  className?: string;
}) {
  const usable = values.map((value) => value == null ? null : value);
  if (usable.every((value) => value == null)) {
    return <FluxChartEmpty message="Belum ada tren." className={className} />;
  }

  const numbers = usable.filter((value): value is number => value != null);
  const max = Math.max(...numbers, 1);
  const min = Math.min(...numbers, 0);
  const range = Math.max(1, max - min);
  const points = usable
    .map((value, index) => {
      if (value == null) return null;
      const x = usable.length <= 1 ? 50 : (index / (usable.length - 1)) * 100;
      const y = 36 - ((value - min) / range) * 32;
      return `${x},${y}`;
    })
    .filter((point): point is string => point != null)
    .join(" ");

  return (
    <svg
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      className={`h-10 w-full ${className}`}
      role="img"
      aria-label={`Mini tren dari ${numbers.length} nilai`}
    >
      <polyline
        points={points}
        fill="none"
        stroke="var(--lime)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function RingProgress({
  value,
  label,
  size = 144,
}: {
  value: number | null;
  label: string;
  size?: number;
}) {
  const safe = value == null ? null : Math.min(100, Math.max(0, value));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dash = safe == null ? 0 : (safe / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safe ?? undefined}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--surface-muted)" strokeWidth="12" />
        {safe != null ? (
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="var(--lime)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference - dash}`}
          />
        ) : null}
      </svg>
      <div className="absolute text-center">
        <p className="text-[28px] font-semibold leading-none tabular-nums text-[var(--foreground)]">
          {safe == null ? "-" : `${safe}%`}
        </p>
        <p className="mt-1 max-w-24 text-[11px] leading-tight text-[var(--text-tertiary)]">{label}</p>
      </div>
    </div>
  );
}

export function FluxChartEmpty({
  message,
  className = "",
}: {
  message: string;
  className?: string;
}) {
  return (
    <div
      className={`flex min-h-40 items-center justify-center rounded-[20px] bg-[var(--surface-muted)] px-6 text-center text-[13px] text-[var(--text-secondary)] ${className}`}
    >
      {message}
    </div>
  );
}
