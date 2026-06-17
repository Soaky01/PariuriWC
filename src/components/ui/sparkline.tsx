/**
 * Minimal SVG sparkline for a numeric series (e.g. cumulative points over
 * matches). Pure / server-renderable. `preserveAspectRatio="none"` lets it
 * stretch to whatever box it's dropped into.
 */
export function Sparkline({
  data,
  width = 120,
  height = 28,
  stroke = "var(--lime)",
  fill = true,
  className,
}: {
  data: number[];
  width?: number;
  height?: number;
  stroke?: string;
  fill?: boolean;
  className?: string;
}) {
  if (data.length < 2) return null;

  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const pad = 1.5;
  const inner = height - pad * 2;

  const xy = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = pad + inner - ((v - min) / range) * inner;
    return [x, y] as const;
  });

  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `0,${height} ${line} ${width},${height}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden
    >
      {fill && <polygon points={area} fill={stroke} fillOpacity={0.12} />}
      <polyline
        points={line}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
