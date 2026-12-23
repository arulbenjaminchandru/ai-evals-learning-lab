import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { cx } from './kit';
/** Link-based tabs, so each tool has its own address. */
export function Tabs({ base, items, current, label }: { base: string; items: [string, string][]; current: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => { const a = ref.current, p = a?.parentElement; if (a && p) p.scrollLeft = a.offsetLeft - 40; }, [current]);
  return <nav aria-label={label} className="scroll-x relative -mx-4 mb-6 flex gap-2 px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">{items.map(([id, t]) => <Link key={id} ref={current === id ? ref : undefined} to={`${base}/${id}`} replace aria-current={current === id ? 'page' : undefined} className={cx('btn shrink-0', current === id ? 'btn-primary' : 'btn-quiet')}>{t}</Link>)}</nav>;
}
