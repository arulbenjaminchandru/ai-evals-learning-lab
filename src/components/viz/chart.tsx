import type { ReactNode } from 'react';
/** Shared Recharts styling, so all charts read as one system. */
export const axis = { stroke: '#9DB1CC', tick: { fill: '#9DB1CC', fontSize: 13 }, tickLine: false, axisLine: { stroke: '#28466F' } } as const;
export const grid = { stroke: '#1A3558', vertical: false } as const;
export const tip = { contentStyle: { background: '#132D52', border: '1px solid #28466F', borderRadius: 12, color: '#F1F6FD' }, labelStyle: { color: '#C9D8EA' }, itemStyle: { color: '#F1F6FD' }, cursor: { stroke: '#9DB1CC', strokeWidth: 1 } } as const;
export function Legend({ items }: { items: [string, string][] }) {
  return <div className="flex flex-wrap gap-x-5 gap-y-1">{items.map(([n, c]) => <span key={n} className="flex items-center gap-2 text-[15px] text-ink"><i className="h-1 w-5 rounded-full" style={{ background: c }} />{n}</span>)}</div>;
}
/** Interval drawn on a 0 to 100% scale. */
export function IntervalBar({ label, point, lo, hi, color, note }: { label: string; point: number; lo: number; hi: number; color: string; note?: ReactNode }) {
  return (
    <div><div className="flex flex-wrap justify-between gap-x-3"><span className="text-ink">{label}</span><span className="num text-[15px] text-ink">{(point * 100).toFixed(1)}% <span className="text-muted">({(lo * 100).toFixed(0)} to {(hi * 100).toFixed(0)}%)</span></span></div>
      <div className="relative mt-1.5 h-5 rounded bg-night/70" aria-hidden><div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full transition-all duration-300" style={{ left: `${lo * 100}%`, width: `${Math.max(0.5, (hi - lo) * 100)}%`, background: `${color}80` }} /><div className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface transition-all duration-300" style={{ left: `${point * 100}%`, background: color }} /></div>{note && <p className="text-sm text-muted">{note}</p>}</div>
  );
}
