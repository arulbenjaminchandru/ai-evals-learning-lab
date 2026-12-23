import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { isAnswered, type Answer } from '../components/quiz/grade';
import { AnswerInput, Feedback, QuestionText } from '../components/quiz/QuestionCard';
import { scoreAssessment } from '../components/quiz/score';
import { cx, Meter, PageHead, Slider, Stat } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
import { assessment as Q } from '../content/assessment';
import { lessonByKey, modules } from '../content/modules';
import { useProgress } from '../state/progress';
import { courseStats } from '../state/useStats';

const DRAFT = 'ai-evals-lab:draft';
type Draft = { stage: 'intro' | 'run' | 'result'; i: number; a: Record<string, Answer> };
const load = (): Draft => { try { const d = JSON.parse(sessionStorage.getItem(DRAFT) ?? ''); if (d?.a && ['intro', 'run', 'result'].includes(d.stage)) return { ...d, i: Math.min(Math.max(0, d.i | 0), Q.length - 1) }; } catch { /* no draft */ } return { stage: 'intro', i: 0, a: {} }; };

export default function Assessment() {
  useTitle('Final assessment');
  const { data, set, addAttempt } = useProgress(), s = courseStats(data), [d, setD] = useState<Draft>(load), [filter, setFilter] = useState<'wrong' | 'all'>('wrong'), top = useRef<HTMLDivElement>(null);
  useEffect(() => { try { sessionStorage.setItem(DRAFT, JSON.stringify(d)); } catch { /* ignore */ } }, [d]);
  useEffect(() => { window.scrollTo(0, 0); }, [d.stage]);
  const thr = <div className="panel p-5"><Slider label="Pass mark" value={data.threshold} min={50} max={100} step={5} onChange={(v) => set({ threshold: v })} format={(v) => `${v}%`} /><p className="text-sm text-muted">This is a setting for this learning site, not an industry standard. Changing it also changes which past attempts count as a pass.</p></div>;

  if (d.stage === 'intro') return (
    <div className="max-w-3xl"><PageHead title="Final assessment" lead={`${Q.length} questions covering all ${modules.length} modules. There is no time limit, and you see the explanations after you submit.`} />
      <div className="space-y-5"><div className="grid gap-3 sm:grid-cols-3"><Stat label="Lessons completed" value={`${s.done} / ${s.total}`} /><Stat label="Attempts" value={data.attempts.length} /><Stat label="Best score" value={data.attempts.length ? `${s.best}%` : 'None yet'} /></div>{thr}
        {s.done < s.total && <p>You can take the assessment now to find your gaps. The certificate also needs all {s.total} lessons to be completed.</p>}
        <button className="btn btn-primary !px-6 !py-3 text-lg" onClick={() => setD({ stage: 'run', i: 0, a: {} })}>Start assessment<ArrowRight size={18} /></button></div></div>
  );
  if (d.stage === 'run') {
    const q = Q[d.i], n = Q.filter((x) => isAnswered(x, d.a[x.id])).length, go = (i: number) => { setD({ ...d, i }); top.current?.scrollIntoView({ block: 'start' }); };
    const submit = () => { const r = scoreAssessment(Q, d.a); addAttempt({ at: Date.now(), score: r.score, threshold: data.threshold, byTopic: r.byTopic, answers: r.answers }); setD({ ...d, stage: 'result' }); };
    return (
      <div className="max-w-3xl scroll-mt-20" ref={top}><h1 className="mb-4 text-3xl font-bold">Final assessment</h1><Meter value={n / Q.length} tone="teal" label="Questions answered" /><p className="mb-4 mt-2 text-muted">{n} of {Q.length} answered</p>
        <nav aria-label="Questions" className="mb-6 flex flex-wrap gap-1.5">{Q.map((x, i) => <button key={x.id} aria-label={`Question ${i + 1}${isAnswered(x, d.a[x.id]) ? ', answered' : ''}`} aria-current={i === d.i ? 'step' : undefined} onClick={() => go(i)} className={cx('num h-9 w-9 rounded-lg text-sm font-semibold', i === d.i ? 'bg-cyan text-night' : isAnswered(x, d.a[x.id]) ? 'bg-teal/25 text-ink' : 'bg-surface text-muted hover:text-ink')}>{i + 1}</button>)}</nav>
        <section className="panel p-5 sm:p-6"><QuestionText q={q} n={`Question ${d.i + 1} of ${Q.length}`} /><AnswerInput key={q.id} q={q} value={d.a[q.id]} onChange={(v) => setD({ ...d, a: { ...d.a, [q.id]: v } })} reveal={false} /></section>
        <div className="mt-5 flex flex-wrap gap-3"><button className="btn btn-quiet" disabled={d.i === 0} onClick={() => go(d.i - 1)}><ArrowLeft size={16} />Back</button>{d.i < Q.length - 1 && <button className="btn btn-primary" onClick={() => go(d.i + 1)}>Next<ArrowRight size={16} /></button>}<button className={cx('btn', n === Q.length ? 'btn-primary' : 'btn-quiet')} disabled={n < Q.length} onClick={submit}>Submit answers</button>{n < Q.length && d.i === Q.length - 1 && <p className="self-center text-warn">{Q.length - n} still to answer</p>}</div></div>
    );
  }
  const r = scoreAssessment(Q, d.a), pass = r.score >= data.threshold, topics = modules.filter((m) => r.byTopic[m.id]), revisit = [...new Set(Q.filter((q) => !r.answers[q.id]).map((q) => q.lesson!))], list = Q.filter((q) => filter === 'all' || !r.answers[q.id]);
  return (
    <div className="space-y-10"><header className={cx('rounded-2xl p-6 sm:p-8', pass ? 'bg-good/10' : 'bg-warn/10')}><h1 className="text-3xl font-bold sm:text-4xl">{pass ? 'You passed' : 'Not there yet'}</h1><p className="num mt-2 text-5xl font-semibold text-ink">{r.score}%</p><p className="mt-2 text-lg">{r.right} of {Q.length} correct. Your pass mark is {data.threshold}%.</p>
      <div className="mt-5 flex flex-wrap gap-3">{pass && <Link className="btn btn-primary" to="/certificate">{s.done === s.total ? 'Get your certificate' : 'See what the certificate still needs'}</Link>}<button className="btn btn-quiet" onClick={() => setD({ stage: 'intro', i: 0, a: {} })}>Take it again</button></div></header>
      <div className="grid gap-8 lg:grid-cols-2"><section><h2 className="mb-4 text-2xl font-bold">Score by topic</h2><ul className="space-y-3">{topics.map((m) => { const [a, b] = r.byTopic[m.id]; return <li key={m.id}><div className="mb-1 flex justify-between gap-3"><Link className="text-ink hover:text-accent" to={`/learn/${m.id}`}>{m.title}</Link><span className="num">{a}/{b}</span></div><Meter value={a / b} tone={a === b ? 'good' : a ? 'warn' : 'bad'} label={m.title} /></li>; })}</ul></section>
        <section className="space-y-6"><div><h2 className="mb-3 text-2xl font-bold">Lessons to revisit</h2>{revisit.length ? <ul className="space-y-2">{revisit.map((k) => <li key={k}><Link className="link" to={`/learn/${k}`}>{lessonByKey[k].label} {lessonByKey[k].lesson.title}</Link></li>)}</ul> : <p className="text-ink">None. You answered every question correctly.</p>}</div>{thr}</section></div>
      <section><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">{filter === 'all' ? 'All answers' : 'Answers to review'}</h2><button className="btn btn-quiet" onClick={() => setFilter(filter === 'all' ? 'wrong' : 'all')}>{filter === 'all' ? 'Show incorrect only' : `Show all ${Q.length}`}</button></div>
        <div className="space-y-4">{list.map((q) => <article key={q.id} className="panel p-5 sm:p-6"><QuestionText q={q} n={`Question ${Q.indexOf(q) + 1}`} /><AnswerInput q={q} value={d.a[q.id]} onChange={() => {}} reveal /><div className="mt-4"><Feedback q={q} value={d.a[q.id]} /></div></article>)}{!list.length && <p className="text-ink">Nothing to review. Every answer was correct.</p>}</div></section></div>
  );
}
