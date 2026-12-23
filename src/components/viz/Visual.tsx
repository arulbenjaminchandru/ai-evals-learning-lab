import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import type { Visual as V, VisualNode } from '../../content/types';
import { cx, HEX, Tag } from '../ui/kit';

/** Walks through the steps automatically until the learner picks one, or if motion is reduced, not at all. */
function useWalk(n: number, ms = 2600) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.4 });
  const still = useReducedMotion();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(!still);
  useEffect(() => {
    if (!playing || !seen) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(t);
  }, [playing, seen, n, ms]);
  return { ref, i, playing, pick: (x: number) => { setPlaying(false); setI(x); }, toggle: () => setPlaying((p) => !p) };
}
function PlayButton({ playing, toggle }: { playing: boolean; toggle: () => void }) {
  return <button type="button" onClick={toggle} className="btn btn-quiet !min-h-[36px] !px-3 text-sm">{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'Pause' : 'Play'}</button>;
}
function Detail({ node, children }: { node: VisualNode; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-[96px] flex-wrap items-start justify-between gap-3 rounded-xl bg-night/60 p-4">
      <motion.div key={node.label} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="min-w-0 flex-1 basis-60">
        <div className="mb-0.5 flex flex-wrap items-center gap-2"><b className="font-display text-lg text-ink">{node.label}</b>{node.tag && <Tag tone={node.tone}>{node.tag}</Tag>}</div>
        <p>{node.detail}</p>
      </motion.div>{children}
    </div>
  );
}

function Flow({ nodes }: { nodes: VisualNode[] }) {
  const w = useWalk(nodes.length);
  return (
    <div ref={w.ref} className="space-y-4">
      <ol className="flex flex-col md:flex-row md:items-stretch">
        {nodes.map((n, i) => {
          const c = HEX[n.tone ?? 'blue'], on = i === w.i;
          return (
            <li key={i} className="flex min-w-0 flex-1 flex-col items-stretch md:flex-row md:items-center">
              {i > 0 && (
                <span aria-hidden className="relative mx-auto h-4 w-0.5 shrink-0 bg-edge md:mx-0 md:h-0.5 md:w-4 lg:w-6">
                  {i === w.i && w.playing && <motion.span key={w.i} className="absolute -left-[3px] -top-[3px] h-2 w-2 rounded-full bg-white" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 0.7 }} />}
                </span>
              )}
              <button type="button" aria-pressed={on} onClick={() => w.pick(i)} className="min-h-[56px] w-full min-w-0 flex-1 rounded-xl border-2 px-2 py-3 text-center text-[15px] font-semibold leading-tight text-ink transition-colors md:h-full"
                style={{ borderColor: on ? c : `${c}40`, background: on ? `${c}26` : `${c}0d` }}>{n.label}</button>
            </li>
          );
        })}
      </ol>
      <Detail node={nodes[w.i]}><PlayButton playing={w.playing} toggle={w.toggle} /></Detail>
    </div>
  );
}

function Loop({ nodes, centre }: { nodes: VisualNode[]; centre: string }) {
  const w = useWalk(nodes.length);
  const n = nodes.length, R = 118, cx0 = 200, cy0 = 160;
  const at = (i: number) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return [cx0 + R * 1.18 * Math.cos(a), cy0 + R * Math.sin(a)]; };
  const [px, py] = at(w.i);
  return (
    <div ref={w.ref} className="grid items-center gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="relative mx-auto aspect-[400/320] w-full max-w-[460px]">
        <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full" aria-hidden>
          <ellipse cx={cx0} cy={cy0} rx={R * 1.18} ry={R} fill="none" stroke="#28466F" strokeWidth="2" />
          <motion.circle r="26" fill="none" stroke={HEX[nodes[w.i].tone ?? 'blue']} strokeWidth="2" initial={false} animate={{ cx: px, cy: py }} transition={{ type: 'spring', stiffness: 70, damping: 16 }} opacity=".5" />
        </svg>
        <div className="absolute left-1/2 top-1/2 w-28 -translate-x-1/2 -translate-y-1/2 text-center font-display text-lg font-semibold leading-tight text-ink">{centre}</div>
        {nodes.map((nd, i) => {
          const [x, y] = at(i), c = HEX[nd.tone ?? 'blue'], on = i === w.i;
          return <button key={i} type="button" aria-pressed={on} onClick={() => w.pick(i)} className="absolute w-[27%] -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 px-1.5 py-2 text-center text-[13px] font-semibold leading-tight text-ink sm:text-[14.5px]"
            style={{ left: `${x / 4}%`, top: `${y / 3.2}%`, borderColor: on ? c : `${c}55`, background: on ? `color-mix(in srgb, ${c} 32%, #0B1F3A)` : '#0F2748' }}><span className="num mr-1 opacity-70">{i + 1}</span>{nd.label}</button>;
        })}
      </div>
      <Detail node={nodes[w.i]}><PlayButton playing={w.playing} toggle={w.toggle} /></Detail>
    </div>
  );
}

