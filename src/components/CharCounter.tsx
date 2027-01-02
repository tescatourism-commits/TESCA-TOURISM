'use client';

export function CharCounter({
  value,
  max,
  className = '',
}: {
  value: string;
  max: number;
  className?: string;
}) {
  const len = value.length;
  const pct = max > 0 ? len / max : 0;
  const tone =
    len >= max
      ? 'text-red-600 font-bold'
      : pct >= 0.85
      ? 'text-amber-700 font-semibold'
      : 'text-ink-muted';

  return (
    <span
      aria-live="polite"
      className={`tabular-nums text-[11px] leading-none shrink-0 ${tone} ${className}`}
    >
      {len}/{max}
    </span>
  );
}
