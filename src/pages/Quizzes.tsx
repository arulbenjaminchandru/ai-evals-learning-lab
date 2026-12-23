import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { QuestionCard } from '../components/quiz/QuestionCard';
import { Meter, PageHead, Stat } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
import { lessonByKey } from '../content/modules';
import { quizSets, type QuizSet } from '../content/quizzes';
import { useProgress } from '../state/progress';

export default function Quizzes() {
  const { id } = useParams(), q = quizSets.find((x) => x.id === id), { data } = useProgress(); useTitle(q?.title ?? 'Quizzes');
  if (q) return <Quiz key={q.id} q={q} />;
  return <><PageHead title="Quizzes" lead="Six kinds of question, with an explanation after every answer. Wrong options explain why they are wrong, so guessing still teaches you something." /><ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{quizSets.map((s) => { const n = s.questions.filter((x) => x.id in data.firstTry).length; return <li key={s.id}><Link to={`/quizzes/${s.id}`} className="panel flex h-full flex-col p-5 hover:border-accent/60"><h2 className="text-xl font-semibold">{s.title}</h2><p className="mb-4 mt-1 flex-1">{s.about}</p><Meter value={n / s.questions.length} tone="teal" label={`${s.title} progress`} /><p className="mt-2 text-sm text-muted">{n} of {s.questions.length} answered</p></Link></li>; })}</ul></>;
}
function Quiz({ q }: { q: QuizSet }) {
  const [i, setI] = useState(0), [res, setRes] = useState<Record<number, boolean>>({}), n = q.questions.length, cur = q.questions[i], right = Object.values(res).filter(Boolean).length;
  const ls = cur && lessonByKey[cur.lesson!], nx = quizSets[(quizSets.indexOf(q) + 1) % quizSets.length];
  return (
    <div className="max-w-3xl"><Link to="/quizzes" className="mb-4 inline-flex items-center gap-2 text-muted hover:text-ink"><ArrowLeft size={16} />All quizzes</Link><PageHead title={q.title} lead={q.about} />
      {i < n ? <><div className="mb-4"><Meter value={i / n} label="Quiz progress" /></div><QuestionCard key={cur.id} q={cur} n={`Question ${i + 1} of ${n}`} onDone={(ok) => setRes((r) => (i in r ? r : { ...r, [i]: ok }))} />
        {i in res && <div className="mt-4 flex flex-wrap items-center gap-4"><button className="btn btn-primary" onClick={() => setI(i + 1)}>{i + 1 < n ? 'Next question' : 'See results'}<ArrowRight size={16} /></button><Link className="link" to={`/learn/${cur.lesson}`}>Review: {ls.lesson.title}</Link></div>}</>
        : <div className="panel space-y-5 p-6"><Stat label="Right first time" value={`${right} / ${n}`} tone={right === n ? 'good' : undefined} />{right < n ? <div><h2 className="mb-2 text-xl font-semibold">Worth another look</h2><ul className="space-y-1.5">{[...new Set(q.questions.filter((_, k) => !res[k]).map((x) => x.lesson!))].map((k) => <li key={k}><Link className="link" to={`/learn/${k}`}>{lessonByKey[k].lesson.title}</Link></li>)}</ul></div> : <p className="text-ink">Every answer was right first time.</p>}<div className="flex flex-wrap gap-3"><button className="btn btn-quiet" onClick={() => { setI(0); setRes({}); }}>Take it again</button><Link className="btn btn-primary" to={`/quizzes/${nx.id}`}>Next: {nx.title}</Link></div></div>}
    </div>
  );
}
