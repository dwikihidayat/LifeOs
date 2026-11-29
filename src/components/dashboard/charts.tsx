"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/** Signature palette tokens for Personal Life OS charts. */
export const CHART_COLORS = {
  green: "#20D646",
  orange: "#F25334",
  blue: "#204BD8",
} as const;

const DONUT_NEUTRAL_PALETTE = [
  "color-mix(in srgb, var(--foreground) 72%, var(--card))",
  "color-mix(in srgb, var(--foreground) 52%, var(--card))",
  "color-mix(in srgb, var(--foreground) 36%, var(--card))",
  "color-mix(in srgb, var(--foreground) 24%, var(--card))",
  "color-mix(in srgb, var(--foreground) 14%, var(--card))",
] as const;

const TASK_STATUS_COLORS: Record<string, string> = {
  "in progress": CHART_COLORS.blue,
  doing: CHART_COLORS.blue,
  completed: CHART_COLORS.green,
  done: CHART_COLORS.green,
  overdue: CHART_COLORS.orange,
  "to do": "color-mix(in srgb, var(--muted-foreground) 70%, transparent)",
  todo: "color-mix(in srgb, var(--muted-foreground) 70%, transparent)",
};

const HEATMAP_DAY_LABELS = ["Mon", "", "Wed", "", "Fri", "", ""] as const;

const HEATMAP_LEVEL_COLORS = [
  undefined,
  "rgb(32 214 70 / 0.25)",
  "rgb(32 214 70 / 0.5)",
  "rgb(32 214 70 / 0.75)",
  "rgb(32 214 70 / 1)",
] as const;

export interface ChartTooltipPayloadItem {
  name?: string | number;
  value?: number | string | ReadonlyArray<number | string>;
  color?: string;
  fill?: string;
  dataKey?: string | number | ((obj: unknown) => unknown);
  payload?: Record<string, unknown>;
}

export interface ChartTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<ChartTooltipPayloadItem>;
  label?: string | number;
  formatter?: (
    value: number | string,
    name: string,
    item: ChartTooltipPayloadItem,
  ) => React.ReactNode;
  labelFormatter?: (label: string | number) => React.ReactNode;
  hideLabel?: boolean;
  className?: string;
}

export interface ProductivityChartDatum {
  day: string;
  completed: number;
  created: number;
}

export interface ProductivityChartProps {
  data: ProductivityChartDatum[];
  height?: number;
  className?: string;
  period?: "7d" | "30d" | "90d";
  onPeriodChange?: (period: "7d" | "30d" | "90d") => void;
}

export interface FinanceBarChartDatum {
  month: string;
  income: number;
  expense: number;
}

export interface FinanceBarChartProps {
  data: FinanceBarChartDatum[];
  height?: number;
  className?: string;
}

export interface FinanceDonutChartDatum {
  name: string;
  value: number;
  color?: string;
}

export interface FinanceDonutChartProps {
  data: FinanceDonutChartDatum[];
  height?: number;
  className?: string;
}

export interface TaskDistributionDatum {
  status: string;
  count: number;
  color: string;
}

export interface TaskDistributionChartProps {
  data: TaskDistributionDatum[];
  height?: number;
  className?: string;
}

export interface HabitHeatmapDatum {
  date: string;
  count: number;
  max: number;
}

export interface HabitHeatmapProps {
  data: HabitHeatmapDatum[];
  weeks?: number;
  className?: string;
}

function formatRupiah(value: number | string): string {
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  const abs = Math.round(Math.abs(num)).toLocaleString("id-ID");
  return num < 0 ? `-Rp ${abs}` : `Rp ${abs}`;
}

