// Build-time map projection for the show archive prototypes.
//
// Projects data/handoff/us-states.geojson and the venue coordinates through
// d3's composite Albers USA projection (lower 48 plus Alaska and Hawaii
// insets) into plain SVG path strings and x/y points, so every prototype can
// render the map without any client-side mapping library. Venues outside the
// projection's domain (currently one Vancouver, BC show) land in `offMap`.
import fs from "node:fs";
import { geoAlbersUsa, geoArea, geoPath } from "d3-geo";

export const MAP_WIDTH = 975;
export const MAP_HEIGHT = 610;

// d3-geo uses spherical winding: a ring wound the "wrong" way is read as its
// complement (the whole globe minus the state), which paints the entire frame
// and hides every state drawn before it. Rewind any ring whose spherical area
// exceeds a hemisphere so each polygon means the small region it looks like.
function rewind(geojson) {
  const hemisphere = 2 * Math.PI;
  const ringArea = ring => geoArea({ type: "Polygon", coordinates: [ring] });
  const rewindPolygon = rings =>
    rings.map((ring, i) => {
      const area = ringArea(ring);
      const isHole = i > 0;
      // Outer rings should enclose less than a hemisphere; holes more.
      if ((!isHole && area > hemisphere) || (isHole && area < hemisphere)) {
        return ring.slice().reverse();
      }
      return ring;
    });
  return {
    ...geojson,
    features: geojson.features.map(feature => {
      const geom = feature.geometry;
      if (geom.type === "Polygon") {
        return {
          ...feature,
          geometry: { ...geom, coordinates: rewindPolygon(geom.coordinates) },
        };
      }
      if (geom.type === "MultiPolygon") {
        return {
          ...feature,
          geometry: {
            ...geom,
            coordinates: geom.coordinates.map(rewindPolygon),
          },
        };
      }
      return feature;
    }),
  };
}

export function buildMap(geojsonPath, venues) {
  const geojson = rewind(JSON.parse(fs.readFileSync(geojsonPath, "utf8")));
  // A small margin keeps just-over-the-border venues (Vancouver, BC projects
  // a few pixels north of the US bounds) inside the viewBox.
  const pad = 14;
  const projection = geoAlbersUsa().fitExtent(
    [
      [pad, pad],
      [MAP_WIDTH - pad, MAP_HEIGHT - pad],
    ],
    geojson
  );
  const pathFor = geoPath(projection);

  const states = geojson.features.map(feature => ({
    name: feature.properties?.name || feature.properties?.NAME || "",
    d: pathFor(feature),
  }));

  const points = [];
  const offMap = [];
  for (const venue of venues) {
    const projected = projection([venue.longitude, venue.latitude]);
    if (projected) {
      points.push({
        x: Math.round(projected[0] * 10) / 10,
        y: Math.round(projected[1] * 10) / 10,
        venue,
      });
    } else {
      offMap.push(venue);
    }
  }

  return { width: MAP_WIDTH, height: MAP_HEIGHT, states, points, offMap };
}
