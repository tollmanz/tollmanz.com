// Shared projection helpers for the Explorer prototype (Version B).
//
// Plain JS module (not a template, not an .11tydata.js data file) imported by
// the .11tydata.js companion files that back data.json, the index page, and
// the per-show detail pages. Keeps the "what does a concert look like on
// screen" logic in one place instead of duplicated across three data files.
//
// Reads only what it is given (the already-normalized `shows` global data
// from src/_data/shows.js / lib/shows/data.js); it does no file I/O of its
// own.

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function displayName(c) {
  return c.headliner || c.festival?.name || c.festival_ref?.name || "Unknown";
}

export function formatMoney(amount) {
  if (amount === null || amount === undefined) return "—";
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateLong(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${WEEKDAYS[dt.getUTCDay()]}, ${MONTHS[m - 1]} ${d}, ${y}`;
}

export function formatCoord(lat, lng) {
  const latLabel = `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? "N" : "S"}`;
  const lngLabel = `${Math.abs(lng).toFixed(4)}°${lng >= 0 ? "E" : "W"}`;
  return `${latLabel}, ${lngLabel}`;
}

export function titleCaseWord(s) {
  return s
    .split(/[\s-]+/)
    .map(w => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

export function seenMark(seen) {
  if (seen === true) return { symbol: "✓", cls: "" };
  if (seen === "unknown") return { symbol: "?", cls: "is-unknown" };
  return { symbol: "—", cls: "is-not" };
}

// Index of venue slug -> projected {x, y} from the baked Albers map, so the
// client never has to do projection math.
export function buildVenueXY(map) {
  const index = new Map();
  for (const point of map.points) {
    index.set(point.venue.slug, { x: point.x, y: point.y });
  }
  return index;
}

// The compact per-concert record shipped in data.json. Field choices follow
// the spec: only what the five client views need, full setlists included.
export function buildCompactConcert(c, venueXY) {
  const acts = [...new Set(c.lineup.map(a => a.artist))];
  const xy = venueXY.get(c.venueSlugValue) || null;
  const out = {
    id: c.concert_id,
    date: c.event_date,
    year: c.year,
    status: c.status,
    type: c.event_type,
    headliner: displayName(c),
    openers: c.openers,
    acts,
    venue: c.venue.name,
    venueSlug: c.venueSlugValue,
    city: c.venue.city,
    state: c.venue.state,
    citySlug: c.citySlugValue,
    capacity: c.venue.capacity || null,
    cost: c.tickets.total_cost,
    numTickets: c.tickets.num_tickets,
    hasSetlist: c.hasSetlist,
    hasPoster: !!c.poster,
    evidenceSource: c.evidence.source,
    evidenceConfidence: c.evidence.confidence,
  };
  if (xy) {
    out.x = xy.x;
    out.y = xy.y;
  }
  if (c.hasSetlist) out.setlist = c.setlist;
  if (c.poster) out.poster = c.poster.webPath;
  if (c.festival) out.festivalName = c.festival.name;
  if (c.festival_ref) out.festivalRef = c.festival_ref.name;
  return out;
}

// Server-rendered list-row view model (progressive-enhancement baseline).
export function buildListRow(c) {
  return {
    id: c.concert_id,
    url: `/shows-explorer/show/${c.concert_id}/`,
    date: c.event_date,
    name: displayName(c),
    venue: c.venue.name,
    city: c.cityLabel,
    status: c.status,
    hasSetlist: c.hasSetlist,
    hasPoster: !!c.poster,
    costDisplay: formatMoney(c.tickets.total_cost),
    cost: c.tickets.total_cost,
  };
}

// Header counters for a set of raw concert records. Mirrors the rule the
// client applies to the filtered set in app.js: shows counts every record in
// the set, spend excludes cancelled (refunded) records per DATA.md, and
// venues/cities/artists are distinct counts over whatever is in the set (not
// the attended-only profile.json figures — see the index page caption).
export function computeStats(concerts) {
  let spend = 0;
  const venues = new Set();
  const cities = new Set();
  const artists = new Set();
  for (const c of concerts) {
    if (c.status !== "cancelled" && typeof c.tickets.total_cost === "number") {
      spend += c.tickets.total_cost;
    }
    venues.add(c.venueSlugValue);
    cities.add(c.citySlugValue);
    for (const act of c.lineup) artists.add(act.artist);
  }
  return {
    shows: concerts.length,
    spend,
    spendDisplay: formatMoney(Math.round(spend * 100) / 100),
    venues: venues.size,
    cities: cities.size,
    artists: artists.size,
  };
}

// Full "record dossier" view model for a single detail page.
export function buildDossier(c) {
  const lineup = c.lineup.map(act => ({
    artist: act.artist,
    role: titleCaseWord(act.role),
    seen: seenMark(act.seen),
    day: act.day || null,
    setTime: act.set_time || null,
    stage: act.stage || null,
    setStatus: act.set_status || null,
    setNote: act.set_note || null,
    performing: act.performing || null,
  }));

  const actSetlists = [];
  for (const act of c.lineup) {
    if (act.setlist && act.setlist.length) {
      actSetlists.push({
        artist: act.artist,
        setlist: act.setlist,
        setlistfmUrl: act.setlistfm_url || null,
      });
    }
  }

  let festivalDays = null;
  if (c.festival) {
    festivalDays = (c.festival.days || []).map(day => ({
      day: day.day,
      date: day.date,
      status: day.status,
      acts: lineup.filter(a => a.day === day.day),
    }));
  }

  let festivalRefNote = null;
  if (c.festival_ref) {
    const f = c.festival_ref;
    festivalRefNote = `One venue-night of ${f.name}${f.edition ? ` ${f.edition}` : ""}${f.day ? `, day ${f.day}` : ""}.`;
  }

  return {
    id: c.concert_id,
    title: displayName(c),
    kicker: `${c.event_type} · ${c.status}`,
    dateIso: c.event_date,
    dateLong: formatDateLong(c.event_date),
    eventTime: c.event_time || null,
    year: c.year,
    status: c.status,
    eventType: c.event_type,
    venue: {
      name: c.venue.name,
      cityLabel: c.cityLabel,
      state: c.venue.state,
      country: c.venue.country,
      capacity: c.venue.capacity || null,
      coord: formatCoord(c.venue.latitude, c.venue.longitude),
      geocodeConfidence: c.venue.geocode_confidence || null,
    },
    evidence: {
      source: titleCaseWord(c.evidence.source),
      confidence: c.evidence.confidence,
    },
    costDisplay: formatMoney(c.tickets.total_cost),
    numTickets: c.tickets.num_tickets,
    vendorsDisplay:
      c.tickets.vendors && c.tickets.vendors.length
        ? c.tickets.vendors.join(", ")
        : "—",
    lineup,
    festivalDays,
    festivalRefNote,
    hasSetlist: c.hasSetlist,
    setlist: c.hasSetlist ? c.setlist : [],
    setlistfmUrl: c.setlistfm_url || null,
    actSetlists,
    poster: c.poster,
    blurb: c.blurb || null,
  };
}
