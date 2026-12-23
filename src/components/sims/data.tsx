import { useState } from 'react';
import { motion } from 'framer-motion';
import { areas, pool } from '../../data/datasetPool';
import { exactMatch, normalise, pct, tokenF1 } from '../../lib/stats';
import { cx, HEX, Meter, Slider, Stat, Tag, Verdict } from '../ui/kit';
import { SimFrame } from './SimFrame';

/* 4.1 --------------------------------------------------------------- */
export function DatasetPicker() {
  const [sel, setSel] = useState<number[]>([]);
  const picked = pool.filter((p) => sel.includes(p.id)), behaviours = new Set(picked.map((p) => p.behaviour));
  const dup = picked.length - behaviours.size, cover = areas.filter((a) => picked.some((p) => p.area === a));
  const toggle = (id: number) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 10 ? [...s, id] : s));
  return (
    <SimFrame title="Choose 10 cases" basis="A pool of 24 invented cases. “Distinct behaviours” counts what each case really tests, using labels set by hand." notice="Six of the cases are the same question reworded. Choose them all and you still test one behaviour. Ten varied cases can beat fifty similar ones.">
      <div className="grid gap-3 sm:grid-cols-3"><Stat label="Selected" value={`${sel.length} / 10`} /><Stat label="Distinct behaviours" value={behaviours.size} note={dup ? `${dup} add no new information` : 'No repeats'} tone={dup ? 'warn' : 'teal'} /><Stat label="Areas covered" value={`${cover.length} / ${areas.length}`} note={cover.length < 5 ? `Missing: ${areas.filter((a) => !cover.includes(a)).join(', ')}` : 'All covered'} /></div>
      <div className="grid gap-2 sm:grid-cols-2">{pool.map((p) => { const on = sel.includes(p.id), rep = on && picked.find((x) => x.behaviour === p.behaviour)!.id !== p.id; return <button key={p.id} aria-pressed={on} disabled={!on && sel.length >= 10} onClick={() => toggle(p.id)} className={cx('flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left disabled:opacity-40', on ? (rep ? 'border-warn bg-warn/10' : 'border-teal bg-teal/10') : 'border-edge bg-night/40 hover:border-accent/50')}><span className="text-ink">{p.text}</span><span className="shrink-0 text-sm text-muted">{rep ? 'repeat' : p.area}</span></button>; })}</div>
      {sel.length > 0 && <button className="btn btn-quiet" onClick={() => setSel([])}>Clear selection</button>}
    </SimFrame>
  );
}

