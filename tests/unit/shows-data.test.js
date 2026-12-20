import { test } from "node:test";
import assert from "node:assert/strict";
import { loadShowData, slugify } from "../../lib/shows/data.js";
import { buildMap } from "../../lib/shows/map.js";

// The normalized layer must reconcile with profile.json, the shipped
// authority for headline statistics (see data/handoff/DATA.md, Counting
// rules). These tests pin that agreement so the three presentation
// prototypes cannot silently drift from the published numbers.
const data = loadShowData();

test("every record loads and keeps its stable id", () => {
  assert.equal(data.concerts.length, data.profile.record_count);
  const ids = new Set(data.concerts.map(c => c.concert_id));
  assert.equal(ids.size, data.concerts.length);
});

test("status breakdown matches the profile", () => {
  const counts = {};
  for (const c of data.concerts) {
    counts[c.status] = (counts[c.status] || 0) + 1;
  }
  assert.deepEqual(counts, data.profile.status_breakdown);
});

test("attended-only venue and city tallies match the profile", () => {
  assert.equal(
    data.venues.filter(v => v.attendedCount > 0).length,
    data.profile.distinct_venues
  );
  assert.equal(
    data.cities.filter(c => c.attendedCount > 0).length,
    data.profile.distinct_cities
  );
});

test("alias-rolled music artists seen matches the profile", () => {
  const seen = data.artists.filter(
    a => a.actType === "music" && a.seenCount > 0
  );
  assert.equal(seen.length, data.profile.distinct_artists);
});

test("song aggregation covers every attended setlist entry", () => {
  const expected = data.concerts
    .filter(c => c.status === "attended")
    .reduce((sum, c) => {
      const headliner = c.hasSetlist ? c.setlist.length : 0;
      const acts = c.lineup
        .filter(
          a =>
            a.seen === true &&
            Array.isArray(a.setlist) &&
            a.setlist.length > 0 &&
            a.role !== "headliner"
        )
        .reduce((s, a) => s + a.setlist.length, 0);
      return sum + headliner + acts;
    }, 0);
  const actual = data.songs.reduce((sum, s) => sum + s.count, 0);
  assert.equal(actual, expected);
});

test("act-level setlists join the songs facet under their own artist", () => {
  const ratboys = data.concerts.find(
    c => c.concert_id === "ratboys-2026-12-19-the-salt-shed-the-fairgrounds"
  );
  assert.ok(ratboys);
  assert.equal(ratboys.status, "attended");
  assert.equal(ratboys.setlist.length, 18);
  const friko = ratboys.lineup.find(a => a.artist === "Friko");
  assert.equal(friko.seen, true);
  assert.equal(friko.setlist.length, 12);
  const frikoSongs = data.songs.filter(s => s.artist === "Friko");
  assert.ok(frikoSongs.length >= 12);
  assert.ok(frikoSongs.some(s => s.title === "Ceremony (New Order cover)"));
});

test("aliases roll up to canonical names", () => {
  const tweedy = data.concerts.find(c => c.headliner === "Tweedy");
  assert.ok(tweedy);
  assert.equal(tweedy.canonicalHeadliner, "Jeff Tweedy");
});

test("posters resolve to web paths under the passthrough root", () => {
  const withPoster = data.concerts.filter(c => c.poster);
  assert.equal(withPoster.length, data.postersMeta.posters_collected);
  for (const c of withPoster) {
    assert.match(c.poster.webPath, /^\/shows-assets\/posters\//);
    assert.ok(c.poster.width > 0 && c.poster.height > 0);
  }
});

test("every venue projects onto the Albers USA map", () => {
  const map = buildMap("data/handoff/us-states.geojson", data.venues);
  assert.equal(map.points.length + map.offMap.length, data.venues.length);
  assert.equal(map.offMap.length, 0);
  for (const p of map.points) {
    assert.ok(p.x >= 0 && p.x <= map.width);
    assert.ok(p.y >= 0 && p.y <= map.height);
  }
});

test("state polygons are rewound, not hemisphere complements", () => {
  const map = buildMap("data/handoff/us-states.geojson", data.venues);
  assert.ok(map.states.length >= 48);
  for (const state of map.states) {
    assert.ok(state.d, `${state.name} has no path`);
    const coords = state.d.match(/-?\d+(\.\d+)?/g).map(Number);
    const xs = coords.filter((_, i) => i % 2 === 0);
    const ys = coords.filter((_, i) => i % 2 === 1);
    const w = Math.max(...xs) - Math.min(...xs);
    const h = Math.max(...ys) - Math.min(...ys);
    // A complement polygon traces the projection's full clip frame. No real
    // state (Texas included) fills 90% of both map dimensions.
    assert.ok(
      w < map.width * 0.9 || h < map.height * 0.9,
      `${state.name} spans the whole frame (${w}x${h}); winding is inverted`
    );
  }
});

test("slugify handles diacritics and punctuation", () => {
  assert.equal(slugify("Sigur Rós"), "sigur-ros");
  assert.equal(slugify('Bonnie "Prince" Billy'), "bonnie-prince-billy");
  assert.equal(slugify("Portugal. The Man"), "portugal-the-man");
});
