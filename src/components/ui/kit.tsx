import { useId, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Evidence, Tone } from '../../content/types';

export const HEX: Record<Tone, string> = { blue: '#5b93ff', cyan: '#38c6f4', teal: '#20C3AF', violet: '#a585ff', good: '#2fc48d', warn: '#F5A623', bad: '#f56a80' };
/** Validated categorical order for charts on the dark surface. */
export const SERIES = ['#3d7dff', '#12a594', '#a06bff', '#c98500'];
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Tag({ children, tone = 'blue' }: { children: ReactNode; tone?: Tone }) {
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold" style={{ color: HEX[tone], background: `${HEX[tone]}1c` }}>{children}</span>;
}
const EV: Record<Evidence, [string, Tone, string]> = {
  established: ['Established', 'teal', 'Widely accepted fact or definition'],
  practice: ['Industry practice', 'blue', 'Common professional guidance, not a law'],
  research: ['Research finding', 'violet', 'Reported in published research; may not generalise'],
  illustrative: ['Illustrative', 'warn', 'Made up to teach the idea'],
};
export function EvidenceTag({ e }: { e: Evidence }) {
  return <span title={EV[e][2]}><Tag tone={EV[e][1]}>{EV[e][0]}</Tag></span>;
}

export function Slider({ label, value, min, max, step = 1, onChange, format = String, hint }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string; hint?: string }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[15px] font-medium text-ink">{label}</label>
        <output htmlFor={id} className="num text-[15px] text-cyan">{format(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={format(value)}
        style={{ ['--fill' as string]: `${((value - min) / (max - min)) * 100}%` }} onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <p className="-mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}
export function Toggle({ label, on, onChange, hint }: { label: string; on: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-start gap-3 rounded-xl p-2 text-left hover:bg-raised/60">
      <span className={cx('mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-1 transition-colors', on ? 'bg-teal' : 'bg-edge')}>
        <span className={cx('h-4 w-4 rounded-full bg-white transition-transform', on && 'translate-x-5')} />
      </span>
      <span><span className="block text-[15px] font-medium text-ink">{label}</span>{hint && <span className="block text-sm text-muted">{hint}</span>}</span>
    </button>
  );
}
export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5 rounded-xl border border-edge/70 bg-night/50 p-1.5">
      {options.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} onClick={() => onChange(v)}
          className={cx('min-h-[36px] rounded-lg px-3 text-[15px] font-medium transition-colors', v === value ? 'bg-accent text-night' : 'text-soft hover:bg-raised hover:text-ink')}>{l}</button>
      ))}
    </div>
  );
}
export function Stat({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: Tone }) {
  return (
    <div className="rounded-xl bg-night/60 px-4 py-3">
      <div className="text-sm text-muted">{label}</div>
      <div className="num text-2xl font-semibold text-ink" style={tone ? { color: HEX[tone] } : undefined}>{value}</div>
      {note && <div className="text-sm leading-snug text-muted">{note}</div>}
    </div>
  );
}
export function Meter({ value, tone = 'cyan', label }: { value: number; tone?: Tone; label: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100} className="h-2 w-full overflow-hidden rounded-full bg-edge/60">
      <motion.div className="h-full rounded-full" style={{ background: HEX[tone] }} initial={false} animate={{ width: `${v * 100}%` }} transition={{ duration: 0.5 }} />
    </div>
  );
}
export function Verdict({ v }: { v: 'pass' | 'fail' | 'partial' }) {
  return <Tag tone={v === 'pass' ? 'good' : v === 'fail' ? 'bad' : 'warn'}>{v === 'pass' ? '✓ Pass' : v === 'fail' ? '✕ Fail' : '◐ Partial'}</Tag>;
}
export function PageHead({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <header className="mb-8 max-w-3xl">
      <h1 className="text-3xl font-bold leading-tight sm:text-[2.6rem]">{title}</h1>
      <p className="mt-3 max-w-read text-lg text-soft">{lead}</p>
      {children}
    </header>
  );
}
