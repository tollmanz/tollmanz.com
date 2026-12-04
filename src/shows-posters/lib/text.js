// Small text helpers for the poster-wall templates.

// "email_purchase" -> "email purchase"
export function humanize(value) {
  if (!value) return "";
  return String(value).replace(/_/g, " ");
}

// 1 -> "1 show", 2 -> "2 shows"
export function pluralize(count, noun) {
  const n = Number(count) || 0;
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

// ["The Beta Band", "Kid Koala"] -> "with The Beta Band · Kid Koala"
export function billingLine(openers) {
  if (!openers || !openers.length) return "";
  return `with ${openers.join(" · ")}`;
}

// Rubber-stamp label for a non-attended status.
export function stampLabel(status) {
  if (status === "missed") return "MISSED";
  if (status === "cancelled") return "CANCELLED";
  if (status === "upcoming") return "ON SALE NOW";
  return "";
}
