/**
 * Static fallback for the snow sea: a stack of ridgelines drawn in SVG.
 * Deterministic (no randomness), so server and client output match.
 */
function h(x: number, row: number) {
  const r = (v: number) => 1 - Math.abs(Math.sin(v));
  const far = 1 - row / 22;
  const peaks =
    Math.pow(r(x * 2.1 + row * 0.37), 3) * 0.55 +
    Math.pow(r(x * 4.7 - row * 0.21 + 1.3), 4) * 0.3 +
    Math.pow(r(x * 9.3 + row * 0.11 + 2.1), 5) * 0.15;
  const swell = Math.sin(x * 7 + row * 0.9) * 0.08 + Math.sin(x * 3.3 - row * 0.4) * 0.1;
  return peaks * Math.pow(Math.max(far, 0), 1.6) * 1.15 + swell * (0.35 + 0.65 * (1 - far));
}

export function Ridgelines({ className = "" }: { className?: string }) {
  const W = 1200;
  const H = 420;
  const rows = 22;
  const steps = 120;
  const paths: { d: string; o: number }[] = [];
  for (let row = 0; row < rows; row++) {
    const base = 70 + (row / (rows - 1)) ** 1.25 * (H - 90);
    const amp = 120 - row * 3.2;
    let d = `M0 ${H}`;
    for (let i = 0; i <= steps; i++) {
      const x = i / steps;
      const y = base - h(x, row) * amp;
      d += ` L${(x * W).toFixed(1)} ${y.toFixed(1)}`;
    }
    d += ` L${W} ${H} Z`;
    paths.push({ d, o: 0.25 + (row / rows) * 0.55 });
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={className} aria-hidden focusable="false">
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill="var(--color-paper)" stroke="var(--color-ink)" strokeOpacity={p.o} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
