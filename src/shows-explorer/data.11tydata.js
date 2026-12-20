// Companion data file for data.njk: emits the compact client-side payload at
// /shows-explorer/data.json. eleventyComputed runs after the full data
// cascade merges, so `data.shows` (the global data from src/_data/shows.js)
// is available here without re-reading the handoff package.
import { buildVenueXY, buildCompactConcert } from "./_lib/project.js";

export default {
  eleventyExcludeFromCollections: true,
  permalink: "/shows-explorer/data.json",
  eleventyComputed: {
    payloadJson: data => {
      const { shows } = data;
      const venueXY = buildVenueXY(shows.map);
      const concerts = shows.concerts.map(c => buildCompactConcert(c, venueXY));
      const payload = {
        meta: {
          datasetVersion: shows.meta.dataset_version,
          contentHash: shows.meta.content_hash,
          count: concerts.length,
        },
        concerts,
      };
      return JSON.stringify(payload);
    },
  },
};
