interface Props {
  score: number;
  variant: "real" | "fake" | "suspect";
  size?: number;
}

const colorMap = {
  real: "hsl(var(--verdict-real))",
  fake: "hsl(var(--verdict-fake))",
  suspect: "hsl(var(--verdict-suspect))",
};

const TrustRing = ({ score, variant, size = 180 }: Props) => {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const color = colorMap[variant];

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="hsl(var(--muted))" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-display font-semibold" style={{ color }}>{score}</span>
        <span className="text-xs uppercase tracking-widest text-muted-foreground mt-1">Trust Score</span>
      </div>
    </div>
  );
};

export default TrustRing;
