import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Target } from 'lucide-react';
import { cx, PageHead, Tag } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
import { moduleById, modules } from '../content/modules';
import { useProgress } from '../state/progress';
import NotFound from './NotFound';
export const ORIGIN = { pdf: ['From the guide', 'teal'], both: ['Guide plus research', 'blue'], added: ['Added topic', 'violet'] } as const;
export default function ModulePage() {
  const { moduleId = '' } = useParams(), m = moduleById[moduleId], { data } = useProgress();
  useTitle(m?.title ?? 'Not found');
  if (!m) return <NotFound />;
  const nx = modules[m.n];
  return (
    <><Link to="/learn" className="mb-5 inline-flex items-center gap-2 text-muted hover:text-ink"><ArrowLeft size={16} />All modules</Link>
      <PageHead title={`${m.n}. ${m.title}`} lead={m.tagline}><p className="mt-2 text-muted">Source: {m.source}</p></PageHead>
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section><h2 className="mb-3 text-2xl font-semibold">Lessons</h2><ol className="space-y-3">{m.lessons.map((l, i) => { const k = `${m.id}/${l.id}`, d = data.completed[k]; return <li key={k}><Link to={`/learn/${k}`} className="panel flex items-center gap-4 p-4 hover:border-accent/60 sm:p-5"><span className={cx('num flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-semibold', d ? 'bg-teal text-night' : 'bg-raised text-accent')}>{d ? <Check size={18} aria-label="Completed" /> : `${m.n}.${i + 1}`}</span><span className="flex-1"><b className="text-lg text-ink">{l.title}</b><span className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">{l.minutes} min <Tag tone={ORIGIN[l.origin][1]}>{ORIGIN[l.origin][0]}</Tag></span></span><ArrowRight size={18} className="text-muted" /></Link></li>; })}</ol></section>
        <section className="space-y-6"><div className="panel p-5"><h2 className="mb-3 flex items-center gap-2 text-xl font-semibold"><Target size={19} className="text-teal" />You will be able to</h2><ul className="list-disc space-y-2 pl-5 marker:text-teal">{m.objectives.map((o) => <li key={o}>{o}</li>)}</ul></div><div className="rounded-2xl bg-teal/[.08] p-5"><h2 className="mb-2 text-xl font-semibold">Module summary</h2><p>{m.summary}</p></div>{nx && <Link className="btn btn-quiet" to={`/learn/${nx.id}`}>Next module: {nx.title}<ArrowRight size={16} /></Link>}</section>
      </div></>
  );
}
