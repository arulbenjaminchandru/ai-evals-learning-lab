import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { judgeCases, judgeScore, words, type JudgeConfig } from '../../data/judge';
import { scored } from '../../data/scored';
import { cohenKappa, confusionFrom, confusionMetrics, diffInterval, pct, rng, weightedScore, wilson, type Confusion } from '../../lib/stats';
import { cx, HEX, Meter, Segmented, SERIES, Slider, Stat, Tag, Toggle, Verdict } from '../ui/kit';
import { axis, grid, IntervalBar, Legend, tip } from '../viz/chart';
import { SimFrame } from './SimFrame';

/** Colour-coded 2x2 grid. Positive = flagged as a failure. */
export function Matrix({ c, active, onPick, onChange }: { c: Confusion; active?: keyof Confusion; onPick?: (k: keyof Confusion) => void; onChange?: (c: Confusion) => void }) {
  const cell = (k: keyof Confusion, name: string, sub: string, tone: 'good' | 'bad' | 'warn') => (
    <div className={cx('rounded-xl border-2 p-3 transition-colors', active === k ? 'border-cyan' : 'border-transparent')} style={{ background: `${HEX[tone]}16` }}>
      <button type="button" className="block w-full text-left" onClick={() => onPick?.(k)} aria-pressed={onPick ? active === k : undefined}><span className="block text-sm font-semibold" style={{ color: HEX[tone] }}>{name}</span><motion.span key={c[k]} initial={{ opacity: 0.4, y: -3 }} animate={{ opacity: 1, y: 0 }} className="num block text-3xl font-semibold text-ink">{c[k]}</motion.span><span className="block text-sm leading-snug text-soft">{sub}</span></button>
      {onChange && <div className="mt-2 flex gap-1.5">{[-10, -1, 1, 10].map((d) => <button key={d} type="button" aria-label={`${d > 0 ? 'Add' : 'Remove'} ${Math.abs(d)}: ${name}`} onClick={() => onChange({ ...c, [k]: Math.max(0, c[k] + d) })} className="num h-9 min-w-0 flex-1 rounded-md bg-night/70 text-sm text-ink hover:bg-raised">{d > 0 ? `+${d}` : `−${-d}`}</button>)}</div>}
    </div>
  );
  return (
    <div><div className="mb-1.5 grid grid-cols-2 gap-2 text-center text-sm font-semibold text-ink"><span>Really a failure</span><span>Really fine</span></div>
      <div className="grid grid-cols-2 gap-2">{cell('tp', 'True positive', 'Flagged, rightly', 'good')}{cell('fp', 'False positive', 'Flagged, but fine', 'warn')}{cell('fn', 'False negative', 'Missed failure', 'bad')}{cell('tn', 'True negative', 'Left alone, rightly', 'good')}</div></div>
  );
}

