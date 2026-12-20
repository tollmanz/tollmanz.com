// Small text helpers for the show archive templates.

// "email_purchase" -> "email purchase"
export function humanize(value) {
  if (!value) return "";
  return String(value).replace(/_/g, " ");
}

// 1 -> "1 ticket", 2 -> "2 tickets"
export function pluralize(count, noun) {
  const n = Number(count) || 0;
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}
