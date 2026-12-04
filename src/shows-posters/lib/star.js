// Five-point star SVG path, sized by show count, baked server-side so the
// tour-map page needs zero client-side JS. Centered at (cx, cy).
export function starPath(cx, cy, count) {
  const outer = Math.min(15, 4.5 + Math.sqrt(Math.max(count, 1)) * 2.4);
  const inner = outer * 0.42;
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `M${points.join("L")}Z`;
}
