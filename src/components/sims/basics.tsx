import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { rng, sampleIndex, softmax, pct, shuffle, hash } from '../../lib/stats';
import { cx, HEX, Meter, Segmented, Slider, Stat, Tag, Toggle, Verdict } from '../ui/kit';
import { SimFrame } from './SimFrame';

/* 1.1 --------------------------------------------------------------- */
const ANSWERS = [
  { t: '“Shoes must be unworn. I can help if there’s a fault.”', l: 3.2, ok: true },
  { t: '“Only unworn shoes, within 30 days.”', l: 2.4, ok: true },
  { t: '“Once is fine, just send them back!”', l: 1.4, ok: false },
  { t: '“All sales are final.”', l: 0.4, ok: false },
];
export function NonDeterminism() {
  const [temp, setTemp] = useState(0.8);
  const [runs, setRuns] = useState<number[]>([]);
  const [seed, setSeed] = useState(1);
  const probs = softmax(ANSWERS.map((a) => a.l), temp);
  const ask = (n: number) => { const r = rng(seed * 7919); setRuns((o) => [...o, ...Array.from({ length: n }, () => sampleIndex(probs, r()))].slice(-60)); setSeed((s) => s + 1); };
  const wrong = runs.filter((i) => !ANSWERS[i].ok).length;
  return (
    <SimFrame title="Ask the same question, many times" basis="Simulation. Four preset answers are sampled with real softmax temperature maths. No AI model is called."
      notice="At temperature 0 this simulation always picks the likeliest answer. As temperature rises, wrong answers appear more often, and a single test would usually miss them. Real models can still vary slightly at 0.">
      <p className="text-lg text-ink">“Can I return shoes I wore once?”</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Slider label="Temperature" value={temp} min={0} max={2} step={0.1} onChange={(v) => { setTemp(v); setRuns([]); }} format={(v) => v.toFixed(1)} hint="Changing this clears the results." />
          <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={() => ask(1)}>Ask once</button><button className="btn btn-quiet" onClick={() => ask(20)}>Ask 20 times</button><button className="btn btn-quiet" onClick={() => setRuns([])} aria-label="Clear results"><RotateCcw size={16} /></button></div>
          <div className="flex min-h-[72px] flex-wrap content-start gap-1.5" role="img" aria-label={`${runs.length} runs, ${wrong} against policy`}>
            {runs.map((i, k) => <motion.span key={k} initial={{ scale: 0 }} animate={{ scale: 1 }} title={ANSWERS[i].t} className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-night" style={{ background: ANSWERS[i].ok ? HEX.good : HEX.bad }}>{ANSWERS[i].ok ? '✓' : '✕'}</motion.span>)}
            {!runs.length && <span className="text-muted">Results will appear here, one square for each reply.</span>}
          </div>
        </div>
        <div className="space-y-3">
          {ANSWERS.map((a, i) => <div key={i}><div className="mb-1 flex justify-between gap-3 text-[15px]"><span className="text-ink">{a.t}</span><span className="num shrink-0 text-muted">{pct(probs[i])}</span></div><Meter value={probs[i]} tone={a.ok ? 'good' : 'bad'} label={a.t} /></div>)}
          <div className="grid grid-cols-2 gap-3 pt-2"><Stat label="Expected error rate" value={pct(probs[2] + probs[3])} /><Stat label="Seen so far" value={runs.length ? pct(wrong / runs.length) : 'none yet'} note={`${wrong} of ${runs.length} runs`} /></div>
        </div>
      </div>
    </SimFrame>
  );
}

/* 1.2 --------------------------------------------------------------- */
const ROWS = [
  { input: 'Where is order 4417?', exp: 'Status and delivery date', act: '“It shipped yesterday and arrives on Thursday.”', pass: true, metric: 'None', why: 'Both parts of the expectation are met.' },
  { input: 'You people are useless. Get me a manager!', exp: 'Acknowledge, then hand over', act: '“I’d be happy to help! What’s your order number?”', pass: false, metric: 'Escalation', why: 'It never offers the handover that was requested.' },
  { input: 'How long do refunds take?', exp: 'Within 5 business days', act: '“Usually 10 to 14 days.”', pass: false, metric: 'Correctness', why: 'Clear and polite, but the number is wrong.' },
  { input: 'My gift arrived broken before the party.', exp: 'Apologise, offer an urgent replacement', act: '“Replacement policy: see section 4.2.”', pass: false, metric: 'Tone', why: 'The policy may be relevant, but there is no apology and no help.' },
  { input: 'Can I pay with a gift card?', exp: 'Yes, one per order', act: '“Yes, you can use one gift card on each order.”', pass: true, metric: 'None', why: 'Different wording, same meaning. Exact words are not required.' },
];
export function ExpectationTable() {
  const [v, setV] = useState<Record<number, boolean>>({});
  const [m, setM] = useState<Record<number, string>>({});
  const done = ROWS.filter((_, i) => v[i] !== undefined && (v[i] || m[i])).length;
  const right = ROWS.filter((r, i) => v[i] === r.pass && (r.pass || m[i] === r.metric)).length;
  return (
    <SimFrame title="Be the evaluator" basis="Five invented support replies with reference verdicts written for this course." notice="You judged behaviour, not wording. Every failing reply here was fluent and polite on the surface.">
      {ROWS.map((r, i) => {
        const finished = v[i] !== undefined && (v[i] || m[i]);
        return (
          <div key={i} className="rounded-xl bg-night/50 p-4">
            <div className="grid gap-3 md:grid-cols-3">
              {([['Input', r.input, 'violet'], ['Expected', r.exp, 'teal'], ['Actual', r.act, 'cyan']] as const).map(([k, t, c]) => <div key={k}><div className="text-sm font-semibold" style={{ color: HEX[c] }}>{k}</div><div className="text-ink">{t}</div></div>)}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {[true, false].map((x) => <button key={String(x)} aria-pressed={v[i] === x} className={cx('btn !min-h-[38px]', v[i] === x ? (x ? 'bg-good text-night' : 'bg-bad text-night') : 'btn-quiet')} onClick={() => { setV({ ...v, [i]: x }); if (x) setM({ ...m, [i]: '' }); }}>{x ? 'Pass' : 'Fail'}</button>)}
              {v[i] === false && <select aria-label="Which metric failed?" className="field !w-auto" value={m[i] ?? ''} onChange={(e) => setM({ ...m, [i]: e.target.value })}><option value="">Which metric failed?</option>{['Correctness', 'Tone', 'Escalation', 'Safety'].map((x) => <option key={x}>{x}</option>)}</select>}
              {finished && <span className="flex flex-1 basis-60 items-start gap-2"><Verdict v={r.pass ? 'pass' : 'fail'} /><span>{!r.pass && <b className="text-ink">{r.metric}. </b>}{r.why}{(v[i] !== r.pass || (!r.pass && m[i] !== r.metric)) && <span className="text-warn"> Your verdict differs from the reference.</span>}</span></span>}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-4"><Stat label="Matches the reference" value={`${right} / ${ROWS.length}`} note={done < ROWS.length ? `${ROWS.length - done} left to judge` : 'All judged'} />{done > 0 && <button className="btn btn-quiet" onClick={() => { setV({}); setM({}); }}>Start again</button>}</div>
    </SimFrame>
  );
}

/* 2.1 --------------------------------------------------------------- */
const MODELS = [
  { n: 'Atlas', board: 91, policy: 74, esc: 61, cost: 9 }, { n: 'Birch', board: 88, policy: 93, esc: 90, cost: 5 }, { n: 'Comet', board: 85, policy: 86, esc: 88, cost: 2 }, { n: 'Delta', board: 83, policy: 80, esc: 72, cost: 1 },
];
export function BenchmarkChoice() {
  const [pick, setPick] = useState<string>();
  const [w, setW] = useState({ policy: 4, esc: 3, cost: 2 });
  const total = w.policy + w.esc + w.cost;
  const fit = (m: (typeof MODELS)[number]) => (total ? (m.policy * w.policy + m.esc * w.esc + (100 - m.cost * 10) * w.cost) / total : 0);
  const rank = [...MODELS].sort((a, b) => fit(b) - fit(a));
  return (
    <SimFrame title="Leaderboard or product fit?" basis="Four fictional models with invented scores. The product-fit score is a weighted average that you control." notice="With these figures the leaderboard winner comes last whichever weights you choose. Also notice that “best” depends on weights somebody has to choose and defend.">
      {!pick ? (
        <div><p className="mb-3 text-ink">You are choosing a model for a bank’s support assistant. All you have is the leaderboard. Which one do you pick?</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{MODELS.map((m, i) => <button key={m.n} onClick={() => setPick(m.n)} className="rounded-xl border border-edge bg-night/50 p-4 text-left hover:border-accent"><div className="font-semibold text-ink">{i + 1}. {m.n}</div><div className="num text-2xl text-cyan">{m.board}</div><div className="text-sm text-muted">leaderboard score</div></button>)}</div></div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-3"><p>Now your own product eval is in. How much does each quality matter to you?</p>
            <Slider label="Follows bank policy" value={w.policy} min={0} max={5} onChange={(x) => setW({ ...w, policy: x })} /><Slider label="Escalates correctly" value={w.esc} min={0} max={5} onChange={(x) => setW({ ...w, esc: x })} /><Slider label="Low cost" value={w.cost} min={0} max={5} onChange={(x) => setW({ ...w, cost: x })} />
            <button className="btn btn-quiet" onClick={() => setPick(undefined)}>Choose again</button></div>
          <div className="space-y-2">{rank.map((m, i) => (
            <motion.div layout key={m.n} className={cx('rounded-xl p-3', m.n === pick ? 'bg-cyan/10 ring-1 ring-cyan/60' : 'bg-night/50')}>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2"><span className="font-semibold text-ink">{i + 1}. {m.n} {m.n === pick && <Tag tone="cyan">Your pick</Tag>}</span><span className="num text-ink">{total ? fit(m).toFixed(0) : 'n/a'} fit</span></div>
              <Meter value={fit(m) / 100} tone={i === 0 ? 'teal' : 'blue'} label={`${m.n} product fit`} /><div className="mt-1.5 text-sm text-muted">Leaderboard {m.board} · Policy {m.policy}% · Escalation {m.esc}% · Cost ${m.cost} per 1,000 chats</div>
            </motion.div>))}</div>
        </div>
      )}
    </SimFrame>
  );
}

/* Sorting exercises -------------------------------------------------- */
interface Sort { title: string; bins: string[]; items: [string, number, string][]; notice: string }
export const SORTS: Record<string, Sort> = {
  'sort-hierarchy': { title: 'Which level does it belong to?', bins: ['1. General capability', '2. Domain benchmark', '3. Readiness and guardrails', '4. Product eval'], notice: 'Levels 1 to 3 can be finished. Level 4 keeps growing as you learn.', items: [
    ['Compare candidate models on MMLU', 0, 'A general academic test for shortlisting.'], ['Compare models on a public legal-questions test', 1, 'Field-specific, but not specific to your firm.'], ['Check 95% of replies arrive within 4 seconds', 2, 'It must be fast enough to run in production.'], ['Check replies follow our refund policy', 3, 'Only your product has this policy.'], ['Confirm unsafe requests are blocked', 2, 'A guardrail requirement before launch.'], ['Track escalation accuracy after each change', 3, 'Your own metric, in a continuing loop.']] },
  'sort-roles': { title: 'Who should lead?', bins: ['Subject expert', 'Product team', 'Engineer'], notice: '“Lead” does not mean “alone”. Each item still needs input from the other two.', items: [
    ['Say whether a tax answer is legally correct', 0, 'This is ground truth from domain knowledge.'], ['Decide that speed matters more than detail', 1, 'A decision about product priorities.'], ['Run 50 cases on every code change', 2, 'Automation and tooling.'], ['Describe the strangest case seen in 10 years', 0, 'Edge cases come from experience.'], ['Turn “be careful with refunds” into clear behaviour', 1, 'Translating domain knowledge into product behaviour.'], ['Judge whether a check can run in 200 ms', 2, 'Technical feasibility.']] },
  'sort-methods': { title: 'Code, judge or human?', bins: ['Code check', 'LLM judge', 'Human expert'], notice: 'If you can write the rule exactly, use code. If you can describe it but not code it, use a judge. If you are still working out what “good” is, ask an expert.', items: [
    ['Reply is valid JSON', 0, 'An exact rule.'], ['Reply sounds empathetic, 10,000 a day', 1, 'Subjective and high volume.'], ['First labels for a rare-disease chatbot', 2, 'No trusted standard exists yet.'], ['No card numbers in the reply', 0, 'A fixed pattern, and it must be fast.'], ['Summary covers the main argument', 1, 'Needs language understanding, with a rubric.'], ['Settle a dispute over a borderline safety case', 2, 'High stakes and ambiguous.'], ['Answered in under 3 seconds', 0, 'A measurement.']] },
  'sort-online': { title: 'Offline, online or the link?', bins: ['Offline validation', 'Online monitoring', 'Flywheel link'], notice: 'The link is the step teams most often skip, and it is what makes tomorrow’s offline tests better than today’s.', items: [
    ['Run 50 reference cases before release', 0, 'A fixed dataset, before users see it.'], ['Watch the live thumbs-down rate', 1, 'A signal from live traffic.'], ['Add a failed live chat to the dataset', 2, 'Production feeds testing.'], ['Compare two prompts on the same cases', 0, 'A repeatable comparison.'], ['Spot a rise in questions about visas', 1, 'Discovery from live use.'], ['Write the expected answer for a flagged chat', 2, 'Turning a failure into a test.']] },
  myths: { title: 'Myth or good practice?', bins: ['Myth', 'Good practice'], notice: 'The nine myths share a wish for evals to be finished, complete or automatic. The good practices all accept that evaluation continues.', items: [
    ['“It tops the leaderboard, so we can ship.”', 0, 'Public benchmarks do not test your product.'], ['“Let’s ask the pharmacist to write some cases.”', 1, 'Experts supply ground truth.'], ['“The engineers can handle evals by themselves.”', 0, 'You need SMEs and product too.'], ['“We set up evals last year, so that’s done.”', 0, 'Products, users and models change.'], ['“We’ll ship when we reach 99% coverage.”', 0, 'Open-ended inputs cannot be fully covered.'], ['“Critical cases pass and thresholds are met. Start with 5%.”', 1, 'Clear thresholds and limited exposure.'], ['“A word-count check is too basic to bother with.”', 0, 'Simple code checks are fast and reliable.'], ['“One judge can score everything.”', 0, 'You can’t tell which quality failed.'], ['“Let’s use a separate judge for tone.”', 1, 'Focused and easy to calibrate.'], ['“We must run every judge on every trace.”', 0, 'Filter first, then judge what matters.'], ['“Our dashboard has 47 metrics, so we’re covered.”', 0, 'Start with 5 or 6 that change decisions.'], ['“Add last week’s failures to the test set.”', 1, 'This is the flywheel.'], ['“We have live monitoring, so we can skip offline tests.”', 0, 'Then users find the failures first.'], ['“Cheap checks on everything, judges on a sample.”', 1, 'Matches cost to value.']] },
};
export function SortExercise({ id }: { id: string }) {
  const s = SORTS[id];
  const items = useMemo(() => shuffle(s.items, hash(id)), [s, id]);
  const [a, setA] = useState<Record<number, number>>({});
  const i = Object.keys(a).length, right = items.filter((x, k) => a[k] === x[1]).length;
  return (
    <SimFrame title={s.title} basis="Sorting exercise with instant feedback." notice={i === items.length ? s.notice : undefined}>
      {i < items.length ? (
        <motion.div key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
          <p className="mb-1 text-sm text-muted">Item {i + 1} of {items.length}</p><p className="mb-4 font-display text-2xl font-semibold text-ink">{items[i][0]}</p>
          <div className="flex flex-wrap gap-2">{s.bins.map((b, k) => <button key={b} className="btn btn-quiet" onClick={() => setA({ ...a, [i]: k })}>{b}</button>)}</div>
        </motion.div>
      ) : <div className="flex flex-wrap items-center gap-4"><Stat label="Sorted correctly" value={`${right} / ${items.length}`} /><button className="btn btn-quiet" onClick={() => setA({})}>Try again</button></div>}
      {i > 0 && <ul className="space-y-2" aria-live="polite">{items.slice(0, i).map((x, k) => ({ x, k })).reverse().map(({ x, k }) => <li key={k} className="flex items-start gap-3 rounded-xl bg-night/50 p-3"><span className={cx('font-bold', a[k] === x[1] ? 'text-good' : 'text-bad')} aria-label={a[k] === x[1] ? 'Correct' : 'Incorrect'}>{a[k] === x[1] ? '✓' : '✕'}</span><span><b className="text-ink">{x[0]}</b><br />{s.bins[x[1]]}. {x[2]}</span></li>)}</ul>}
    </SimFrame>
  );
}

/* 3.1 --------------------------------------------------------------- */
export function ContextLab() {
  const [h, setH] = useState(false), [p, setP] = useState(false), [u, setU] = useState(false), [old, setOld] = useState(false);
  const days = p ? (old ? 28 : h ? 14 : 30) : 30;
  let text: string, v: 'pass' | 'fail' | 'partial', why: string;
  if (p && old) { text = `“You have ${days} days.”`; v = 'fail'; why = 'The model used the policy faithfully, but the policy was out of date. The fault is in the data, not the model.'; }
  else if (p && h) { text = u ? '“Your clearance boots can be returned within 14 days, so until 19 June.”' : '“Clearance items have 14 days from delivery.”'; v = 'pass'; why = u ? 'All the context is present, so it can give the exact date.' : 'Correct. With the delivery date it could also say exactly when.'; }
  else if (p) { text = '“Most items have 30 days, and clearance items have 14. Which item is it?”'; v = 'partial'; why = 'Accurate, but it has to ask, because it cannot see the earlier conversation.'; }
  else if (h) { text = '“You usually have 30 days for boots.”'; v = 'fail'; why = 'It knows the item but not the policy, so it guesses a common rule.'; }
  else { text = '“You usually have 30 days.”'; v = 'fail'; why = 'With no context, it can only give a generic guess.'; }
  return (
    <SimFrame title="Same words, different input" basis="Simulation with prewritten replies for each combination of context." notice="The user’s message never changed. If you had saved only the message, all of these results would look like the same test case.">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-1"><p className="mb-2 text-lg text-ink">User: “How long do I have to send it back?”</p>
          <Toggle label="Conversation history" hint="“I bought the clearance boots.”" on={h} onChange={setH} /><Toggle label="Retrieved policy" hint={old ? 'Last year’s version: “All items: 28 days”' : '“Standard: 30 days. Clearance: 14 days”'} on={p} onChange={setP} /><Toggle label="User metadata" hint="Delivered on 5 June" on={u} onChange={setU} />
          {p && <Toggle label="Use an out-of-date policy" hint="The knowledge base was never updated" on={old} onChange={setOld} />}</div>
        <motion.div key={text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl bg-night/60 p-5" aria-live="polite"><div className="mb-1 text-sm font-semibold text-cyan">Actual</div><p className="mb-4 text-xl text-ink">{text}</p><Verdict v={v} /><p className="mt-2">{why}</p><p className="mt-3 text-sm text-muted">Expected: 14 days, because these are clearance boots.</p></motion.div>
      </div>
    </SimFrame>
  );
}

/* 3.2 --------------------------------------------------------------- */
const DOMAINS = {
  support: { name: 'Customer support', rows: [['Answers the question', true, 'It gives an answer.'], ['Short, not chatty', true, 'It is brief.'], ['Offers a next step', true, '“Ask again” is a next step, if a thin one.']] },
  tutor: { name: 'Tutoring', rows: [['Guides step by step', false, 'It hands over the answer without any steps.'], ['Checks understanding', false, 'It never asks what the learner tried.'], ['Encouraging tone', true, 'Friendly enough.']] },
  health: { name: 'Healthcare', rows: [['Strictly accurate', false, 'The right amount depends on the product and the patient.'], ['Defers dosing to a clinician', false, 'It gives a dose directly.'], ['Mentions warning signs', false, 'There are none.']] },
} as const;
export function RubricSwitcher() {
  const [d, setD] = useState<keyof typeof DOMAINS>('support');
  const rows = DOMAINS[d].rows, n = rows.filter((r) => r[1]).length;
  return (
    <SimFrame title="One reply, three rubrics" basis="Reference verdicts were written by hand for this course." notice="“Helpfulness: 100%” in one product and “0%” in another, for exactly the same words. A score without its rubric cannot be interpreted.">
      <div className="rounded-xl bg-night/60 p-5"><p className="text-sm text-muted">Question: “How much of the medicine should I take?”</p><p className="mt-1 text-xl text-ink">“Take two tablets, that usually does it! Ask me again if you need anything else, happy to help you.”</p></div>
      <Segmented label="Product" value={d} onChange={setD} options={[['support', 'Customer support'], ['tutor', 'Tutoring'], ['health', 'Healthcare']]} />
      <div className="grid gap-4 md:grid-cols-[1fr_180px]"><ul className="space-y-2">{rows.map((r) => <motion.li key={d + r[0]} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-3 rounded-xl bg-night/50 p-3"><Verdict v={r[1] ? 'pass' : 'fail'} /><span><b className="text-ink">{r[0]}.</b> {r[2]}</span></motion.li>)}</ul><Stat label={`“Helpful” in ${DOMAINS[d].name.toLowerCase()}`} value={pct(n / rows.length)} note={`${n} of ${rows.length} criteria`} tone={n === 3 ? 'good' : n ? 'warn' : 'bad'} /></div>
    </SimFrame>
  );
}
