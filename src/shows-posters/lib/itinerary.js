// Builds the tour-map "itinerary" date block: venues grouped by city,
// cities sorted biggest-first by attended show count, venues within a city
// sorted the same way. Classic tour-poster grammar: "CHICAGO IL · THALIA
// HALL x16".
export function buildItinerary(venues) {
  const byCity = new Map();
  for (const v of venues) {
    if (!byCity.has(v.cityLabel)) {
      byCity.set(v.cityLabel, {
        cityLabel: v.cityLabel,
        citySlug: v.citySlug,
        venues: [],
        total: 0,
      });
    }
    const entry = byCity.get(v.cityLabel);
    entry.venues.push(v);
    entry.total += v.attendedCount;
  }

  const cities = [...byCity.values()];
  for (const c of cities) {
    c.venues.sort(
      (a, b) =>
        b.attendedCount - a.attendedCount || a.name.localeCompare(b.name)
    );
  }
  cities.sort(
    (a, b) => b.total - a.total || a.cityLabel.localeCompare(b.cityLabel)
  );
  return cities;
}
