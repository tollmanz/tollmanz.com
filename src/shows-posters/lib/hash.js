// Deterministic string hash used to assign a poster layout template and
// color palette to every generated (non-real-poster) show. Same idea as a
// simple char-code sum, but each code is mixed with a running total (the
// classic `hash = hash*31 + code` shape) so that near-identical concert_id
// prefixes -- e.g. "radiohead-2001-08-20-..." vs "radiohead-2003-08-23-..."
// -- don't all land in the same bucket. Pure function, no randomness, so the
// wall looks the same on every build.
export function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}
