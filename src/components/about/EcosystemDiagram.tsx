/**
 * How the Intelligence Marketplace fits together: four pillars around one aim,
 * with the four ways people use it on the outer ring.
 */
const stages = [
  { label: "Discover", x: 240, y: 50 },
  { label: "Understand", x: 410, y: 220 },
  { label: "Apply", x: 240, y: 390 },
  { label: "Build", x: 70, y: 220 },
];

const pillars = [
  { lines: ["Intelligence", "& Research"], x: 322, y: 138 },
  { lines: ["Advisory", "& Consulting"], x: 322, y: 302 },
  { lines: ["Technology", "& Products"], x: 158, y: 302 },
  { lines: ["Learning", "& Capability"], x: 158, y: 138 },
];

const EcosystemDiagram = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 480 440"
    className={className}
    role="img"
    aria-label="Diagram of the Intelligence Marketplace: research, advisory, technology and learning arranged around useful intelligence, connected by four stages: discover, understand, apply and build."
  >
    {/* outer ring */}
    <circle cx="240" cy="220" r="170" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
    <circle cx="240" cy="220" r="170" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeDasharray="2 10" strokeLinecap="round" opacity="0.55" />
    {/* quadrant dividers */}
    <line x1="240" y1="66" x2="240" y2="374" stroke="hsl(var(--border))" strokeWidth="1" />
    <line x1="86" y1="220" x2="394" y2="220" stroke="hsl(var(--border))" strokeWidth="1" />

    {pillars.map((p) => (
      <text key={p.lines[0]} x={p.x} y={p.y} textAnchor="middle" className="fill-foreground font-display" fontSize="13" fontWeight="600">
        {p.lines.map((line, i) => (
          <tspan key={line} x={p.x} dy={i === 0 ? 0 : 17}>{line}</tspan>
        ))}
      </text>
    ))}

    {/* centre */}
    <circle cx="240" cy="220" r="62" fill="hsl(var(--primary))" />
    <text x="240" y="215" textAnchor="middle" className="font-mono" fill="hsl(var(--primary-foreground))" fontSize="11" letterSpacing="1.5">USEFUL</text>
    <text x="240" y="233" textAnchor="middle" className="font-mono" fill="hsl(var(--primary-foreground))" fontSize="11" letterSpacing="1.5">INTELLIGENCE</text>

    {/* stages on the ring */}
    {stages.map((s, i) => (
      <g key={s.label}>
        <rect x={s.x - 64} y={s.y - 17} width="128" height="34" rx="17" fill="hsl(var(--background))" stroke="hsl(var(--accent))" strokeWidth="1.5" />
        <text x={s.x - 50} y={s.y + 4} className="font-mono" fill="hsl(var(--accent))" fontSize="10">{`0${i + 1}`}</text>
        <text x={s.x + 10} y={s.y + 4.5} textAnchor="middle" className="fill-foreground font-display" fontSize="13" fontWeight="600">{s.label}</text>
      </g>
    ))}
  </svg>
);

export default EcosystemDiagram;
