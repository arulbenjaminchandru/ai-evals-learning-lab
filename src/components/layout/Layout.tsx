import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, BookOpen, Briefcase, ClipboardCheck, FlaskConical, Gauge, Home, Info, Library, Menu, MessageCircleQuestion, Workflow, X, BookMarked } from 'lucide-react';
import { useProgress } from '../../state/progress';
import { courseStats } from '../../state/useStats';
import { cx, Meter } from '../ui/kit';
import logo from '../../assets/brand/tiben-logo-white-text.png';
import { BRAND } from '../../brand';

const NAV = [
  { g: 'Learn', items: [['/', 'Dashboard', Home], ['/learn', 'Modules', BookOpen], ['/pipeline', 'Eval pipeline', Workflow]] },
  { g: 'Practise', items: [['/playground', 'Playground', FlaskConical], ['/metrics', 'Metrics lab', Gauge], ['/cases', 'Case studies', Briefcase], ['/quizzes', 'Quizzes', MessageCircleQuestion]] },
  { g: 'Finish', items: [['/assessment', 'Final assessment', ClipboardCheck], ['/certificate', 'Certificate', Award]] },
  { g: 'Look up', items: [['/glossary', 'Glossary', Library], ['/references', 'References', BookMarked], ['/about', 'About this course', Info]] },
] as const;

function Nav({ close }: { close?: () => void }) {
  const { data } = useProgress(), s = courseStats(data);
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      <NavLink to="/" onClick={close} className="block px-2 pt-1"><img src={logo} alt={BRAND.name} width={150} height={50} /><span className="mt-3 block font-display text-[17px] font-semibold leading-tight text-ink">{BRAND.course}</span></NavLink>
      <nav aria-label="Main" className="flex-1 space-y-4">
        {NAV.map((n) => <div key={n.g}><div className="px-3 pb-1 text-sm font-medium text-muted">{n.g}</div>{n.items.map(([to, l, I]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={close} className={({ isActive }) => cx('flex min-h-[40px] items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors', isActive ? 'bg-accent/15 text-ink' : 'text-soft hover:bg-raised hover:text-ink')}>{({ isActive }) => <><I size={18} className={isActive ? 'text-accent' : 'text-muted'} aria-hidden />{l}</>}</NavLink>))}</div>)}
      </nav>
      <div className="rounded-xl bg-night/60 p-3"><div className="mb-1.5 flex justify-between text-sm"><span>Lessons</span><span className="num text-ink">{s.done}/{s.total}</span></div><Meter value={s.share} tone="teal" label="Course progress" /></div>
    </div>
  );
}
export function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false), { pathname } = useLocation(), main = useRef<HTMLElement>(null), first = useRef(true), menu = useRef<HTMLButtonElement>(null);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); if (first.current) first.current = false; else main.current?.focus({ preventScroll: true }); }, [pathname]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); menu.current?.focus(); } }; document.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; }; }, [open]);
  return (
    <div className="min-h-screen lg:pl-64 print:min-h-0 print:pl-0">
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="no-print sr-only z-50 rounded-lg bg-accent px-4 py-2 font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <aside className="no-print fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-edge/60 bg-deep lg:block"><Nav /></aside>
      <header className="no-print glass sticky top-0 z-30 flex items-center justify-between border-b border-edge/60 px-4 py-2.5 lg:hidden"><NavLink to="/" className="flex min-w-0 items-center gap-3"><img src={logo} alt={BRAND.name} width={102} height={34} /><span className="border-l border-edge pl-3 font-display text-sm font-semibold leading-tight text-ink">{BRAND.course}</span></NavLink><button ref={menu} className="btn btn-quiet !px-3" aria-expanded={open} aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button></header>
      {open && <div className="no-print fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu"><button className="absolute inset-0 bg-black/60" aria-label="Close menu" tabIndex={-1} onClick={() => setOpen(false)} /><motion.div initial={{ x: -280 }} animate={{ x: 0 }} transition={{ type: 'tween', duration: 0.2 }} className="absolute inset-y-0 left-0 w-[280px] bg-deep"><button autoFocus className="absolute right-3 top-4 z-10 rounded-lg p-2 text-ink" aria-label="Close menu" onClick={() => setOpen(false)}><X size={20} /></button><Nav close={() => setOpen(false)} /></motion.div></div>}
      <main ref={main} id="main" tabIndex={-1} className="mx-auto max-w-[1180px] px-4 py-8 !outline-none sm:px-8 sm:py-10 print:max-w-none print:!p-0">{children}</main>
      <footer className="no-print mx-auto max-w-[1180px] px-4 pb-10 text-sm text-muted sm:px-8">
        <div className="flex flex-col gap-5 border-t border-edge/60 pt-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-read space-y-2">
            <p>Adapted from <a className="link" href={BRAND.source.url} target="_blank" rel="noreferrer">{BRAND.source.title}</a> by {BRAND.source.authors} (MIT licence), with added research. They have not endorsed this version.</p>
            <p>Simulations use sample data. Your progress stays in this browser.</p>
          </div>
          <p className="shrink-0 md:text-right">© 2026 {BRAND.name}<br /><a className="link" href={BRAND.site} target="_blank" rel="noreferrer">tibenai.in</a></p>
        </div>
      </footer>
    </div>
  );
}
