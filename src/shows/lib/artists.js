// Map every "as billed" artist name (and every canonical name) to its artist
// detail page slug, so lineup entries on concert pages can link to the
// canonical artist page without walking shows.artists in Nunjucks.
export function buildArtistSlugMap(artists) {
  const map = {};
  for (const artist of artists) {
    if (!(artist.name in map)) map[artist.name] = artist.slug;
    for (const appearance of artist.appearances) {
      if (!(appearance.asBilled in map)) {
        map[appearance.asBilled] = artist.slug;
      }
    }
  }
  return map;
}
