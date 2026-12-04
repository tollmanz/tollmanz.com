import { buildArtistSlugMap } from "./artists.js";

// Songs heard live intro stats. shows.songs (lib/shows/data.js) only counts
// attended records with a recovered setlist; that's a narrower slice than
// DATA.md's dataset-wide "128 shows / 2,301 songs" (which also counts
// setlists recovered for missed/upcoming shows), so this recomputes the
// attended-only figures directly rather than reusing that headline number.
export function buildSongStats(concerts) {
  // Plain for-of, not .filter/.reduce: see the note in shows.11tydata.js.
  let showCount = 0;
  let performances = 0;
  for (const c of concerts) {
    if (c.status === "attended" && c.hasSetlist) {
      showCount += 1;
      performances += c.setlist.length;
    }
  }
  return { showCount, performances };
}

// Top artists by total song performances (not distinct-song count), each
// with its artist detail page slug.
export function topArtistsBySongs(songs, artists, n = 10) {
  const slugMap = buildArtistSlugMap(artists);
  const totals = new Map();
  for (const song of songs) {
    totals.set(song.artist, (totals.get(song.artist) || 0) + song.count);
  }
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([name, count]) => ({ name, count, slug: slugMap[name] }));
}