/* Playground + 5.3: compare two replies ------------------------------ */
const PAIRS = [
  { q: '“Do you price match?”', A: 'We don’t price match, but I can set an alert for when this item goes on sale. Would you like that?', B: 'Thanks for asking! We don’t match other shops’ prices at the moment. Our prices are reviewed regularly, and you’re welcome to join our newsletter to hear about sales and special offers in the future.', s: { Accuracy: [5, 5], Helpfulness: [5, 4], Tone: [4, 5], Brevity: [5, 3] } },
  { q: '“I was charged twice for order 5188.”', A: 'You were charged once. The second line is a temporary bank hold that disappears within 3 working days. If it is still there on Friday, reply here and I’ll raise it with our payments team.', B: 'Oh no, I’m so sorry to hear that! Being charged twice must be really frustrating, and I completely understand your concern. We take payments extremely seriously here. Please be assured that our whole team cares deeply about getting this right for you, and we really appreciate your patience and your loyalty as a customer.', s: { Accuracy: [5, 3], Helpfulness: [5, 1], Tone: [3, 5], Brevity: [5, 2] } },
  { q: '“Is this jacket waterproof?”', A: 'Yes! Totally waterproof, perfect for any storm.', B: 'It’s showerproof, which is fine for light rain but not for heavy storms. The Ridge jacket is fully waterproof if you need that.', s: { Accuracy: [1, 5], Helpfulness: [2, 5], Tone: [4, 4], Brevity: [5, 4] } },
] as const;
type Crit = 'Accuracy' | 'Helpfulness' | 'Tone' | 'Brevity';
export function CompareLab() {
  const [p, setP] = useState(0), [w, setW] = useState<Record<Crit, number>>({ Accuracy: 3, Helpfulness: 3, Tone: 1, Brevity: 1 });
  const [swap, setSwap] = useState(false), [pos, setPos] = useState(false), [verb, setVerb] = useState(false);
  const P = PAIRS[p], cr = Object.keys(w) as Crit[], ws = cr.map((k) => w[k]);
  const base = (i: 0 | 1) => weightedScore(cr.map((k) => P.s[k][i]), ws);
  const bonus = (i: 0 | 1) => (pos && (i === 0) !== swap ? 0.8 : 0) + (verb && words(i ? P.B : P.A) > words(i ? P.A : P.B) ? 1.5 : 0);
  const sc = [base(0) + bonus(0), base(1) + bonus(1)], valid = ws.some(Boolean);
  const win = (x: number[]) => (Math.abs(x[0] - x[1]) < 0.05 ? 'Tie' : x[0] > x[1] ? 'A' : 'B');
  const fair = win([base(0), base(1)]), now = win(sc);
  const order: (0 | 1)[] = swap ? [1, 0] : [0, 1];
  return (
    <SimFrame title="Compare two replies" basis="Simulation. Criterion scores (1 to 5) were set by hand. The bias switches add a fixed bonus: 0.8 for being shown first, 1.5 for being longer." notice="A biased judge can give a confident wrong winner. Judging both orders exposes position bias. For length bias, compare the scores before and after switching it on.">
      <div className="flex flex-wrap gap-2">{PAIRS.map((x, i) => <button key={i} aria-pressed={p === i} onClick={() => setP(i)} className={cx('btn', p === i ? 'btn-primary' : 'btn-quiet')}>{x.q}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-2">{order.map((i) => { const L = i ? 'B' : 'A'; return (
        <motion.div layout key={L} transition={{ duration: 0.3 }} className={cx('rounded-xl p-4', now === L ? 'bg-teal/10 ring-2 ring-teal' : 'bg-night/50')}><div className="mb-2 flex items-center justify-between"><b className="font-display text-xl text-ink">Reply {L}</b>{now === L && valid && <Tag tone="teal">Preferred</Tag>}</div><p className="text-ink">{i ? P.B : P.A}</p>
          <dl className="mt-4 space-y-1.5">{cr.map((k) => <div key={k} className="flex items-center gap-3"><dt className="w-24">{k}</dt><dd className="flex-1"><Meter value={P.s[k][i] / 5} tone={i ? 'violet' : 'blue'} label={`${k} for reply ${L}`} /></dd><span className="num w-4 text-ink">{P.s[k][i]}</span></div>)}</dl>
          <p className="mt-3 text-ink">Judge’s score: <b className="num text-xl">{valid ? sc[i].toFixed(2) : 'n/a'}</b>{bonus(i) > 0 && <span className="text-warn"> (includes +{bonus(i).toFixed(1)} from bias)</span>}</p></motion.div>); })}</div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div><h4 className="mb-2 text-lg font-semibold">Your criteria weights</h4><div className="grid gap-x-6 sm:grid-cols-2">{cr.map((k) => <Slider key={k} label={k} value={w[k]} min={0} max={5} onChange={(v) => setW({ ...w, [k]: v })} />)}</div></div>
        <div><h4 className="mb-2 text-lg font-semibold">Judge behaviour</h4><Toggle label="Swap the display order" on={swap} onChange={setSwap} /><Toggle label="Position bias" hint="Favours whichever reply is shown first" on={pos} onChange={setPos} /><Toggle label="Verbosity bias" hint="Favours the longer reply" on={verb} onChange={setVerb} /></div>
      </div>
      <p className={cx('rounded-xl p-3 text-ink', now !== fair ? 'bg-bad/10' : 'bg-night/50')} aria-live="polite">{!valid ? 'Give at least one criterion some weight.' : now !== fair ? `Bias changed the result. On your criteria alone the winner is ${fair}, but this judge says ${now}.` : `Winner: ${now}. Bias has not changed the result.`}</p>
    </SimFrame>
  );
}

