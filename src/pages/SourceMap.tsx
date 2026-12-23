import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DataTable } from '../components/ui/Blocks';
import { EvidenceTag, PageHead } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
import { contentMap, corrections, enrichment } from '../content/contentMap';
import { lessonByKey } from '../content/modules';
import { BRAND } from '../brand';
import { useProgress } from '../state/progress';
const L = ({ k }: { k: string }) => <Link className="link" to={`/learn/${k}`}>{lessonByKey[k].label} {lessonByKey[k].lesson.title}</Link>;
export default function SourceMap() {
  useTitle('About this course'); const { reset } = useProgress(), [ask, setAsk] = useState(false), [done, setDone] = useState(false);
  return (
    <div className="space-y-12"><PageHead title="About this course" lead="Built from a five-page guide to the course “AI Evals for Everyone”, with nine chapters and a hands-on demonstration. Here is what came from the guide, what we added, and what we clarified." />
      <section><h2 className="mb-2 text-2xl font-bold">Who made it</h2><p className="max-w-read">{BRAND.name} built this interactive version. The syllabus comes from <a className="link" href={BRAND.source.url} target="_blank" rel="noreferrer">{BRAND.source.title}</a>, a free course by {BRAND.source.authors}, used under the MIT licence. They are not affiliated with {BRAND.name} and have not endorsed this version.</p></section>
      <section><h2 className="mb-2 text-2xl font-bold">What you can expect to learn</h2><p className="max-w-read">After this course you should be able to explain AI evals, build a first dataset, choose and calibrate metrics, read results critically and plan monitoring. It is a strong foundation, not complete mastery. Judgement comes from running evals on real products, and topics such as advanced statistics, large-scale red teaming and training-time evaluation are beyond its scope.</p></section>
      <section><h2 className="mb-4 text-2xl font-bold">How claims are labelled</h2><ul className="space-y-2">{([['established', 'Widely accepted facts, definitions and formulas'], ['practice', 'Common professional guidance. Reasonable people may do it differently'], ['research', 'Reported in published research. It may not hold for every model or task'], ['illustrative', 'Invented for teaching. Never evidence about a real product']] as const).map(([e, t]) => <li key={e} className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="w-40"><EvidenceTag e={e} /></span>{t}</li>)}</ul></section>
      <section><h2 className="mb-4 text-2xl font-bold">Where each guide topic is taught</h2><div className="space-y-3">{contentMap.map((c) => <details key={c.chapter} className="panel" open={c.chapter.startsWith('Chapter 1:')}><summary className="cursor-pointer p-4 font-display text-lg font-semibold text-ink">{c.chapter}</summary><ul className="space-y-3 border-t border-edge/60 p-4">{c.topics.map(([t, k]) => <li key={t} className="grid gap-x-6 gap-y-0.5 sm:grid-cols-2"><span className="text-ink">{t}</span><L k={k} /></li>)}</ul></details>)}</div></section>
      <section><h2 className="mb-4 text-2xl font-bold">Topics we added, and why</h2><ul className="divide-y divide-edge/60">{enrichment.map(([t, k, w]) => <li key={t} className="grid gap-x-6 gap-y-0.5 py-3 md:grid-cols-3"><b className="text-ink">{t}</b><span>{w}</span><L k={k} /></li>)}</ul></section>
      <section><h2 className="mb-4 text-2xl font-bold">Points we clarified</h2><DataTable head={['Topic', 'In the guide', 'In this course']} rows={corrections} /></section>
      <section><h2 className="mb-2 text-2xl font-bold">Your data</h2><p className="mb-4 max-w-read">Your progress, name and scores stay in this browser’s local storage. Nothing is sent anywhere. Clearing your browser data removes them.</p>
        {done ? <p className="text-good" role="status">Progress cleared.</p> : !ask ? <button className="btn btn-quiet" onClick={() => setAsk(true)}>Reset all progress</button> : <div className="max-w-xl rounded-xl bg-bad/10 p-4"><p className="mb-3 text-ink">This deletes your completed lessons, answers, assessment results and name. You can’t undo it.</p><div className="flex gap-3"><button className="btn bg-bad text-night" onClick={() => { reset(); sessionStorage.removeItem('ai-evals-lab:draft'); setDone(true); }}>Delete my progress</button><button className="btn btn-quiet" onClick={() => setAsk(false)}>Keep it</button></div></div>}</section></div>
  );
}
