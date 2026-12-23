import { Link } from 'react-router-dom';
import { Check, Printer } from 'lucide-react';
import { cx, PageHead } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
import { lessons, modules } from '../content/modules';
import logo from '../assets/brand/tiben-logo-dark-text.png';
import { BRAND } from '../brand';
import { useProgress } from '../state/progress';
import { courseStats } from '../state/useStats';
export default function Certificate() {
  useTitle('Certificate'); const { data, set } = useProgress(), s = courseStats(data), all = s.done === s.total, ok = all && !!s.passed;
  if (!ok) return (
    <div className="max-w-3xl"><PageHead title="Certificate" lead="You earn this by finishing the course and passing the assessment. It cannot be opened early." /><ul className="space-y-3">{([[all, `Complete all ${s.total} lessons`, `${s.done} done`, s.next ? `/learn/${s.next.key}` : '/learn', 'Continue lessons'], [!!s.passed, `Score ${data.threshold}% or more in the final assessment`, data.attempts.length ? `Best so far: ${s.best}%` : 'Not taken yet', '/assessment', 'Go to assessment']] as const).map(([done, t, n, to, b]) => <li key={t} className="panel flex flex-wrap items-center gap-4 p-5"><span className={cx('flex h-9 w-9 items-center justify-center rounded-full', done ? 'bg-teal text-night' : 'border-2 border-edge')}>{done && <Check size={18} />}</span><span className="min-w-0 flex-1 basis-52"><b className="text-ink">{t}</b><span className="block">{n}</span></span>{!done && <Link className="btn btn-primary" to={to}>{b}</Link>}</li>)}</ul></div>
  );
  const a = s.passed!, date = new Date(Math.max(a.at, ...Object.values(data.completed))).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <><div className="no-print"><PageHead title="Your certificate" lead="Add your name, then print it or choose “Save as PDF” in the print window." /><div className="mb-8 flex flex-wrap items-end gap-3"><label className="min-w-[240px] flex-1 sm:max-w-sm"><span className="mb-1 block font-medium text-ink">Name on certificate</span><input className="field" value={data.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} placeholder="Your full name" autoComplete="name" /></label><button className="btn btn-primary" disabled={!data.name.trim()} onClick={() => window.print()}><Printer size={17} />Print or save as PDF</button></div></div>
      <div className="print-sheet mx-auto flex aspect-auto max-w-[1000px] flex-col overflow-hidden rounded-3xl border-t-[14px] border-[#0B1F3A] bg-white text-[#475569] sm:aspect-[1.414]">
        <div className="h-1.5 shrink-0 bg-[#F5A623]" />
        <div className="flex flex-1 flex-col items-center justify-between gap-6 px-6 py-8 text-center sm:px-14">
          <img src={logo} alt={BRAND.name} width={210} height={70} />
          <div><p className="font-display text-4xl font-bold leading-tight text-[#0B1F3A] sm:text-5xl">Certificate</p><p className="font-display text-xl font-semibold text-[#0B7F75]">of course completion</p></div>
          <div className="w-full"><p>This records that</p><p className="mx-auto my-2 max-w-[760px] break-words border-b border-[#CBD5E1] pb-2 font-display text-3xl font-bold leading-tight text-[#0B1F3A] sm:text-5xl">{data.name.trim() || 'Your name'}</p><p>completed the self-paced course</p><p className="mt-1 font-display text-2xl font-bold text-[#0B7F75]">{BRAND.course}</p><p>{lessons.length} lessons, {modules.length} modules and a final assessment</p></div>
          <dl className="flex w-full max-w-[760px] flex-wrap justify-around gap-x-8 gap-y-3 rounded-xl bg-[#F1F6FB] px-6 py-4">{([['Score', `${a.score}%`], ['Pass mark', `${data.threshold}%`], ['Date completed', date]] as const).map(([k, v]) => <div key={k}><dt className="text-sm">{k}</dt><dd className="font-display text-lg font-semibold text-[#0B1F3A]">{v}</dd></div>)}</dl>
          <p className="text-sm">Self-paced record. The name is entered by the learner and is not verified by {BRAND.name}. Not an accredited qualification.</p></div>
      </div></>
  );
}