function Split({ left, right }: Extract<V, { kind: 'split' }>) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[left, right].map((s, k) => (
        <div key={k} className="rounded-xl p-5" style={{ background: `${HEX[s.tone]}12` }}>
          <h4 className="mb-3 text-lg font-semibold" style={{ color: HEX[s.tone] }}>{s.title}</h4>
          <ul className="space-y-2.5">
            {s.items.map((t, i) => (
              <motion.li key={i} className="flex gap-3 text-ink" initial={{ opacity: 0, x: k ? 12 : -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.12 * i }}>
                <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: HEX[s.tone] }} />{t}
              </motion.li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
function Stack({ levels }: { levels: VisualNode[] }) {
  const [on, setOn] = useState(levels.length - 1);
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {levels.map((l, i) => {
          const c = HEX[l.tone ?? 'blue'];
          return (
            <motion.button key={i} type="button" aria-pressed={on === i} onClick={() => setOn(i)} initial={{ opacity: 0, scaleX: 0.7 }} whileInView={{ opacity: 1, scaleX: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={cx('mx-auto flex min-h-[52px] flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border-2 px-4 py-2 text-left')}
              style={{ width: `min(100%, max(180px, ${55 + (45 * i) / (levels.length - 1)}%))`, borderColor: on === i ? c : `${c}40`, background: `${c}${on === i ? '26' : '10'}` }}>
              <span className="font-semibold text-ink">{l.label}</span>{l.tag && <Tag tone={l.tone}>{l.tag}</Tag>}
            </motion.button>
          );
        })}
      </div>
      <Detail node={levels[on]} />
    </div>
  );
}
function Bars({ dims, series }: Extract<V, { kind: 'bars' }>) {
  const max = Math.max(...series.flatMap((s) => s.values));
  return (
    <div className="space-y-4">
      {series.length > 1 && <div className="flex flex-wrap gap-4">{series.map((s) => <span key={s.name} className="flex items-center gap-2 text-ink"><i className="h-3 w-3 rounded-sm" style={{ background: HEX[s.tone] }} />{s.name}</span>)}</div>}
      <div className={cx('grid gap-x-8 gap-y-5', series.length > 1 && 'sm:grid-cols-2')}>
        {dims.map((d, j) => (
          <div key={d}>
            <div className="mb-1.5 font-medium text-ink">{d}</div>
            <div className="space-y-1.5">
              {series.map((s) => (
                <div key={s.name} className="flex items-center gap-2" title={`${s.name}: ${s.values[j]}`}>
                  <div className="h-3 flex-1"><motion.div className="h-full rounded-r" style={{ background: HEX[s.tone] }} initial={{ width: 0 }} whileInView={{ width: `${(s.values[j] / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.6 }} /></div>
                  <span className="num w-10 text-right text-sm text-ink"><span className="sr-only">{s.name} </span>{s.values[j]}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Visual({ v }: { v: V }) {
  return (
    <figure className="panel p-4 sm:p-6">
      {v.kind === 'flow' ? <Flow nodes={v.nodes} /> : v.kind === 'loop' ? <Loop nodes={v.nodes} centre={v.centre} /> : v.kind === 'split' ? <Split {...v} /> : v.kind === 'stack' ? <Stack levels={v.levels} /> : <Bars {...v} />}
      <figcaption className="mt-4 text-[15px] text-muted">{v.caption}</figcaption>
    </figure>
  );
}
