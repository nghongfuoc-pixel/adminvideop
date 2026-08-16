export function formatNumber(value) {
  const n = Number(value) || 0;
  return n.toLocaleString("en-US");
}

export function formatCompactNumber(value) {
  const n = Number(value) || 0;
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
  const size = value / Math.pow(1024, exponent);
  return `${exponent === 0 ? size : size.toFixed(2)} ${units[exponent]}`;
}

export function formatDuration(seconds) {
  const total = Number(seconds) || 0;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = Math.floor(total % 60);
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

export function formatDate(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateShort(isoDateString) {
  if (!isoDateString) return "";
  const date = new Date(`${isoDateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDateString;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatMonthShort(monthString) {
  const [year, month] = String(monthString).split("-");
  if (!year || !month) return monthString;
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

export function nowIso() {
  return new Date().toISOString();
}

export function todayDateString() {
  return new Date().toISOString().slice(0, 10);
}
