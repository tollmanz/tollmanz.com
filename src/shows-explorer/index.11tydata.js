// Companion data file for index.njk: the explorer shell. Precomputes the
// server-rendered list rows (the no-JS baseline), the filter option lists,
// and the unfiltered header stats — the same values app.js recomputes
// client-side once data.json loads, so first paint and JS boot agree.
import { buildListRow, computeStats } from "./_lib/project.js";

export default {
  eleventyExcludeFromCollections: true,
  eleventyComputed: {
    rows: data => data.shows.concerts.map(buildListRow),
    initialStats: data => computeStats(data.shows.concerts),
    yearMin: data => Math.min(...data.shows.concerts.map(c => c.year)),
    yearMax: data => Math.max(...data.shows.concerts.map(c => c.year)),
    cityOptions: data =>
      [...data.shows.cities]
        .sort((a, b) => a.label.localeCompare(b.label))
        .map(c => ({ slug: c.slug, label: c.label })),
    venueOptions: data =>
      [...data.shows.venues]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(v => ({ slug: v.slug, name: v.name })),
    artistOptions: data =>
      [...data.shows.artists]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(a => ({ slug: a.slug, name: a.name })),
  },
};
