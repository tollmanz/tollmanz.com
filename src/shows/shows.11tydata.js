// Directory data for src/shows/**. Applies to every template in this
// section: the base layout, date/money formatting helpers (concert records
// carry plain "YYYY-MM-DD"/"HH:MM" strings, not the JS Date objects
// filters/dates.js expects), and a billed-name -> artist-slug lookup so
// lineup entries can link to the canonical artist page.
import {
  formatLongDate,
  formatShortDate,
  formatMonthDay,
  formatTime,
  formatMoney,
} from "./lib/dates.js";
import { buildArtistSlugMap } from "./lib/artists.js";
import { humanize, pluralize } from "./lib/text.js";
import { buildSongStats, topArtistsBySongs } from "./lib/songs.js";
import { buildMapPoints } from "./lib/map.js";

export default {
  layout: "base.njk",
  dateFmt: formatLongDate,
  dateFmtShort: formatShortDate,
  dateFmtMonthDay: formatMonthDay,
  timeFmt: formatTime,
  moneyFmt: formatMoney,
  humanize: humanize,
  pluralize: pluralize,
  eleventyComputed: {
    // Loops here use plain for-of rather than .map/.filter/.reduce: Eleventy's
    // dependency-detection dry run proxies array data in a way that native
    // Array methods can't see through (they resolve to an empty sparse
    // shadow array and silently no-op), while for-of correctly forwards to
    // the real values. See src/shows/lib/*.js for the same constraint.
    artistSlugMap: data => buildArtistSlugMap(data.shows.artists),
    venueSlugMap: data => {
      const map = {};
      for (const v of data.shows.venues) map[v.name] = v.slug;
      return map;
    },
    citySlugMap: data => {
      const map = {};
      for (const c of data.shows.cities) map[c.label] = c.slug;
      return map;
    },
    songStats: data => buildSongStats(data.shows.concerts),
    topSongArtists: data =>
      topArtistsBySongs(data.shows.songs, data.shows.artists, 10),
    mapPoints: data => buildMapPoints(data.shows.map.points),
  },
};
