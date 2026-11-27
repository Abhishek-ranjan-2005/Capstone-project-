export const PALETTE = ['#2f4bff', '#f59e0b', '#10b981', '#ef4444', '#06b6d4', '#a855f7', '#84cc16', '#ec4899'];

export default function Graph({ subjects, graph, colors }) {
  const n = subjects.length;
  const cx = 160, cy = 160, R = n > 1 ? 110 : 0;
  const pos = subjects.map((_, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });
  const edges = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) if (graph[i][j]) edges.push([i, j]);

  return (
    <svg viewBox="0 0 320 320" role="img" aria-label="Conflict graph coloured by exam slot">
      {edges.map(([i, j]) => (
        <line key={i + '-' + j} x1={pos[i][0]} y1={pos[i][1]} x2={pos[j][0]} y2={pos[j][1]}
              stroke="var(--mute)" strokeWidth="1.5" opacity=".6" />
      ))}
      {pos.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="24" fill={PALETTE[(colors[i] - 1) % PALETTE.length]} stroke="var(--card)" strokeWidth="3" />
          <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
            {subjects[i].slice(0, 7)}
          </text>
        </g>
      ))}
    </svg>
  );
}
