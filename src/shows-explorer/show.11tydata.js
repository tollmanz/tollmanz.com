// Companion data file for show.njk: one page per concert record ("record
// dossier"). Pagination + permalink + the view-model computation all live
// here so show.njk stays a thin template. See _lib/project.js for the field
// choices.
import { buildDossier } from "./_lib/project.js";

export default {
  pagination: {
    data: "shows.concerts",
    size: 1,
    alias: "concert",
  },
  eleventyExcludeFromCollections: true,
  eleventyComputed: {
    permalink: data => `/shows-explorer/show/${data.concert.concert_id}/`,
    dossier: data => buildDossier(data.concert),
  },
};
