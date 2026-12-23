import { Fragment, useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { termById } from '../../content/glossary';
import { refById } from '../../content/references';

const RE = /(\*\*.+?\*\*|`[^`]+`|\[\[[^\]]+\]\]|\{\{[^}]+\}\})/g;

function TermPop({ id, text }: { id: string; text: string }) {
  const [open, setOpen] = useState(false);
  const tid = useId();
  const t = termById[id];
  if (!t) return <>{text}</>;
  return (
    <span className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <Link to={`/glossary?t=${id}`} aria-describedby={open ? tid : undefined} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        className="font-medium text-ink underline decoration-teal/70 decoration-dotted decoration-2 underline-offset-4 hover:text-teal">{text}</Link>
      {open && <span role="tooltip" id={tid} className="pointer-events-none absolute left-0 top-full z-30 mt-1.5 hidden w-72 rounded-xl border border-edge bg-raised p-3 text-sm font-normal leading-snug text-soft shadow-xl sm:block"><b className="text-ink">{t.term}.</b> {t.simple}</span>}
    </span>
  );
}
/** Renders the small inline markup described in content/types.ts. */
export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = text.split(RE).map((s, i) => {
    if (s.startsWith('**')) return <strong key={i} className="font-semibold text-ink">{s.slice(2, -2)}</strong>;
    if (s.startsWith('`')) return <code key={i} className="rounded-md bg-raised px-1.5 py-0.5 font-mono text-[0.86em] text-cyan">{s.slice(1, -1)}</code>;
    if (s.startsWith('[[')) { const [id, label] = s.slice(2, -2).split('|'); return <TermPop key={i} id={id} text={label ?? termById[id]?.term ?? id} />; }
    if (s.startsWith('{{')) {
      const r = refById[s.slice(2, -2)];
      return r ? <a key={i} href={r.url} target="_blank" rel="noreferrer" title={r.title} className="ml-0.5 whitespace-nowrap rounded-md bg-violet/15 px-1.5 py-0.5 text-[0.78em] font-semibold text-violet hover:bg-violet/25">{r.org}, {r.date.slice(-4)}</a> : null;
    }
    return <Fragment key={i}>{s}</Fragment>;
  });
  return <>{out}</>;
}
/** Plain text version, for labels and tests. */
export const plain = (t: string) => t.replace(/\*\*|`/g, '').replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (_, a, b) => b || a).replace(/\{\{[^}]+\}\}/g, '');