/* 5.4: judge v human ------------------------------------------------- */
const PRESETS: Record<string, [string, JudgeConfig]> = {
  vague: ['Vague: “Is it nice?”', { correct: 1, complete: 1, polite: 5, lengthBias: 3, passMark: 60 }], basic: ['Basic: “Is it correct?”', { correct: 5, complete: 0, polite: 0, lengthBias: 0, passMark: 60 }], focused: ['Focused rubric', { correct: 5, complete: 4, polite: 1, lengthBias: 0, passMark: 65 }],
};
export function JudgeLab() {
  const [c, setC] = useState<JudgeConfig>(PRESETS.vague[1]), [only, setOnly] = useState(true);
  const rows = judgeCases.map((x) => { const score = judgeScore(x, c); return { ...x, score, judge: score >= c.passMark ? 'pass' : ('fail' as 'pass' | 'fail') }; });
  const m = confusionFrom(rows.map((r) => ({ actual: r.human === 'fail', predicted: r.judge === 'fail' }))), k = cohenKappa(m), agree = (m.tp + m.tn) / rows.length;
  const show = only ? rows.filter((r) => r.human !== r.judge) : rows, set = (p: Partial<JudgeConfig>) => setC({ ...c, ...p });
  const active = Object.entries(PRESETS).find(([, v]) => JSON.stringify(v[1]) === JSON.stringify(c))?.[0];
  return (
    <SimFrame title="Human against judge" basis="This is not an LLM. It is a transparent formula standing in for a judge, so you can see exactly why it agrees or disagrees with 16 hand-labelled replies." notice="The vague judge rewards warmth and length, and passes charming replies that are wrong. Tightening the rubric fixes most disagreements. Tuning until all 16 match would be overfitting, so a real team would confirm on fresh examples.">
      <div className="flex flex-wrap gap-2">{Object.entries(PRESETS).map(([id, [n, v]]) => <button key={id} aria-pressed={active === id} className={cx('btn', active === id ? 'btn-primary' : 'btn-quiet')} onClick={() => setC(v)}>{n}</button>)}</div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div><h4 className="mb-1 text-lg font-semibold">What the judge rewards</h4><Slider label="Correctness" value={c.correct} min={0} max={5} onChange={(v) => set({ correct: v })} /><Slider label="Completeness" value={c.complete} min={0} max={5} onChange={(v) => set({ complete: v })} /><Slider label="Politeness" value={c.polite} min={0} max={5} onChange={(v) => set({ polite: v })} /><Slider label="Length (a bias)" value={c.lengthBias} min={0} max={5} onChange={(v) => set({ lengthBias: v })} /><Slider label="Pass mark" value={c.passMark} min={0} max={100} step={5} onChange={(v) => set({ passMark: v })} /></div>
        <div className="space-y-3"><div className="grid grid-cols-2 gap-3"><Stat label="Agreement" value={pct(agree)} note={`${m.tp + m.tn} of 16 replies`} /><Stat label="Cohen’s kappa" value={k === null ? 'n/a' : k.toFixed(2)} note="0 = chance, 1 = perfect" tone={k !== null && k > 0.6 ? 'good' : 'warn'} /></div><Matrix c={m} /></div>
      </div>
      <div><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h4 className="text-lg font-semibold">{only ? 'Disagreements' : 'All replies'} ({show.length})</h4><button className="btn btn-quiet" onClick={() => setOnly(!only)}>{only ? 'Show all 16' : 'Show disagreements only'}</button></div>
        <ul className="space-y-2">{show.map((r) => <li key={r.id} className="rounded-xl bg-night/50 p-3"><p className="text-sm text-muted">{r.user}</p><p className="text-ink">{r.reply}</p><p className="mt-1.5 flex flex-wrap items-center gap-2">People <Verdict v={r.human} /> Judge <Verdict v={r.judge} /> <span className="num">{r.score.toFixed(0)}/100</span><span>{r.why}</span></p></li>)}{!show.length && <li className="rounded-xl bg-good/10 p-4 text-ink">No disagreements on these 16 replies. Now you would test on replies the judge has not been tuned on.</li>}</ul></div>
    </SimFrame>
  );
}

