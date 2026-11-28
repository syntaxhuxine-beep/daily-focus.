type Props = { value: number; label?: string; color?: string; size?: number; stroke?: number };

/** Circular progress gauge (0–100). */
export default function Ring({ value, label, color = 'hsl(var(--chart-1))', size = 96, stroke = 10 }: Props) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth={stroke} />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c - (v / 100) * c} className="transition-all duration-700" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold tabular-nums">{Math.round(v)}%</span>
      </div>
      {label && <span className="text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>}
    </div>
  );
}
