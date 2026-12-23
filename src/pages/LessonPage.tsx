import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock } from 'lucide-react';
import { QuestionCard } from '../components/quiz/QuestionCard';
import { Sim } from '../components/sims/registry';
import { Blocks } from '../components/ui/Blocks';
import { cx, Tag } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
import { Visual } from '../components/viz/Visual';
import { lessonByKey, lessons } from '../content/modules';
import { refById } from '../content/references';
import { useProgress } from '../state/progress';
import { ORIGIN } from './ModulePage';
import NotFound from './NotFound';

const STEPS = [['simple', 'In plain English'], ['why', 'Why it matters'], ['visual', 'See how it works'], ['example', 'A practical example'], ['try', 'Try it yourself'], ['check', 'Check your understanding'], ['recap', 'Key takeaways']] as const;
const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

export default function LessonPage() {
  const { moduleId, lessonId } = useParams(), key = `${moduleId}/${lessonId}`, cur = lessonByKey[key];
  return cur ? <Lesson key={key} k={key} /> : <NotFound />;
}
function Lesson({ k }: { k: string }) {
  const { module: m, lesson: l, label } = lessonByKey[k], i = lessons.findIndex((x) => x.key === k), prev = lessons[i - 1], next = lessons[i + 1];
  const { data, complete, visit } = useProgress(), nav = useNavigate(), [at, setAt] = useState('simple');
  useTitle(l.title);
  useEffect(() => visit(k), [k, visit]);
  useEffect(() => {
    const o = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAt(e.target.id)), { rootMargin: '-20% 0px -70% 0px' });
    STEPS.forEach(([id]) => { const el = document.getElementById(id); if (el) o.observe(el); });
    return () => o.disconnect();
  }, []);
  const answered = l.check.filter((q) => q.id in data.firstTry).length, ready = answered === l.check.length, done = !!data.completed[k];
  const H = ({ n }: { n: number }) => <h2 className="mb-4 flex items-center gap-3 text-2xl font-bold sm:text-[1.75rem]"><span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-raised text-lg text-cyan">{n + 1}</span>{STEPS[n][1]}</h2>;
  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_200px] xl:gap-10">
      <article className="min-w-0">
        <Link to={`/learn/${m.id}`} className="mb-4 inline-flex items-center gap-2 text-muted hover:text-ink"><ArrowLeft size={16} />Module {m.n}: {m.title}</Link>
        <h1 className="text-3xl font-bold leading-tight sm:text-[2.7rem]">{l.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-muted"><span>Lesson {label}</span><span className="flex items-center gap-1.5"><Clock size={16} aria-hidden />{l.minutes} min</span><Tag tone={ORIGIN[l.origin][1]}>{ORIGIN[l.origin][0]}</Tag>{done && <Tag tone="good"><Check size={14} />Completed</Tag>}</div>
        <div className="mt-10 space-y-14">
          <section id="simple"><H n={0} /><Blocks blocks={l.simple} /></section>
          <section id="why"><H n={1} /><Blocks blocks={l.why} /></section>
          <section id="visual"><H n={2} /><Visual v={l.visual} /></section>
          <section id="example"><H n={3} /><Blocks blocks={l.example} /></section>
          <section id="try"><H n={4} /><p className="mb-4 max-w-read">{l.exercise.intro}</p><Sim id={l.exercise.sim} /></section>
          <section id="check"><H n={5} /><p className="mb-4 max-w-read">You can try each question as often as you like. Only your first answer counts towards your knowledge score.</p><div className="space-y-4">{l.check.map((q, j) => <QuestionCard key={q.id} q={q} n={`Question ${j + 1} of ${l.check.length}`} />)}</div></section>
          <section id="recap"><H n={6} /><ul className="space-y-3">{l.takeaways.map((t) => <li key={t} className="flex gap-3 text-lg text-ink"><Check size={21} className="mt-1 shrink-0 text-teal" aria-hidden />{t}</li>)}</ul>
            <h3 className="mb-2 mt-8 text-lg font-semibold">Sources for this lesson</h3><ul className="space-y-1.5">{l.refs.map((r) => <li key={r}><a className="link" href={refById[r].url} target="_blank" rel="noreferrer">{refById[r].title}</a> <span className="text-muted">{refById[r].org}, {refById[r].date}</span></li>)}</ul></section>
        </div>
        <div className="mt-12 rounded-2xl bg-surface p-5 sm:p-6">
          {!done && <p className="mb-3">{ready ? 'All questions attempted. Mark this lesson complete when you are ready.' : `Answer all ${l.check.length} questions to complete this lesson (${answered} done).`}</p>}
          <div className="flex flex-wrap gap-3">{prev && <Link className="btn btn-quiet" to={`/learn/${prev.key}`}><ArrowLeft size={16} />Previous</Link>}
            {done ? <Link className="btn btn-primary" to={next ? `/learn/${next.key}` : '/assessment'}>{next ? `Next: ${next.lesson.title}` : 'Go to the final assessment'}<ArrowRight size={16} /></Link>
              : <button className="btn btn-primary" disabled={!ready} onClick={() => { complete(k); nav(next ? `/learn/${next.key}` : '/assessment'); }}>Complete and continue<ArrowRight size={16} /></button>}
            {!done && next && <Link className="btn btn-quiet" to={`/learn/${next.key}`}>Skip for now</Link>}</div>
        </div>
      </article>
      <nav aria-label="In this lesson" className="hidden xl:block"><ol className="sticky top-10 space-y-0.5 border-l border-edge">{STEPS.map(([id, t]) => <li key={id}><button onClick={() => jump(id)} aria-current={at === id ? 'step' : undefined} className={cx('-ml-px w-full border-l-2 py-1.5 pl-4 text-left text-[15px]', at === id ? 'border-cyan font-semibold text-ink' : 'border-transparent text-muted hover:text-ink')}>{t}</button></li>)}</ol></nav>
    </div>
  );
}
