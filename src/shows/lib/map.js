// Circle radius per venue point: sqrt-scaled so area (not radius) tracks
// shows attended, clamped into roughly a 3-14px range for this dataset's
// max attendedCount (16, Thalia Hall). Only plots venues actually attended.
export function buildMapPoints(points) {
  // Plain for-of, not .filter/.map: see the note in shows.11tydata.js.
  const result = [];
  for (const p of points) {
    if (p.venue.attendedCount > 0) {
      result.push({
        ...p,
        radius:
          Math.round((3.667 * Math.sqrt(p.venue.attendedCount) - 0.667) * 10) /
          10,
      });
    }
  }
  return result;
}
