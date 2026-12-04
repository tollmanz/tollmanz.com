// Festival-day helpers. Site festivals (Pitchfork, Intonation, Evanston
// Folk) are one record with a flat `lineup` whose acts carry `day`
// integers keyed into `festival.days`. See DATA.md, "The two festival
// kinds".
export function festivalDayActs(show, dayNumber) {
  return (show.lineup || []).filter(act => act.day === dayNumber);
}

// Compact billing line for a festival day tile on the generated poster:
// prefer the marked headliner(s) for that day, fall back to the full day
// bill if none are marked.
export function festivalDayBill(show, dayNumber) {
  const acts = festivalDayActs(show, dayNumber);
  const headliners = acts.filter(
    act => act.role === "headliner" || act.role === "co-headliner"
  );
  const pick = headliners.length ? headliners : acts;
  return pick.map(act => act.artist).join(" · ");
}
