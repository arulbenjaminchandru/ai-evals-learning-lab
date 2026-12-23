import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
import { cx, PageHead } from '../components/ui/kit';
import { Rich } from '../components/ui/Rich';
import { useTitle } from '../components/ui/useTitle';
import { glossary, termById } from '../content/glossary';
const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term));
export default function Glossary() {
  useTitle('Glossary'); const [p, setP] = useSearchParams(), open = p.get('t'), [q, setQ] = useState('');
  const list = useMemo(() => { const s = q.trim().toLowerCase(); return s ? sorted.filter((t) => `${t.term} ${t.simple} ${t.technical}`.toLowerCase().includes(s)).sort((a, b) => Number(b.term.toLowerCase().includes(s)) - Number(a.term.toLowerCase().includes(s))) : sorted; }, [q]);
  useEffect(() => { if (open) document.getElementById(`t-${open}`)?.scrollIntoView({ block: 'center' }); }, [open]);
  const go = (id: string) => { setQ(''); setP({ t: id }, { replace: true }); };
  return (
    <div className="max-w-4xl"><PageHead title="Glossary" lead={`${glossary.length} terms, each with a plain definition, a technical one and an example.`} />
      <label className="relative mb-2 block"><span className="sr-only">Search the glossary</span><Search size={18} className="absolute left-3.5 top-3.5 text-muted" aria-hidden /><input type="search" className="field !pl-11" placeholder="Search terms and definitions" value={q} onChange={(e) => setQ(e.target.value)} /></label><p className="mb-4 text-sm text-muted" aria-live="polite">{list.length} {list.length === 1 ? 'term' : 'terms'}</p>
      <ul className="space-y-2">{list.map((t) => { const on = open === t.id; return <li key={t.id} id={`t-${t.id}`} className={cx('panel', on && '!border-cyan/60')}><button aria-expanded={on} onClick={() => setP(on ? {} : { t: t.id }, { replace: true })} className="flex w-full items-start justify-between gap-4 p-4 text-left"><span><b className="font-display text-lg text-ink">{t.term}</b><span className="block">{t.simple}</span></span><ChevronDown size={18} className={cx('mt-1.5 shrink-0 text-muted transition-transform', on && 'rotate-180')} /></button>
        {on && <div className="space-y-3 border-t border-edge/60 p-4"><p><b className="text-ink">Technical.</b> <Rich text={t.technical} /></p><p><b className="text-ink">Example.</b> <Rich text={t.example} /></p><p className="flex flex-wrap items-center gap-2"><b className="text-ink">Related.</b>{t.related.map((r) => <button key={r} className="rounded-lg bg-raised px-2.5 py-1 text-[15px] text-ink hover:text-accent" onClick={() => go(r)}>{termById[r].term}</button>)}</p></div>}</li>; })}</ul>
      {!list.length && <p>No terms match “{q}”. Try a shorter word, or <button className="link" onClick={() => setQ('')}>clear the search</button>.</p>}</div>
  );
}
