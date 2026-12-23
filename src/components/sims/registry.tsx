import { lazy, Suspense, type ComponentType } from 'react';

/** Maps the exercise ids used in lesson content to components. Each group is loaded only when needed. */
const pick = <T,>(load: () => Promise<T>, k: keyof T) => lazy(async () => ({ default: (await load())[k] as ComponentType }));
const basics = () => import('./basics'), data = () => import('./data'), judging = () => import('./judging'), systems = () => import('./systems');
const Sort = lazy(async () => ({ default: (await basics()).SortExercise }));

const sims: Record<string, ComponentType> = {
  nondeterminism: pick(basics, 'NonDeterminism'), expectation: pick(basics, 'ExpectationTable'), benchmark: pick(basics, 'BenchmarkChoice'), context: pick(basics, 'ContextLab'), rubric: pick(basics, 'RubricSwitcher'),
  dataset: pick(data, 'DatasetPicker'), errors: pick(data, 'ErrorAnalysis'), reference: pick(data, 'ReferenceLab'), hallucination: pick(data, 'HallucinationSpotter'), completeness: pick(data, 'CompletenessLab'),
  compare: pick(judging, 'CompareLab'), judge: pick(judging, 'JudgeLab'), threshold: pick(judging, 'ThresholdLab'), confidence: pick(judging, 'ConfidenceLab'), confusion: pick(judging, 'ConfusionEditor'), kappa: pick(judging, 'KappaLab'),
  logs: pick(systems, 'LogFilter'), guardrail: pick(systems, 'GuardrailLab'), rag: pick(systems, 'RagLab'), agent: pick(systems, 'AgentLab'), injection: pick(systems, 'InjectionLab'), fairness: pick(systems, 'FairnessLab'), regression: pick(systems, 'RegressionLab'), trace: pick(systems, 'TraceLab'), experiment: pick(systems, 'ExperimentLab'), latency: pick(systems, 'LatencyCost'),
  pipeline: pick(() => import('./Pipeline'), 'PipelineSim'),
};
export const SORT_IDS = ['sort-hierarchy', 'sort-roles', 'sort-methods', 'sort-online', 'myths'];
export const simIds = [...Object.keys(sims), ...SORT_IDS];

export function Sim({ id }: { id: string }) {
  const S = sims[id];
  return <Suspense fallback={<div className="panel p-8 text-muted">Loading exercise…</div>}>{S ? <S /> : <Sort key={id} id={id} />}</Suspense>;
}
