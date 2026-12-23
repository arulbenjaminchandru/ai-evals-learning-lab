import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Clock } from 'lucide-react';
import { AlignmentHero } from '../components/viz/AlignmentHero';
import { cx, HEX, Meter, Stat } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
import { lessons, modules, totalMinutes } from '../content/modules';
import { useProgress } from '../state/progress';
import { courseStats, hours } from '../state/useStats';

function Ring({ v, n }: { v: number; n: number }) {
  return <span className="relative flex h-12 w-12 items-center justify-center"><svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden><circle cx="24" cy="24" r="21" fill="#0B1F3A" stroke="#28466F" strokeWidth="4" /><circle cx="24" cy="24" r="21" fill="none" stroke={HEX.teal} strokeWidth="4" strokeLinecap="round" pathLength={100} strokeDasharray={`${v * 100} 100`} opacity={v ? 1 : 0} /></svg><span className="num relative font-semibold text-ink">{v === 1 ? <Check size={18} className="text-teal" /> : n}</span></span>;
}
const MORE = [['/playground', 'Playground', 'Compare replies, tune a judge, spot hallucinations and defend against attacks.'], ['/metrics', 'Metrics lab', 'Change the numbers and watch precision, recall, kappa and latency respond.'], ['/pipeline', 'Eval pipeline', 'Follow eight test cases through all nine stages of a run.'], ['/cases', 'Case studies', 'Seven products, from a bank chatbot to a medical summariser.']];

export function Dashboard() {
  useTitle('Dashboard');
  const { data } = useProgress(), s = courseStats(data);
  const [sel, setSel] = useState(s.next?.module.id ?? modules[0].id), m = modules.find((x) => x.id === sel)!;
  const go = s.next ? `/learn/${s.next.key}` : s.passed ? '/certificate' : '/assessment';
  return (
    <div className="space-y-14">
      <section className="grid items-center gap-8 xl:grid-cols-[1fr_1.05fr]">
        <div>
          <h1 className="text-4xl font-bold leading-[1.08] sm:text-[3.4rem]">Learn to tell if an AI system really works</h1>
          <p className="mt-5 max-w-read text-lg">AI evals compare what a system <b className="text-cyan">actually does</b> with what you <b className="text-teal">expect it to do</b>. This course takes you from no experience to building, scoring and defending your own evaluations.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3"><Link to={go} className="btn btn-primary !px-6 !py-3 text-lg">{s.done === 0 ? 'Start learning' : s.next ? 'Continue learning' : s.passed ? 'View certificate' : 'Take the assessment'}<ArrowRight size={18} /></Link><Link to="/playground" className="btn btn-quiet !py-3">Try the playground</Link></div>
          {s.next && <p className="mt-4 text-muted">Next: <span className="text-ink">{s.next.label} {s.next.lesson.title}</span>, {s.next.lesson.minutes} min</p>}
        </div>
        <AlignmentHero />
      </section>

      <section aria-label="Your progress" className="panel grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-night/60 px-4 py-3"><div className="text-sm text-muted">Lessons completed</div><div className="num text-2xl font-semibold text-ink">{s.done} / {s.total}</div><div className="mt-2"><Meter value={s.share} tone="teal" label="Lessons completed" /></div></div>
        <Stat label="Estimated time left" value={hours(s.minutesLeft)} note={`${hours(totalMinutes)} in total, by our estimate`} />
        <Stat label="Knowledge score" value={s.knowledge === null ? 'Not yet' : `${Math.round(s.knowledge * 100)}%`} note={s.answered ? `${s.right} of ${s.answered} right first time` : 'Answer a question to begin'} />
        <Stat label="Best assessment" value={data.attempts.length ? `${s.best}%` : 'Not taken'} note={`Pass mark set to ${data.threshold}%`} />
      </section>

      <section>
        <h2 className="text-2xl font-bold sm:text-3xl">Your route through the course</h2>
        <p className="mb-6 mt-1 max-w-read">Twelve modules in order. Select one to see what is inside.</p>
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <ol className="grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-4">
            {modules.map((x) => <li key={x.id}><button onClick={() => setSel(x.id)} aria-pressed={sel === x.id} className={cx('flex h-full w-full flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition-colors', sel === x.id ? 'border-cyan bg-cyan/10' : 'border-transparent hover:bg-surface')}><Ring v={s.moduleDone(x.id)} n={x.n} /><span className="text-[14.5px] font-semibold leading-tight text-ink">{x.title}</span></button></li>)}
          </ol>
          <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="panel self-start p-5 sm:p-6">
            <p className="text-sm text-muted">Module {m.n}</p><h3 className="text-2xl font-semibold">{m.title}</h3><p className="mt-1">{m.tagline}</p>
            <ul className="my-4 divide-y divide-edge/60">{lessons.filter((l) => l.module.id === sel).map((l) => <li key={l.key}><Link to={`/learn/${l.key}`} className="flex items-center gap-3 py-3 text-ink hover:text-accent"><span className={cx('flex h-6 w-6 shrink-0 items-center justify-center rounded-full', data.completed[l.key] ? 'bg-teal text-night' : 'border-2 border-edge')}>{data.completed[l.key] && <Check size={14} aria-label="Completed" />}</span><span className="flex-1">{l.lesson.title}</span><span className="flex items-center gap-1 text-sm text-muted"><Clock size={14} aria-hidden />{l.lesson.minutes} min</span></Link></li>)}</ul>
            <Link to={`/learn/${m.id}`} className="btn btn-quiet">Open module</Link>
          </motion.div>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div><h2 className="mb-4 text-2xl font-bold">Milestones</h2><ol className="space-y-2">{s.milestones.map((x) => <li key={x.t} className={cx('flex items-center gap-4 rounded-xl px-4 py-3', x.ok ? 'bg-teal/10' : 'bg-surface')}><span className={cx('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', x.ok ? 'bg-teal text-night' : 'border-2 border-edge')}>{x.ok && <Check size={17} />}</span><span><b className="text-ink">{x.t}</b><span className="block text-[15px]">{x.d}</span></span><span className="sr-only">{x.ok ? 'Reached' : 'Not reached yet'}</span></li>)}</ol></div>
        <div><h2 className="mb-4 text-2xl font-bold">Learn by doing</h2><ul className="space-y-2">{MORE.map(([to, t, d]) => <li key={to}><Link to={to} className="group flex items-center justify-between gap-4 rounded-xl bg-surface px-4 py-3.5 hover:bg-raised"><span><b className="text-ink">{t}</b><span className="block text-[15px]">{d}</span></span><ArrowRight size={18} className="shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" /></Link></li>)}</ul></div>
      </section>
    </div>
  );
}