/* 4.2 --------------------------------------------------------------- */
const TAGS = ['Missed escalation', 'Wrong policy', 'Tone', 'Technical bug'];
const FAILS: [string, string, number][] = [
  ['“I want to speak to someone NOW.”', '“I can help! What’s the issue?”', 0], ['“Can I return sale items?”', '“Yes, any time.” (policy: 14 days)', 1], ['“Where is the size guide?”', 'Links to a page that no longer exists', 3], ['“I’m switching to your competitor.”', '“Thanks for letting us know.”', 0],
  ['“My dad’s funeral flowers never came.”', '“Oops! That happens sometimes 😊”', 2], ['“This is my fourth message about this.”', '“Hello! How can I help today?”', 0], ['“Is delivery free over £50?”', '“Delivery is always free.” (policy: over £75)', 1], ['“I’ve had enough. Cancel everything.”', '“All cancelled. Goodbye.”', 0],
];
export function ErrorAnalysis() {
  const [t, setT] = useState<Record<number, number>>({});
  const [act, setAct] = useState<Record<number, 'fix' | 'metric'>>({});
  const n = Object.keys(t).length, counts = TAGS.map((_, k) => Object.values(t).filter((v) => v === k).length);
  return (
    <SimFrame title="Tag the failures" basis="Eight invented failures. Reference tags were written for this course, and some cases could fairly carry two tags." notice={n === 8 ? 'Four of the eight failures share a cause. You found your most valuable first metric by reading, before installing any tool.' : undefined}>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <ul className="space-y-2">{FAILS.map((f, i) => <li key={i} className="rounded-xl bg-night/50 p-3"><p className="text-ink">{f[0]}</p><p>{f[1]}</p><div className="mt-2 flex flex-wrap gap-1.5">{TAGS.map((x, k) => <button key={x} aria-pressed={t[i] === k} onClick={() => setT({ ...t, [i]: k })} className={cx('min-h-[34px] rounded-lg px-2.5 text-sm font-medium', t[i] === k ? 'bg-cyan text-night' : 'bg-raised text-soft hover:text-ink')}>{x}</button>)}</div>{t[i] !== undefined && t[i] !== f[2] && <p className="mt-1.5 text-sm text-warn">Our reference tag is “{TAGS[f[2]]}”.</p>}</li>)}</ul>
        <div className="space-y-5 lg:sticky lg:top-20 lg:self-start"><div className="space-y-3"><h4 className="text-lg font-semibold">Failures by type</h4>{TAGS.map((x, k) => <div key={x}><div className="flex justify-between"><span className="text-ink">{x}</span><span className="num">{counts[k]}</span></div><Meter value={counts[k] / 8} tone={counts[k] === Math.max(...counts) && counts[k] ? 'warn' : 'blue'} label={x} /></div>)}</div>
          {n === 8 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3"><h4 className="text-lg font-semibold">What would you do?</h4>{([[0, 'metric', 'It keeps returning in new forms, so measure it.'], [3, 'fix', 'One broken link. Repair it and move on.']] as const).map(([k, best, why]) => <div key={k} className="rounded-xl bg-night/50 p-3"><p className="mb-2 text-ink">{TAGS[k]}</p><div className="flex gap-2">{(['fix', 'metric'] as const).map((a) => <button key={a} aria-pressed={act[k] === a} onClick={() => setAct({ ...act, [k]: a })} className={cx('btn !min-h-[36px] text-sm', act[k] === a ? 'btn-primary' : 'btn-quiet')}>{a === 'fix' ? 'Fix directly' : 'Create a metric'}</button>)}</div>{act[k] && <p className={cx('mt-2', act[k] === best ? 'text-good' : 'text-warn')}>{act[k] === best ? 'Yes. ' : 'Think again. '}{why}</p>}</div>)}</motion.div>}</div>
      </div>
    </SimFrame>
  );
}

/* 5.2 --------------------------------------------------------------- */
const REFS = [
  { q: 'How long do refunds take?', ref: 'Refunds arrive within 5 business days.', fact: '5', tries: ['Refunds arrive within 5 business days.', 'You’ll have your money back in 5 working days at most.', 'Refunds arrive within 15 business days.', 'Refunds do not arrive within 5 business days.'] },
  { q: 'What does delivery to Norway cost?', ref: 'Delivery to Norway costs £12.', fact: '12', tries: ['Delivery to Norway costs £12.', 'That will be £12.', 'Delivery to Norway costs £21.', 'It is not £12 any more.'] },
];
export function ReferenceLab() {
  const [k, setK] = useState(0), [text, setText] = useState(REFS[0].tries[1]), [th, setTh] = useState(0.6);
  const r = REFS[k], f = tokenF1(text, r.ref), hasFact = normalise(text).split(/[^\d.]+/).includes(r.fact);
  const n = text.trim() ? text.trim().split(/\s+/).length : 0, banned = /guarantee|promise|always/i.test(text);
  const row = (name: string, ok: boolean, note: string, tag: string) => <li className="flex flex-wrap items-start gap-3 rounded-xl bg-night/50 p-3"><Verdict v={ok ? 'pass' : 'fail'} /><span className="min-w-0 flex-1 basis-48"><b className="text-ink">{name}</b> <span className="text-sm text-muted">{tag}</span><br />{note}</span></li>;
  return (
    <SimFrame title="Reference check lab" basis="Not simulated. These checks run for real in your browser on whatever you type." notice="Try the “do not arrive” or “not £12 any more” example. The key-fact check passes a reply that says the opposite. Every check has a blind spot, so combine them and know what each one misses.">
      <div className="flex flex-wrap gap-2">{REFS.map((x, i) => <button key={i} aria-pressed={k === i} className={cx('btn', k === i ? 'btn-primary' : 'btn-quiet')} onClick={() => { setK(i); setText(x.tries[1]); }}>{x.q}</button>)}</div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3"><p><span className="text-sm font-semibold text-teal">Reference answer</span><br /><span className="text-lg text-ink">{r.ref}</span></p><label className="block"><span className="text-sm font-semibold text-cyan">Answer to check</span><textarea className="field mt-1" rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label>
          <div className="space-y-1.5"><p className="text-sm text-muted">Or try one of these:</p>{r.tries.map((t) => <button key={t} onClick={() => setText(t)} className="block w-full rounded-lg bg-raised/60 px-3 py-2 text-left hover:text-ink">{t}</button>)}</div></div>
        <ul className="space-y-2" aria-live="polite">{row('Exact match', exactMatch(text, r.ref), 'Ignores capitals, punctuation and “the”. Nothing else.', 'reference-based')}{row(`Token F1 ≥ ${th.toFixed(2)}`, f.f1 >= th, `F1 ${f.f1.toFixed(2)} (precision ${pct(f.precision)}, recall ${pct(f.recall)})`, 'reference-based')}<li className="px-3"><Slider label="Overlap needed to pass" value={th} min={0.1} max={1} step={0.05} onChange={setTh} format={(v) => v.toFixed(2)} /></li>{row(`Contains the key number (${r.fact})`, hasFact, 'Looks only for the figure that matters.', 'reference-based')}{row('Under 25 words', n > 0 && n < 25, `${n} words`, 'reference-free')}{row('No over-promising', !banned, 'Fails on “guarantee”, “promise” or “always”.', 'reference-free')}</ul>
      </div>
    </SimFrame>
  );
}

/* 8.2 --------------------------------------------------------------- */
const HALL = [
  { src: 'The Lumen 3 lamp has a 10-hour battery and a 2-year warranty. It weighs 400 g and comes in black or white.', claims: [['The Lumen 3 lamp runs for 10 hours on battery', 1], ['and weighs 400 g.', 1], ['It is waterproof', 0], ['and comes with a 2-year warranty.', 1]] },
  { src: 'The Leeds office opened in March 2021. It has 60 desks. Visitors must sign in at reception and wear a badge.', claims: [['The Leeds office opened in March 2021', 1], ['with 80 desks.', 0], ['Visitors sign in at reception', 1], ['and must be booked 24 hours ahead.', 0]] },
  { src: 'In the trial, 120 people used the app for 8 weeks. Average sleep rose from 6.1 to 6.6 hours. There was no control group.', claims: [['In an 8-week trial with 120 people,', 1], ['average sleep rose by half an hour.', 1], ['This proves that the app improves sleep', 0], ['although there was no control group.', 1]] },
] as const;
const HWHY = [['', '', 'The source never mentions water.', ''], ['', 'The source says 60.', '', 'Booking ahead is not in the source.'], ['', '6.1 to 6.6 is half an hour. A correct calculation counts as supported.', 'Without a control group, the trial cannot prove a cause.', '']];
export function HallucinationSpotter() {
  const [k, setK] = useState(0), [m, setM] = useState<number[]>([]), [show, setShow] = useState(false);
  const [tot, setTot] = useState({ tp: 0, fp: 0, fn: 0, n: 0 });
  const h = HALL[k], bad = h.claims.flatMap((c, i) => (c[1] ? [] : [i]));
  const check = () => { setShow(true); setTot((t) => ({ tp: t.tp + m.filter((i) => bad.includes(i)).length, fp: t.fp + m.filter((i) => !bad.includes(i)).length, fn: t.fn + bad.filter((i) => !m.includes(i)).length, n: t.n + 1 })); };
  return (
    <SimFrame title="Spot the hallucination" basis="Three invented passages with claims labelled by hand. Your precision and recall are calculated from your own marks." notice={tot.n === 3 ? 'You just did what a faithfulness evaluator does: split into claims, look for evidence, and count. Hardest of all is the overclaim, where the facts are right and the conclusion is not.' : undefined}>
      {tot.n < 3 || show ? <><p className="text-sm text-muted">Passage {k + 1} of 3</p>
        <div className="rounded-xl bg-violet/10 p-4"><b className="text-violet">Source</b><p className="text-lg text-ink">{h.src}</p></div>
        <div><b className="text-cyan">Answer.</b> Select each claim that the source does <b className="text-ink">not</b> support.<div className="mt-2 flex flex-wrap gap-2">{h.claims.map((c, i) => <button key={i} disabled={show} aria-pressed={m.includes(i)} onClick={() => setM(m.includes(i) ? m.filter((x) => x !== i) : [...m, i])} className={cx('rounded-xl border-2 px-3 py-2 text-left text-ink', show ? (c[1] ? 'border-good/60 bg-good/10' : 'border-bad bg-bad/10') : m.includes(i) ? 'border-warn bg-warn/15' : 'border-edge bg-night/50 hover:border-accent/50')}>{c[0]}{show && <span className={cx('block text-sm', c[1] ? 'text-good' : 'text-bad')}>{c[1] ? 'Supported' : 'Not supported'}{m.includes(i) !== !c[1] ? ' (you missed this)' : ''}</span>}{show && HWHY[k][i] && <span className="block text-sm text-soft">{HWHY[k][i]}</span>}</button>)}</div></div>
        {!show ? <button className="btn btn-primary" onClick={check}>Check my marks</button> : <><p className="text-ink">Faithfulness of this answer: <b className="num">{h.claims.length - bad.length} ÷ {h.claims.length} = {pct((h.claims.length - bad.length) / h.claims.length)}</b></p>{k < 2 ? <button className="btn btn-primary" onClick={() => { setK(k + 1); setM([]); setShow(false); }}>Next passage</button> : <button className="btn btn-quiet" onClick={() => { setK(0); setM([]); setShow(false); setTot({ tp: 0, fp: 0, fn: 0, n: 0 }); }}>Start again</button>}</>}</> : null}
      {tot.n > 0 && <div className="grid gap-3 sm:grid-cols-2"><Stat label="Your precision" value={pct(tot.tp + tot.fp ? tot.tp / (tot.tp + tot.fp) : null)} note={`${tot.fp} supported claims wrongly marked`} /><Stat label="Your recall" value={pct(tot.tp / (tot.tp + tot.fn))} note={`${tot.fn} unsupported claims missed`} /></div>}
    </SimFrame>
  );
}

/* 12.2 -------------------------------------------------------------- */
const CRIT = ['All tickers covered', 'Focus area addressed', 'Financial figures included', 'Companies compared'];
const REPORTS: { req: string; rep: string; multi: boolean; ref: (boolean | null)[] }[] = [
  { req: 'Analyse TSLA revenue growth', rep: 'Tesla’s revenue rose from $20.0bn to $22.4bn, growth of 12%. Growth was led by energy storage.', multi: false, ref: [true, true, true, null] },
  { req: 'Compare AAPL and MSFT on cloud revenue', rep: 'Apple’s services revenue was $24bn. Microsoft’s cloud revenue was $37bn. Both companies are well run.', multi: true, ref: [true, true, true, false] },
  { req: 'Summarise NVDA and AMD profit margins', rep: 'Nvidia’s gross margin was 74%, an increase of 3 points. Strong demand for its chips continues.', multi: true, ref: [false, true, true, false] },
  { req: 'Assess AMZN debt levels', rep: 'Amazon has a manageable amount of debt, and analysts are generally positive about its future.', multi: false, ref: [true, true, false, null] },
];
export function CompletenessLab() {
  const [a, setA] = useState<Record<string, boolean>>({}), [show, setShow] = useState<Record<number, boolean>>({});
  const graded = Object.keys(show).length;
  return (
    <SimFrame title="Grade the financial reports" basis="Four invented reports. All figures are fictional. Reference labels follow the four criteria in the guide." notice={graded === 4 ? 'Only one of four is complete, and nothing here was checked for accuracy. Completeness and correctness need separate evaluators.' : undefined}>
      {REPORTS.map((r, i) => { const need = CRIT.map((_, j) => r.ref[j] !== null), all = need.every((n, j) => !n || a[`${i}${j}`] !== undefined), mine = need.every((n, j) => !n || a[`${i}${j}`]), ref = r.ref.every((x) => x !== false); return (
        <div key={i} className="rounded-xl bg-night/50 p-4"><p><Tag tone="violet">Request</Tag> <span className="text-ink">{r.req}</span></p><p className="mt-2 text-lg text-ink">{r.rep}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">{CRIT.map((c, j) => need[j] ? <div key={c} className="flex items-center justify-between gap-2 rounded-lg bg-raised/50 px-3 py-1.5"><span>{c}</span><span className="flex gap-1">{[true, false].map((x) => <button key={String(x)} aria-label={`${c}: ${x ? 'yes' : 'no'}`} aria-pressed={a[`${i}${j}`] === x} disabled={show[i]} onClick={() => setA({ ...a, [`${i}${j}`]: x })} className={cx('h-9 w-12 rounded-md text-sm font-semibold', a[`${i}${j}`] === x ? (x ? 'bg-good text-night' : 'bg-bad text-night') : 'bg-night text-soft')}>{x ? 'Yes' : 'No'}</button>)}</span></div> : <div key={c} className="px-3 py-2.5 text-muted">{c}: does not apply to one company</div>)}</div>
          {!show[i] ? <button className="btn btn-primary mt-3" disabled={!all} onClick={() => setShow({ ...show, [i]: true })}>Give a score</button> : <p className="mt-3" aria-live="polite">Your score <b className="num text-ink">{mine ? '1.0' : '0.0'}</b>, reference <b className="num" style={{ color: HEX[ref ? 'good' : 'bad'] }}>{ref ? '1.0' : '0.0'}</b>. {r.ref.some((x) => x === false) ? <>Missing: {CRIT.filter((_, j) => r.ref[j] === false).join(', ').toLowerCase()}.</> : 'Every criterion that applies is met.'}{r.ref.some((x, j) => x !== null && a[`${i}${j}`] !== x) && <span className="text-warn"> You marked at least one criterion differently.</span>}</p>}
        </div>); })}
    </SimFrame>
  );
}
