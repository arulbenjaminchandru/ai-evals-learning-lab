import { Link } from 'react-router-dom';
import { Meter, PageHead } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
import { modules } from '../content/modules';
import { useProgress } from '../state/progress';
import { courseStats, hours } from '../state/useStats';
export default function Learn() {
  useTitle('Modules'); const { data } = useProgress(), s = courseStats(data);
  return (<><PageHead title="Modules" lead="Work through these in order if you are new. If you already build AI products, start with whichever module matches your current problem." />
    <ol className="grid gap-4 md:grid-cols-2">{modules.map((m) => <li key={m.id}><Link to={`/learn/${m.id}`} className="panel flex h-full gap-4 p-5 transition-colors hover:border-accent/60"><span className="num text-3xl font-semibold text-accent">{m.n}</span><span className="flex-1"><b className="block font-display text-xl text-ink">{m.title}</b><span className="block">{m.tagline}</span><span className="my-3 block text-sm text-muted">{m.lessons.length} lesson{m.lessons.length > 1 ? 's' : ''}, {hours(m.lessons.reduce((a, l) => a + l.minutes, 0))}. Source: {m.source}</span><Meter value={s.moduleDone(m.id)} tone="teal" label={`${m.title} progress`} /></span></Link></li>)}</ol></>);
}
