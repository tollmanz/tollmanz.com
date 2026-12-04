// Data for show.njk only (Eleventy template-specific data file convention:
// show.11tydata.js pairs with show.njk). One detail page per concert,
// newest-first order preserved from shows.concerts, with prev/next
// computed relative to that order.
export default {
  pagination: {
    data: "shows.concerts",
    size: 1,
    alias: "show",
  },
  permalink: data => `/shows-posters/show/${data.show.concert_id}/`,
  eleventyComputed: {
    // shows.concerts is newest-first, so the chronologically *previous*
    // show is one index further in (older), and *next* is one index back
    // (newer).
    prevShow: data => {
      const idx = data.shows.concerts.findIndex(
        c => c.concert_id === data.show.concert_id
      );
      if (idx < 0 || idx >= data.shows.concerts.length - 1) return null;
      return data.shows.concerts[idx + 1];
    },
    nextShow: data => {
      const idx = data.shows.concerts.findIndex(
        c => c.concert_id === data.show.concert_id
      );
      if (idx <= 0) return null;
      return data.shows.concerts[idx - 1];
    },
  },
};
