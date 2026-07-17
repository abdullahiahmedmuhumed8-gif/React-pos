export function formatMoney(amount, currency = "KES") {
  const value = Number(amount) || 0;
  return `${currency} ${value.toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;
}

export function formatDate(isoString, options) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleDateString(
    "en-KE",
    options || { day: "numeric", month: "short", year: "numeric" }
  );
}

export function formatTime(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleTimeString("en-KE", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return "—";
  return `${formatDate(isoString)} · ${formatTime(isoString)}`;
}

/** YYYY-MM-DD in local time, used as a stable grouping/filter key. */
export function dayKey(isoString) {
  const d = new Date(isoString);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isSameDay(isoString, yyyyMmDd) {
  return dayKey(isoString) === yyyyMmDd;
}

export function isWithinRange(isoString, fromYmd, toYmd) {
  const key = dayKey(isoString);
  if (fromYmd && key < fromYmd) return false;
  if (toYmd && key > toYmd) return false;
  return true;
}

export function todayYmd() {
  return dayKey(new Date().toISOString());
}

/** ISO week label like "2026-W28", used to group weekly sales. */
export function weekKey(isoString) {
  const d = new Date(isoString);
  const target = new Date(d.valueOf());
  const dayNr = (d.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNr + 3);
  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const diff = target - firstThursday;
  const week = 1 + Math.round(diff / (7 * 24 * 60 * 60 * 1000));
  return `${target.getFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function monthKey(isoString) {
  const d = new Date(isoString);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(key) {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-KE", {
    month: "short",
    year: "numeric",
  });
}
