const indonesianNumber = new Intl.NumberFormat("id-ID");

export function formatNumber(value: number) {
  return Number.isFinite(value) ? indonesianNumber.format(value) : "-";
}

export function formatPercent(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "-";
  return `${indonesianNumber.format(Math.round(value))}%`;
}

export function formatRupiah(value: number) {
  if (!Number.isFinite(value)) return "-";
  return `Rp ${indonesianNumber.format(Math.round(value))}`;
}

export function formatRupiahShort(value: number) {
  if (!Number.isFinite(value)) return "-";
  const absolute = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (absolute >= 1_000_000_000) {
    return `${sign}Rp ${indonesianNumber.format(Number((absolute / 1_000_000_000).toFixed(1)))} M`;
  }
  if (absolute >= 1_000_000) {
    return `${sign}Rp ${indonesianNumber.format(Number((absolute / 1_000_000).toFixed(1)))} jt`;
  }
  if (absolute >= 1_000) {
    return `${sign}Rp ${indonesianNumber.format(Number((absolute / 1_000).toFixed(1)))} rb`;
  }
  return `${sign}Rp ${indonesianNumber.format(Math.round(absolute))}`;
}

export function formatDate(
  value: Date | string,
  options: Intl.DateTimeFormatOptions = {},
) {
  const date =
    typeof value === "string"
      ? /^\d{4}-\d{2}-\d{2}/.test(value)
        ? new Date(`${value.slice(0, 10)}T12:00:00+07:00`)
        : new Date(value)
      : value;

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatRelativeDate(value: Date | string, today = new Date()) {
  const date =
    typeof value === "string"
      ? new Date(/^\d{4}-\d{2}-\d{2}/.test(value)
          ? `${value.slice(0, 10)}T12:00:00+07:00`
          : value)
      : value;

  if (Number.isNaN(date.getTime())) return "-";

  const todayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(today);

  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  if (dateKey === todayKey) return "Hari ini";

  const todayParts = todayKey.split("-").map(Number);
  const dateParts = dateKey.split("-").map(Number);
  const todayUtc = Date.UTC(todayParts[0], todayParts[1] - 1, todayParts[2]);
  const dateUtc = Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]);
  const diff = Math.round((dateUtc - todayUtc) / 86_400_000);

  if (diff === -1) return "Kemarin";
  if (diff === 1) return "Besok";

  const sameYear =
    dateParts[0] === todayParts[0];
  return formatDate(date, sameYear
    ? { year: undefined }
    : {});
}

export function calcProgress(done: number, total: number): number | null {
  if (!Number.isFinite(done) || !Number.isFinite(total) || total <= 0) {
    return null;
  }
  return Math.min(100, Math.max(0, Math.round((done / total) * 100)));
}