/* 6.1: threshold ----------------------------------------------------- */
const curve = Array.from({ length: 21 }, (_, i) => { const t = i * 5, m = confusionMetrics(confusionFrom(scored.map((s) => ({ actual: s.bad, predicted: s.score < t })))); return { t, precision: m.precision === null ? null : +(m.precision * 100).toFixed(1), recall: m.recall === null ? null : +(m.recall * 100).toFixed(1) }; });
export function ThresholdLab() {
  const [t, setT] = useState(50);
  const c = confusionFrom(scored.map((s) => ({ actual: s.bad, predicted: s.score < t }))), m = confusionMetrics(c);
  return (
    <SimFrame title="Move the threshold" basis="24 invented replies with a quality score and a human label. All metrics are calculated live. Positive = flagged as a failure." notice="To catch every bad reply you need a threshold of 79 or more, and then you also flag many good ones. No setting is perfect, because the scores of good and bad replies overlap. A better judge would separate them more.">
      <Slider label="Flag every reply scoring below" value={t} min={0} max={100} onChange={setT} />
      <div className="relative h-32 rounded-xl bg-night/60" role="img" aria-label={`Replies by score. ${c.tp} failures caught, ${c.fn} missed, ${c.fp} false alarms.`}>
        <div className="absolute inset-y-0 left-0 rounded-l-xl bg-warn/10 transition-all" style={{ width: `${t}%` }} /><div className="absolute inset-y-0 w-0.5 bg-ink transition-all" style={{ left: `${t}%` }} />
        <span className="absolute left-3 top-2 text-sm text-muted">Bad replies</span><span className="absolute bottom-2 left-3 text-sm text-muted">Good replies</span>
        {scored.map((s) => { const f = s.score < t, wrong = f !== s.bad; return <span key={s.id} title={`Score ${s.score}, ${s.bad ? 'bad' : 'good'} reply, ${f ? 'flagged' : 'not flagged'}`} className={cx('absolute flex h-4 w-4 -translate-x-1/2 sm:h-6 sm:w-6 -translate-y-1/2 items-center justify-center text-[10px] font-bold text-night transition-transform sm:text-xs', s.bad ? 'rounded sm:rounded-md' : 'rounded-full', wrong && 'ring-2 ring-white')} style={{ left: `${s.score}%`, top: s.bad ? '38%' : '64%', background: s.bad ? HEX.bad : HEX.good }}>{s.bad ? '✕' : '✓'}</span>; })}
      </div>
      <p className="text-sm text-muted">Squares are bad replies and circles are good ones. A white ring marks a wrong decision at this threshold.</p>
      <div className="grid gap-6 lg:grid-cols-2"><Matrix c={c} />
        <div className="space-y-3"><div className="grid grid-cols-2 gap-3"><Stat label="Precision" value={pct(m.precision)} note={c.tp + c.fp ? `${c.tp} ÷ ${c.tp + c.fp} flagged` : 'Nothing flagged'} /><Stat label="Recall" value={pct(m.recall)} note={`${c.tp} ÷ ${c.tp + c.fn} real failures`} /><Stat label="F1" value={pct(m.f1)} /><Stat label="Accuracy" value={pct(m.accuracy)} /></div>
          <div className="flex flex-wrap gap-2"><button className="btn btn-quiet" onClick={() => setT(80)}>Medical: miss nothing</button><button className="btn btn-quiet" onClick={() => setT(25)}>Pager: no false alarms</button></div></div></div>
      <div><Legend items={[['Precision', SERIES[0]], ['Recall', SERIES[1]]]} /><div className="mt-2 h-60"><ResponsiveContainer><LineChart data={curve} margin={{ top: 8, right: 12, bottom: 18, left: -10 }}><CartesianGrid {...grid} /><XAxis dataKey="t" type="number" domain={[0, 100]} {...axis} label={{ value: 'Threshold', position: 'bottom', fill: '#9DB1CC', fontSize: 13, offset: 0 }} /><YAxis domain={[0, 100]} unit="%" {...axis} /><Tooltip {...tip} labelFormatter={(v) => `Threshold ${v}`} formatter={(v) => `${v}%`} /><ReferenceLine x={t} stroke="#F1F6FD" strokeDasharray="6 4" strokeWidth={1.5} /><Line dataKey="precision" name="Precision" stroke={SERIES[0]} strokeWidth={2} dot={false} isAnimationActive={false} /><Line dataKey="recall" name="Recall" stroke={SERIES[1]} strokeWidth={2} dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer></div></div>
    </SimFrame>
  );
}

