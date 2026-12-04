// Date/number formatting for the poster-wall templates. Concert records
// carry plain "YYYY-MM-DD" / "HH:MM" strings (not JS Date objects), so this
// is a small local copy of the same shape as src/shows/lib/dates.js rather
// than a shared import -- this directory is a self-contained prototype.
const MONTHS_SHORT = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

const LONG_DATE = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const SHORT_DATE = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const TIME = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

const MONEY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// "2021-06-04" -> "Friday, June 4, 2021"
export function formatLongDate(iso) {
  if (!iso) return "";
  return LONG_DATE.format(new Date(`${iso}T00:00:00Z`));
}

// "2021-06-04" -> "Jun 4, 2021"
export function formatShortDate(iso) {
  if (!iso) return "";
  return SHORT_DATE.format(new Date(`${iso}T00:00:00Z`));
}

// "20:00" -> "8:00 PM"
export function formatTime(hhmm) {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return "";
  return TIME.format(new Date(Date.UTC(2000, 0, 1, h, m)));
}

// 143.5 -> "$143.50"; null/undefined -> ""
export function formatMoney(n) {
  if (n === null || n === undefined) return "";
  return MONEY.format(n);
}

// "2021-06-04" -> { day: "04", monthShort: "JUN", year: "2021", weekday: "Friday" }
// Used by the giant-numerals poster layout and the tour-map date block.
export function dateParts(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return {
    day: String(d).padStart(2, "0"),
    monthShort: MONTHS_SHORT[m - 1],
    year: String(y),
    weekday: LONG_DATE.format(dt).split(",")[0],
  };
}

// 2007 -> "2000s"
export function decadeLabel(year) {
  const d = Math.floor(year / 10) * 10;
  return `${d}s`;
}
