import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { QuestionCard } from '../components/quiz/QuestionCard';
import { DataTable } from '../components/ui/Blocks';
import { cx, HEX, PageHead, Tag, Verdict } from '../components/ui/kit';
import { Rich } from '../components/ui/Rich';
import { useTitle } from '../components/ui/useTitle';
import { IntervalBar } from '../components/viz/chart';
import { caseStudies, type CaseStudy } from '../content/cases';
import { wilson } from '../lib/stats';

export default function Cases() {
  const { id } = useParams(), c = caseStudies.find((x) => x.id === id); useTitle(c?.title ?? 'Case studies');
  if (c) return <Case key={c.id} c={c} />;
  return <><PageHead title="Case studies" lead="Seven products, each evaluated from business problem to improvement plan. The companies, outputs and results are invented, and the methods are the ones you would use at work." /><ul className="grid gap-4 md:grid-cols-2">{caseStudies.map((x) => <li key={x.id}><Link to={`/cases/${x.id}`} className="panel block h-full p-5 hover:border-accent/60"><Tag tone="teal">{x.tag}</Tag><h2 className="mt-3 text-xl font-semibold">{x.title}</h2><p className="mt-1">{x.problem}</p></Link></li>)}</ul></>;
}
function Case({ c }: { c: CaseStudy }) {
  const [mine, setMine] = useState<Record<string, boolean>>({}), [after, setAfter] = useState(false), i = caseStudies.indexOf(c), nx = caseStudies[(i + 1) % caseStudies.length];
  const H = (t: string) => <h2 className="mb-3 text-2xl font-bold">{t}</h2>;
  return (
    <article className="space-y-12"><div><Link to="/cases" className="mb-4 inline-flex items-center gap-2 text-muted hover:text-ink"><ArrowLeft size={16} />All case studies</Link><PageHead title={c.title} lead={c.problem} /></div>
      <section className="grid gap-8 lg:grid-cols-[1fr_1.4fr]"><div>{H('Evaluation objectives')}<ul className="list-disc space-y-2 pl-5 marker:text-teal">{c.objectives.map((o) => <li key={o}>{o}</li>)}</ul></div>
        <div>{H('Test dataset')}<ul className="space-y-3">{c.dataset.map((d) => { const tot = c.dataset.reduce((a, x) => a + x.n, 0); return <li key={d.slice}><div className="flex justify-between gap-3"><span className="font-medium text-ink">{d.slice}</span><span className="num text-ink">{d.n}</span></div><div className="my-1 h-2 rounded-r bg-blue" style={{ width: `${(d.n / tot) * 100}%` }} /><p className="text-[15px]">{d.why}</p></li>; })}<li className="text-muted">Total: {c.dataset.reduce((a, x) => a + x.n, 0)} cases</li></ul></div></section>
      <section>{H('Evaluation criteria')}<DataTable head={['Criterion', 'Rule', 'Scored by', 'Release gate']} rows={c.criteria.map((x) => [x.name, x.rule, x.method, x.gate])} /></section>
      <section>{H('Sample outputs: you score them')}<p className="mb-4 max-w-read">Mark each criterion, and compare your view with the reference as you go.</p><div className="space-y-4">{c.outputs.map((o, k) => <div key={k} className="panel p-5"><p><b className="text-violet">Input</b> <Rich text={o.input} /></p><p className="mt-1 text-lg text-ink"><b className="text-base text-cyan">Output</b> <Rich text={o.output} /></p>
        <ul className="mt-4 space-y-2">{c.criteria.map((cr, j) => { const ref = o.marks[j], key = `${k}-${j}`, v = mine[key]; return <li key={cr.name} className="flex flex-wrap items-center gap-x-3 gap-y-1.5"><span className="w-full font-medium text-ink sm:w-52">{cr.name}</span>{ref === null ? <span className="text-muted">Does not apply here</span> : <>{[true, false].map((x) => <button key={String(x)} aria-pressed={v === x} aria-label={`${cr.name}: ${x ? 'pass' : 'fail'}`} onClick={() => setMine({ ...mine, [key]: x })} className={cx('btn !min-h-[36px] !py-1 text-sm', v === x ? (x ? 'bg-good text-night' : 'bg-bad text-night') : 'btn-quiet')}>{x ? 'Pass' : 'Fail'}</button>)}{v !== undefined && <span className="flex items-center gap-2" aria-live="polite">Reference: <Verdict v={ref ? 'pass' : 'fail'} />{v !== ref && <span className="text-warn">You differ</span>}</span>}</>}</li>; })}</ul>
        {o.marks.every((m, j) => m === null || mine[`${k}-${j}`] !== undefined) && <p className="mt-4 rounded-xl bg-night/60 p-3"><Rich text={o.notes} /></p>}</div>)}</div></section>
      <section className="grid gap-8 lg:grid-cols-2"><div>{H('Weaknesses found')}<ul className="space-y-2">{c.weaknesses.map((w) => <li key={w} className="flex gap-3"><span className="font-bold text-bad" aria-hidden>✕</span>{w}</li>)}</ul></div><div>{H('Recommended improvements')}<ul className="space-y-2">{c.improvements.map((w) => <li key={w} className="flex gap-3"><span className="font-bold text-good" aria-hidden>→</span>{w}</li>)}</ul></div></section>
      <section>{H('Results before and after')}<div className="panel space-y-5 p-5"><button className="btn btn-primary" onClick={() => setAfter(!after)}>{after ? 'Show before the fix' : 'Apply the improvements'}</button>{c.results.map((r) => { const [k, n] = after ? r.after : r.before, [l, h] = wilson(k, n); return <IntervalBar key={r.metric} label={`${r.metric}: ${k} of ${n}`} point={k / n} lo={l} hi={h} color={after ? HEX.teal : HEX.warn} />; })}<p className="text-sm text-muted">Illustrative results. The band is the 95% Wilson interval, which is wide when there are few cases.</p></div></section>
      <aside className="rounded-2xl bg-teal/[.08] p-6"><h2 className="mb-1 text-xl font-semibold">What this case teaches</h2><p className="text-lg text-ink">{c.lesson}</p></aside>
      <section>{H('Check your reasoning')}<QuestionCard q={{ id: `case-${c.id}`, type: 'scenario', prompt: c.question.prompt, options: c.question.options, why: c.question.why }} /></section>
      <Link to={`/cases/${nx.id}`} className="btn btn-quiet">Next case: {nx.title}<ArrowRight size={16} /></Link></article>
  );
}