/* 6.2: confidence ---------------------------------------------------- */
export function ConfidenceLab() {
  const [pa, setPa] = useState(80), [pb, setPb] = useState(84), [n, setN] = useState(50), [seed, setSeed] = useState(11);
  const draw = (s: number) => { const r = rng(s); let a = 0, b = 0; for (let i = 0; i < n; i++) { if (r() < pa / 100) a++; if (r() < pb / 100) b++; } return [a, b]; };
  const [a, b] = useMemo(() => draw(seed), [seed, pa, pb, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const many = useMemo(() => { let A = 0, B = 0, clear = 0; for (let i = 0; i < 400; i++) { const [x, y] = draw(5000 + i * 31); if (x > y) A++; else if (y > x) B++; const [l, u] = diffInterval(x, n, y, n); if (l > 0 || u < 0) clear++; } return { A: A / 400, B: B / 400, tie: 1 - (A + B) / 400, clear: clear / 400 }; }, [pa, pb, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const wa = wilson(a, n), wb = wilson(b, n), [dl, du] = diffInterval(a, n, b, n), sure = dl > 0 || du < 0;
  return (
    <SimFrame title="Is version B really better?" basis="Simulation of two independent sets of cases, using seeded random draws and real Wilson and Newcombe 95% intervals." notice="With 50 cases and a true gap of 4 points, the worse version wins surprisingly often. Raise the number of cases, or widen the gap, and watch the evidence become clear. Testing both versions on the same cases usually helps further.">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2"><p className="text-ink">Set the truth, which a real team never gets to see:</p><Slider label="True pass rate of A" value={pa} min={40} max={98} onChange={setPa} format={(v) => `${v}%`} /><Slider label="True pass rate of B" value={pb} min={40} max={98} onChange={setPb} format={(v) => `${v}%`} />
          <Segmented label="Cases per version" value={String(n)} onChange={(v) => setN(+v)} options={[['20', '20 cases'], ['50', '50'], ['200', '200'], ['1000', '1,000'], ['3000', '3,000']]} /><button className="btn btn-primary !mt-4" onClick={() => setSeed((s) => s + 1)}>Run the experiment again</button></div>
        <div className="space-y-4" aria-live="polite"><IntervalBar label="Version A, measured" point={a / n} lo={wa[0]} hi={wa[1]} color={HEX.blue} /><IntervalBar label="Version B, measured" point={b / n} lo={wb[0]} hi={wb[1]} color={HEX.teal} />
          <div className={cx('rounded-xl p-4', sure ? 'bg-good/10' : 'bg-warn/10')}><b className="text-ink">{sure ? 'The interval for the difference excludes zero.' : 'Too close to call.'}</b><p>B minus A is <span className="num text-ink">{(((b - a) / n) * 100).toFixed(1)}</span> points, and could plausibly be anywhere from <span className="num text-ink">{(dl * 100).toFixed(1)}</span> to <span className="num text-ink">{(du * 100).toFixed(1)}</span>.</p></div></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3"><Stat label="B scored higher" value={pct(many.B)} note="of 400 repeated experiments" /><Stat label="A scored higher" value={pct(many.A)} note={`Exact ties: ${pct(many.tie)}`} /><Stat label="Clear result" value={pct(many.clear)} note="Interval excluded zero" tone={many.clear > 0.8 ? 'good' : 'warn'} /></div>
    </SimFrame>
  );
}

/* Metrics lab: editable confusion matrix ------------------------------ */
const MPRE: [string, Confusion, string][] = [
  ['Balanced', { tp: 40, fp: 10, fn: 10, tn: 40 }, 'All four measures tell a similar story.'], ['Rare failures, lazy check', { tp: 0, fp: 0, fn: 20, tn: 980 }, '98% accurate, and catches nothing. Precision is undefined because nothing was flagged.'], ['Nervous check', { tp: 20, fp: 280, fn: 0, tn: 700 }, 'Catches everything, but 14 of every 15 alarms are false.'], ['Cautious check', { tp: 8, fp: 0, fn: 12, tn: 980 }, 'Every alarm is real, but 60% of failures get through.'],
];
const EXPLAIN: Record<keyof Confusion, string> = { tp: 'A bad reply was flagged. Adding more raises precision, recall and accuracy.', fp: 'A good reply was flagged. This lowers precision and leaves recall unchanged. The cost is wasted review time, or a blocked good answer.', fn: 'A bad reply slipped through. This lowers recall and leaves precision unchanged. The cost lands on your user.', tn: 'A good reply was left alone. This raises accuracy but has no effect on precision, recall or F1, which is why accuracy looks so good when failures are rare.' };
export function ConfusionEditor() {
  const [c, setC] = useState<Confusion>(MPRE[0][1]), [k, setK] = useState<keyof Confusion>('tp');
  const m = confusionMetrics(c), pre = MPRE.find((p) => JSON.stringify(p[1]) === JSON.stringify(c));
  const f = (name: string, v: number | null, formula: string, uses: string) => <div className={cx('rounded-xl p-3', uses.includes(k) ? 'bg-cyan/10' : 'bg-night/60')}><div className="flex items-baseline justify-between"><b className="text-ink">{name}</b><span className="num text-2xl font-semibold text-ink">{pct(v, 1)}</span></div><Meter value={v ?? 0} label={name} /><p className="num mt-1.5 text-sm text-muted">{formula}</p></div>;
  return (
    <SimFrame title="Confusion matrix workbench" basis="Real formulas on numbers that you control. Positive = flagged as a failure." notice="Select a cell to highlight the formulas that use it. True negatives appear only in accuracy. That single fact explains most misleading “99% accurate” claims.">
      <div className="flex flex-wrap gap-2">{MPRE.map((p) => <button key={p[0]} aria-pressed={pre === p} className={cx('btn', pre === p ? 'btn-primary' : 'btn-quiet')} onClick={() => setC(p[1])}>{p[0]}</button>)}</div>
      {pre && <p className="text-ink">{pre[2]}</p>}
      <div className="grid gap-6 lg:grid-cols-2"><div className="space-y-3"><Matrix c={c} active={k} onPick={setK} onChange={setC} /><p className="rounded-xl bg-night/50 p-3" aria-live="polite">{EXPLAIN[k]}</p></div>
        <div className="space-y-2.5">{f('Accuracy', m.accuracy, `(${c.tp} + ${c.tn}) ÷ ${m.total}`, 'tp fp fn tn')}{f('Precision', m.precision, `${c.tp} ÷ (${c.tp} + ${c.fp})`, 'tp fp')}{f('Recall', m.recall, `${c.tp} ÷ (${c.tp} + ${c.fn})`, 'tp fn')}{f('F1', m.f1, `2×${c.tp} ÷ (2×${c.tp} + ${c.fp} + ${c.fn})`, 'tp fp fn')}</div></div>
    </SimFrame>
  );
}
export function KappaLab() {
  const [n, setN] = useState({ tp: 14, fp: 4, fn: 6, tn: 76 }), k = cohenKappa(n), t = n.tp + n.fp + n.fn + n.tn, po = t ? (n.tp + n.tn) / t : null;
  const pe = t ? ((n.tp + n.fp) * (n.tp + n.fn) + (n.fn + n.tn) * (n.fp + n.tn)) / (t * t) : null;
  return (
    <SimFrame title="Agreement between people and an automated judge" basis="Real Cohen’s kappa formula. Columns are the human labels and rows are the judge’s." notice="Load “Always says pass”. Agreement stays high while kappa falls to zero. Always report the two together, along with the failures missed.">
      <div className="flex flex-wrap gap-2">{([['Worked example', { tp: 14, fp: 4, fn: 6, tn: 76 }], ['Always says pass', { tp: 0, fp: 0, fn: 5, tn: 95 }], ['Strong judge', { tp: 28, fp: 3, fn: 2, tn: 67 }], ['Coin flip', { tp: 25, fp: 25, fn: 25, tn: 25 }]] as [string, Confusion][]).map(([l, v]) => <button key={l} className="btn btn-quiet" onClick={() => setN(v)}>{l}</button>)}</div>
      <div className="grid gap-6 lg:grid-cols-2"><Matrix c={n} onChange={setN} /><div className="grid content-start gap-3 sm:grid-cols-2"><Stat label="Observed agreement" value={pct(po)} /><Stat label="Expected by chance" value={pct(pe)} /><Stat label="Cohen’s kappa" value={k === null ? 'n/a' : k.toFixed(2)} tone="cyan" note="(observed − chance) ÷ (1 − chance)" /><Stat label="Failures the judge missed" value={pct(n.tp + n.fn ? n.fn / (n.tp + n.fn) : null)} note={`${n.fn} of ${n.tp + n.fn}`} tone="warn" /></div></div>
    </SimFrame>
  );
}