function formatCompactRupiah(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${(abs / 1_000).toFixed(0)}k`;
  }
  return `${sign}Rp ${Math.round(abs)}`;
}

function resolveIndicatorColor(item: ChartTooltipPayloadItem): string {
  if (item.color) return item.color;
  if (item.fill && !item.fill.startsWith("url(")) return item.fill;
  const payloadFill = item.payload?.fill;
  if (typeof payloadFill === "string" && payloadFill) return payloadFill;
  const payloadColor = item.payload?.color;
  if (typeof payloadColor === "string" && payloadColor) return payloadColor;
  return "var(--foreground)";
}

function resolveTaskColor(status: string, color?: string): string {
  if (color && color.trim().length > 0) return color;
  return (
    TASK_STATUS_COLORS[status.trim().toLowerCase()] ??
    "color-mix(in srgb, var(--muted-foreground) 70%, transparent)"
  );
}

function parseUtcDate(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }
  return utc;
}

function formatUtcDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatReadableDate(dateStr: string): string {
  const parsed = parseUtcDate(dateStr);
  if (!parsed) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getHeatmapLevel(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || max <= 0) return 0;
  const ratio = Math.min(1, count / max);
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

/**
 * Shared glassmorphism tooltip component for all Recharts visualizations.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  formatter,
  labelFormatter,
  hideLabel = false,
  className = "",
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const formattedLabel =
    !hideLabel && label !== undefined && label !== ""
      ? labelFormatter
        ? labelFormatter(label)
        : label
      : null;

  return (
    <div
      className={`min-w-[132px] rounded-lg border border-border/70 bg-card/90 px-3 py-2 font-sans text-xs text-foreground shadow-lg backdrop-blur-sm ${className}`}
    >
      {formattedLabel !== null ? (
        <p className="mb-1.5 text-[11px] font-semibold tracking-tight text-muted-foreground">
          {formattedLabel}
        </p>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const rawValue: string | number =
            typeof entry.value === "number" || typeof entry.value === "string"
              ? entry.value
              : entry.value != null
                ? entry.value.join(" - ")
                : 0;
          const itemName = String(entry.name ?? entry.dataKey ?? "");
          const displayValue = formatter
            ? formatter(rawValue, itemName, entry)
            : typeof rawValue === "number"
              ? rawValue.toLocaleString()
              : String(rawValue);

          return (
            <div
              key={`${itemName}-${idx}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: resolveIndicatorColor(entry) }}
                />
                <span className="truncate font-medium">{itemName}</span>
              </span>
              <span className="font-semibold tabular-nums text-foreground">
                {displayValue}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Area chart showing completed vs created tasks across selected period.
 */
