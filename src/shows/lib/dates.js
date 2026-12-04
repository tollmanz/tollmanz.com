// Date/number formatting helpers for the show archive templates. Kept local
// to src/shows/ since filters/dates.js formats JS Date objects from front
// matter, while concert records carry plain "YYYY-MM-DD" / "HH:MM" strings.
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

const MONTH_DAY = new Intl.DateTimeFormat("en-US", {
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

// "2021-06-04" -> "Jun 4"
export function formatMonthDay(iso) {
  if (!iso) return "";
  return MONTH_DAY.format(new Date(`${iso}T00:00:00Z`));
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
