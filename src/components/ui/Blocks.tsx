import { AlertTriangle, BookOpen, Lightbulb, Scale, Sparkles } from 'lucide-react';
import type { Block, Tone } from '../../content/types';
import { EvidenceTag, HEX, Verdict } from './kit';
import { Rich } from './Rich';

const NOTE = {
  analogy: { I: Lightbulb, tone: 'teal' as Tone, name: 'Analogy' },
  caution: { I: AlertTriangle, tone: 'warn' as Tone, name: 'Watch out' },
  nuance: { I: Scale, tone: 'violet' as Tone, name: 'Nuance' },
  tip: { I: Sparkles, tone: 'blue' as Tone, name: 'Tip' },
  source: { I: BookOpen, tone: 'violet' as Tone, name: 'Note on the source guide' },
};

export function DataTable({ head, rows, caption }: { head: string[]; rows: string[][]; caption?: string }) {
  return (
    <figure className="panel my-1 overflow-hidden">
      {/* Phones: stacked rows. Larger screens: a normal table. */}
      <div className="divide-y divide-edge/60 sm:hidden">
        {rows.map((r, i) => (
          <dl key={i} className="space-y-2 p-4">
            {r.map((c, j) => <div key={j}><dt className="text-sm text-muted">{head[j]}</dt><dd className={j === 0 ? 'font-semibold text-ink' : 'text-soft'}><Rich text={c} /></dd></div>)}
          </dl>
        ))}
      </div>
      <div className="scroll-x hidden sm:block" tabIndex={0} role="region" aria-label={caption ?? head.join(', ')}>
        <table className="w-full text-left text-[15px]">
          <thead><tr className="bg-raised/70">{head.map((h) => <th key={h} scope="col" className="px-4 py-2.5 font-semibold text-ink">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-edge/60">
            {rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={`px-4 py-3 align-top ${j === 0 ? 'font-semibold text-ink' : ''}`}><Rich text={c} /></td>)}</tr>)}
          </tbody>
        </table>
      </div>
      {caption && <figcaption className="border-t border-edge/60 px-4 py-2.5 text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}

function One({ b }: { b: Block }) {
  if (typeof b === 'string') return <p className="max-w-read"><Rich text={b} /></p>;
  if ('h' in b) return <h4 className="pt-2 text-xl font-semibold">{b.h}</h4>;
  if ('list' in b) {
    const L = b.ordered ? 'ol' : 'ul';
    return <L className={`max-w-read space-y-2 pl-5 ${b.ordered ? 'list-decimal marker:font-semibold marker:text-accent' : 'list-disc marker:text-accent'}`}>{b.list.map((t, i) => <li key={i} className="pl-1"><Rich text={t} /></li>)}</L>;
  }
  if ('table' in b) return <DataTable {...b.table} />;
  if ('note' in b) {
    const { I, tone, name } = NOTE[b.note];
    return (
      <aside className="max-w-3xl rounded-2xl p-5" style={{ background: `${HEX[tone]}12` }}>
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <I size={18} style={{ color: HEX[tone] }} aria-hidden /><span className="sr-only">{name}:</span>
          <span className="font-display text-lg font-semibold text-ink">{b.title}</span>{b.evidence && <EvidenceTag e={b.evidence} />}
        </div>
        <p><Rich text={b.body} /></p>
      </aside>
    );
  }
  if ('code' in b) return (
    <figure className="panel overflow-hidden"><pre className="scroll-x p-4 font-mono text-[13.5px] leading-relaxed text-soft" tabIndex={0}><code>{b.code}</code></pre><figcaption className="border-t border-edge/60 px-4 py-2.5 text-sm text-muted"><Rich text={b.caption} /></figcaption></figure>
  );
  if ('steps' in b) return (
    <ol className="max-w-3xl space-y-4">
      {b.steps.map((s, i) => <li key={i} className="flex gap-4"><span className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-raised font-semibold text-accent">{i + 1}</span><div><b className="text-ink">{s.t}</b><p><Rich text={s.d} /></p></div></li>)}
    </ol>
  );
  return (
    <div className="space-y-3">
      {b.evalRows.map((r, i) => (
        <div key={i} className="panel grid gap-x-6 gap-y-3 p-5 md:grid-cols-3">
          {([['Input', r.input, 'violet'], ['Expected', r.expected, 'teal'], ['Actual', r.actual, 'cyan']] as const).map(([k, t, c]) => (
            <div key={k}><div className="mb-0.5 text-sm font-semibold" style={{ color: HEX[c] }}>{k}</div><Rich text={t} /></div>
          ))}
          <div className="flex flex-wrap items-start gap-3 border-t border-edge/60 pt-3 md:col-span-3"><Verdict v={r.verdict} /><span className="flex-1 basis-60"><Rich text={r.why} /></span></div>
        </div>
      ))}
    </div>
  );
}
export function Blocks({ blocks }: { blocks: Block[] }) { return <div className="space-y-4">{blocks.map((b, i) => <One key={i} b={b} />)}</div>; }