export function ProductivityChart({
  data,
  height = 240,
  className = "",
  period = "7d",
  onPeriodChange,
}: ProductivityChartProps) {
  const rawId = React.useId();
  const gradientId = `productivity-blue-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hasCreatedData = data.some((d) => d.created > 0);

  return (
    <div className={`relative w-full font-sans ${className}`}>
      {onPeriodChange ? (
        <div className="mb-3 flex items-center justify-between border-b border-border/40 pb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Trend ({period})
          </span>
          <div className="flex items-center gap-1">
            {(["7d", "30d", "90d"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPeriodChange(p)}
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors ${
                  period === p
                    ? "bg-[#204BD8] text-white shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <ResponsiveContainer width="100%" height={height} minWidth={0}>
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={CHART_COLORS.blue}
                stopOpacity={0.25}
              />
              <stop
                offset="100%"
                stopColor={CHART_COLORS.blue}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--border)"
            strokeOpacity={0.4}
          />
          <XAxis
            dataKey="day"
            axisLine={{ stroke: "var(--border)", strokeOpacity: 0.7 }}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            dy={6}
          />
          <YAxis
            allowDecimals={false}
            domain={[0, "auto"]}
            axisLine={false}
            tickLine={false}
            width={24}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <Tooltip
            cursor={{
              stroke: "var(--border)",
              strokeWidth: 1,
              strokeDasharray: "3 3",
            }}
            content={<ChartTooltip />}
          />
          {hasCreatedData ? (
            <Area
              type="linear"
              dataKey="created"
              name="Created"
              stroke={CHART_COLORS.green}
              strokeWidth={1.5}
              strokeOpacity={0.7}
              fill="none"
              dot={{ r: 3, fill: CHART_COLORS.green, stroke: "var(--card)", strokeWidth: 1 }}
              activeDot={{
                r: 3.5,
                fill: CHART_COLORS.green,
                stroke: "var(--card)",
                strokeWidth: 2,
              }}
            />
          ) : null}
          <Area
            type="linear"
            dataKey="completed"
            name="Completed"
            stroke={CHART_COLORS.blue}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={{ r: 3, fill: CHART_COLORS.blue, stroke: "var(--card)", strokeWidth: 1 }}
            activeDot={{
              r: 4,
              fill: CHART_COLORS.blue,
              stroke: "var(--card)",
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
      {data.length === 0 ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
          No productivity data yet
        </div>
      ) : null}
    </div>
  );
}

/**
 * Grouped bar chart comparing monthly income and expenses in Rupiah.
 */
export function FinanceBarChart({
  data,
  height = 240,
  className = "",
}: FinanceBarChartProps) {
  return (
    <div className={`relative w-full font-sans ${className}`}>
      <ResponsiveContainer width="100%" height={height} minWidth={0}>
        <BarChart
          data={data}
          barGap={4}
          barCategoryGap="24%"
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--border)"
            strokeOpacity={0.4}
          />
          <XAxis
            dataKey="month"
            axisLine={{ stroke: "var(--border)", strokeOpacity: 0.7 }}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            dy={6}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={56}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            tickFormatter={formatCompactRupiah}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.35 }}
            content={
              <ChartTooltip
                formatter={(value) => formatRupiah(value)}
              />
            }
          />
          <Bar
            dataKey="income"
            name="Income"
            fill={CHART_COLORS.green}
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />
          <Bar
            dataKey="expense"
            name="Expense"
            fill={CHART_COLORS.orange}
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
      {data.length === 0 ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
          No monthly cash flow data yet
        </div>
      ) : null}
    </div>
  );
}

/**
 * Donut chart displaying expense breakdown by category with a total center readout.
 */
export function FinanceDonutChart({
  data,
  height = 210,
  className = "",
}: FinanceDonutChartProps) {
  const total = React.useMemo(
    () =>
      data.reduce(
        (sum, item) => sum + (Number.isFinite(item.value) ? Math.max(0, item.value) : 0),
        0,
      ),
    [data],
  );

  const chartData = React.useMemo(
    () =>
      data.map((item, index) => ({
        ...item,
        fill:
          item.color ??
          (index === 0
            ? CHART_COLORS.orange
            : DONUT_NEUTRAL_PALETTE[(index - 1) % DONUT_NEUTRAL_PALETTE.length]),
      })),
    [data],
  );

  return (
    <div className={`w-full font-sans ${className}`}>
      <div className="relative w-full">
        <ResponsiveContainer width="100%" height={height} minWidth={0}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="85%"
              paddingAngle={2}
              cornerRadius={3}
              stroke="var(--card)"
              strokeWidth={2}
              label={false}
              labelLine={false}
            />
            <Tooltip
              content={
                <ChartTooltip
                  hideLabel
                  formatter={(value) => {
                    const num = Number(value);
                    const pct = total > 0 ? Math.round((num / total) * 100) : 0;
                    return `${formatRupiah(num)} (${pct}%)`;
                  }}
                />
              }
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Total
          </span>
          <span
            title={formatRupiah(total)}
            className="mt-0.5 text-sm font-bold tabular-nums tracking-tight text-foreground sm:text-base"
          >
            {formatCompactRupiah(total)}
          </span>
        </div>
      </div>

      {chartData.length > 0 ? (
        <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs">
          {chartData.map((item) => {
            const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
            return (
              <li
                key={item.name}
                className="flex items-center gap-1.5 text-muted-foreground"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.fill }}
                />
                <span className="font-medium text-foreground">{item.name}</span>
                <span className="tabular-nums">{pct}%</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-center text-xs text-muted-foreground">
          No expense categories recorded
        </p>
      )}
    </div>
  );
}

/**
 * Compact horizontal bar chart displaying task status counts and percentages.
 */
export function TaskDistributionChart({
  data,
  height,
  className = "",
}: TaskDistributionChartProps) {
  const total = React.useMemo(
    () =>
      data.reduce(
        (sum, item) => sum + (Number.isFinite(item.count) ? Math.max(0, item.count) : 0),
        0,
      ),
    [data],
  );

  const chartData = React.useMemo(
    () =>
      data.map((item) => {
        const count = Math.max(0, item.count);
        const percent = total > 0 ? Math.round((count / total) * 100) : 0;
        return {
          ...item,
          count,
          percent,
          fill: resolveTaskColor(item.status, item.color),
          label: `${count} (${percent}%)`,
        };
      }),
    [data, total],
  );

  const resolvedHeight = height ?? Math.max(132, chartData.length * 36 + 16);

  return (
    <div className={`relative w-full font-sans ${className}`}>
      <ResponsiveContainer width="100%" height={resolvedHeight} minWidth={0}>
        <BarChart
          layout="vertical"
          data={chartData}
          margin={{ top: 4, right: 76, left: 4, bottom: 4 }}
        >
          <XAxis type="number" hide domain={[0, "dataMax"]} />
          <YAxis
            type="category"
            dataKey="status"
            axisLine={false}
            tickLine={false}
            width={88}
            tick={{ fill: "var(--foreground)", fontSize: 12, fontWeight: 500 }}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.35 }}
            content={
              <ChartTooltip
                hideLabel
                formatter={(value, _name, item) => {
                  const pct =
                    typeof item.payload?.percent === "number"
                      ? item.payload.percent
                      : 0;
                  return `${Number(value).toLocaleString()} (${pct}%)`;
                }}
              />
            }
          />
          <Bar
            dataKey="count"
            name="Tasks"
            radius={[0, 4, 4, 0]}
            barSize={16}
            background={{ fill: "var(--muted)", radius: 4, fillOpacity: 0.45 }}
          >
            <LabelList
              dataKey="label"
              position="right"
              offset={8}
              style={{
                fill: "var(--muted-foreground)",
                fontSize: 11,
                fontWeight: 600,
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {chartData.length === 0 ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
          No task distribution data
        </div>
      ) : null}
    </div>
  );
}

interface HeatmapCell {
  key: string;
  date: string;
  count: number;
  max: number;
  level: 0 | 1 | 2 | 3 | 4;
  isPadding: boolean;
}

interface HoveredHeatmapCell {
  cell: HeatmapCell;
  x: number;
  y: number;
}

/**
 * GitHub-style CSS Grid contribution heatmap for daily habit check-ins.
 */
export function HabitHeatmap({
  data,
  weeks = 12,
  className = "",
}: HabitHeatmapProps) {
  const safeWeeks = Math.max(1, Math.floor(weeks));
  const gridContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = React.useState<HoveredHeatmapCell | null>(null);

  const cells = React.useMemo<HeatmapCell[]>(() => {
    const byDate = new Map<string, HabitHeatmapDatum>();
    let latestUtc: Date | null = null;
    let fallbackMax = 1;

    for (const entry of data) {
      const normalizedKey = entry.date.slice(0, 10);
      byDate.set(normalizedKey, entry);
      if (entry.max > fallbackMax) fallbackMax = entry.max;
      const parsed = parseUtcDate(normalizedKey);
      if (parsed && (!latestUtc || parsed.getTime() > latestUtc.getTime())) {
        latestUtc = parsed;
      }
    }

    const totalSlots = safeWeeks * 7;

    if (!latestUtc) {
      const sliced = data.slice(-totalSlots);
      const padCount = totalSlots - sliced.length;
      const result: HeatmapCell[] = [];
      for (let i = 0; i < totalSlots; i++) {
        const entry = i >= padCount ? sliced[i - padCount] : undefined;
        const count = entry?.count ?? 0;
        const max = entry?.max ?? fallbackMax;
        result.push({
          key: entry ? `${entry.date}-${i}` : `empty-${i}`,
          date: entry?.date ?? "",
          count,
          max,
          level: entry ? getHeatmapLevel(count, max) : 0,
          isPadding: !entry,
        });
      }
      return result;
    }

    const latestDayOffset = (latestUtc.getUTCDay() + 6) % 7;
    const endWeekMonday = new Date(latestUtc.getTime());
    endWeekMonday.setUTCDate(endWeekMonday.getUTCDate() - latestDayOffset);

    const startMonday = new Date(endWeekMonday.getTime());
    startMonday.setUTCDate(startMonday.getUTCDate() - (safeWeeks - 1) * 7);

    const result: HeatmapCell[] = [];
    for (let i = 0; i < totalSlots; i++) {
      const cellUtc = new Date(startMonday.getTime());
      cellUtc.setUTCDate(startMonday.getUTCDate() + i);
      const dateKey = formatUtcDateKey(cellUtc);
      const entry = byDate.get(dateKey);
      const isPadding = cellUtc.getTime() > latestUtc.getTime();
      const count = entry?.count ?? 0;
      const max = entry?.max ?? fallbackMax;

      result.push({
        key: dateKey,
        date: dateKey,
        count,
        max,
        level: isPadding ? 0 : getHeatmapLevel(count, max),
        isPadding,
      });
    }

    return result;
  }, [data, safeWeeks]);

  function handleCellInspect(
    cell: HeatmapCell,
    element: HTMLElement | null,
  ) {
    if (cell.isPadding || !cell.date || !element || !gridContainerRef.current) {
      setHovered(null);
      return;
    }
    const containerRect = gridContainerRef.current.getBoundingClientRect();
    const cellRect = element.getBoundingClientRect();
    setHovered({
      cell,
      x: cellRect.left - containerRect.left + cellRect.width / 2,
      y: cellRect.top - containerRect.top,
    });
  }

  return (
    <div className={`w-full font-sans ${className}`}>
      <div ref={gridContainerRef} className="relative">
        {hovered ? (
          <div
            role="tooltip"
            style={{
              left: `${hovered.x}px`,
              top: `${hovered.y}px`,
            }}
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-lg border border-border/70 bg-card/90 px-2.5 py-1.5 text-xs text-foreground shadow-lg backdrop-blur-sm"
          >
            <p className="text-[11px] font-medium text-muted-foreground">
              {formatReadableDate(hovered.cell.date)}
            </p>
            <p className="font-semibold tabular-nums text-foreground">
              {hovered.cell.count} check-in{hovered.cell.count === 1 ? "" : "s"}
              {hovered.cell.max > 0 ? (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  / {hovered.cell.max}
                </span>
              ) : null}
            </p>
          </div>
        ) : null}

        <div className="flex items-stretch gap-2">
          <div className="grid shrink-0 grid-rows-7 gap-1 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">
            {HEATMAP_DAY_LABELS.map((label, idx) => (
              <span key={idx} className="flex items-center justify-end pr-0.5">
                {label}
              </span>
            ))}
          </div>

          <div className="min-w-0 flex-1 overflow-x-auto pb-1">
            <div
              className="grid grid-flow-col grid-rows-7 gap-1"
              style={{
                gridTemplateColumns: `repeat(${safeWeeks}, minmax(10px, 1fr))`,
              }}
            >
              {cells.map((cell) => {
                const bgColor = HEATMAP_LEVEL_COLORS[cell.level];
                const label = cell.date
                  ? `${formatReadableDate(cell.date)}: ${cell.count} check-in${cell.count === 1 ? "" : "s"}`
                  : undefined;

                return (
                  <button
                    key={cell.key}
                    type="button"
                    disabled={cell.isPadding || !cell.date}
                    aria-label={label}
                    onMouseEnter={(e) => handleCellInspect(cell, e.currentTarget)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={(e) => handleCellInspect(cell, e.currentTarget)}
                    onBlur={() => setHovered(null)}
                    style={bgColor ? { backgroundColor: bgColor } : undefined}
                    className={`aspect-square w-full min-w-[10px] rounded-[3px] transition-transform focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/50 ${
                      cell.isPadding
                        ? "cursor-default bg-muted/25 opacity-40"
                        : cell.level === 0
                          ? "border border-border/50 bg-muted/70 hover:scale-110"
                          : "hover:scale-110"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-end gap-1.5 text-[10px] font-medium text-muted-foreground">
        <span>Less</span>
        {HEATMAP_LEVEL_COLORS.map((color, level) => (
          <span
            key={level}
            style={color ? { backgroundColor: color } : undefined}
            className={`h-2.5 w-2.5 rounded-[2px] ${
              level === 0 ? "border border-border/50 bg-muted/70" : ""
            }`}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
