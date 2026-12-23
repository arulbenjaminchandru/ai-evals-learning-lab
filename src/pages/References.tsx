import { useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { EvidenceTag, PageHead, Segmented } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
import { CHECKED_ON, references } from '../content/references';
type K = 'all' | 'paper' | 'docs' | 'article' | 'standard' | 'tool';
export default function References() {
  useTitle('References'); const [k, setK] = useState<K>('all'), [q, setQ] = useState(''), s = q.trim().toLowerCase();
  const list = references.filter((r) => (k === 'all' || r.kind === k) && `${r.title} ${r.org} ${r.note}`.toLowerCase().includes(s));
  return (
    <><PageHead title="References" lead={`${references.length} sources used in this course. Titles, dates and links were checked on ${CHECKED_ON}.`}><p className="mt-3 max-w-read text-[15px]">Many papers here are preprints. “Research finding” means a result reported in a study, which may not hold for every model or task.</p></PageHead>
      <div className="mb-3 flex flex-wrap gap-3"><Segmented<K> label="Type" value={k} onChange={setK} options={[['all', 'All'], ['paper', 'Papers'], ['docs', 'Documentation'], ['article', 'Articles'], ['standard', 'Standards'], ['tool', 'Tools']]} /><label className="relative min-w-[220px] flex-1"><span className="sr-only">Search references</span><Search size={18} className="absolute left-3.5 top-3.5 text-muted" aria-hidden /><input type="search" className="field h-full !pl-11" placeholder="Search references" value={q} onChange={(e) => setQ(e.target.value)} /></label></div><p className="mb-4 text-sm text-muted" aria-live="polite">{list.length} shown</p>
      <ul className="grid gap-3 md:grid-cols-2">{list.map((r) => <li key={r.id} className="panel flex flex-col p-5"><a href={r.url} target="_blank" rel="noreferrer" className="font-display text-lg font-semibold leading-snug text-ink hover:text-accent">{r.title} <ExternalLink size={15} className="inline" aria-label="(opens in a new tab)" /></a><p className="mt-1 text-sm text-muted">{r.org}, {r.date}</p><p className="mb-3 mt-2 flex-1">{r.note}</p><div><EvidenceTag e={r.evidence} /></div></li>)}</ul>{!list.length && <p>No references match. Try another type or a shorter search.</p>}</>
  );
}
