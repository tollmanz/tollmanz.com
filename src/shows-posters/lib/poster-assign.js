// Deterministic template + palette assignment for generated posters. Both
// are pure functions of concert_id (and, for the palette, event year), so
// the wall is varied but stable across rebuilds.
import { hashString } from "./hash.js";

// Five general-purpose layouts, chosen by hash. Festival records (one
// record per edition, multi-day lineup) always get the sixth, bespoke
// "festival" layout instead -- a hash pick would waste four of the five
// general templates on a show shape they can't actually render (a flat
// day-by-day bill), and only one show in the archive needs it.
const TEMPLATES = ["stacked", "numerals", "marquee", "diagonal", "swiss"];

// 2-3 paper tones and 6 ink colors, total, are shared across every palette
// (see posters.css :root tokens); each palette below just picks a paper +
// one or two inks. Grouped loosely by decade feel: 2000s runs rawer/higher
// contrast, 2010s warmer, 2020s cooler and cleaner.
const PALETTES_BY_DECADE = {
  2000: ["riso-red", "xerox-blue", "sunfade"],
  2010: ["teal-cream", "mustard-navy", "plum-paper"],
  2020: ["teal-red", "navy-plum"],
};

function decadeGroup(year) {
  if (year < 2010) return 2000;
  if (year < 2020) return 2010;
  return 2020;
}

export function templateFor(show) {
  if (show.event_type === "festival") return "festival";
  const h = hashString(show.concert_id);
  return TEMPLATES[h % TEMPLATES.length];
}

export function paletteFor(show) {
  const options = PALETTES_BY_DECADE[decadeGroup(show.year)];
  const h = hashString(`${show.concert_id}|palette`);
  return options[h % options.length];
}

// A little extra hash-driven texture so posters using the same
// template+palette combo still differ: which corner the pin/tape sits in,
// and which of the four gig-poster flourish lines shows up (when the show
// doesn't already have a more specific one, like "ALL AGES" or the
// doors time).
const FLOURISHES = [
  "ONE NIGHT ONLY",
  "LIVE IN CONCERT",
  "RAIN OR SHINE",
  "ALL AGES",
];

export function flourishFor(show) {
  const h = hashString(`${show.concert_id}|flourish`);
  return FLOURISHES[h % FLOURISHES.length];
}

export function pinCornerFor(show) {
  const corners = ["tl", "tr", "bl", "br"];
  const h = hashString(`${show.concert_id}|pin`);
  return corners[h % corners.length];
}
