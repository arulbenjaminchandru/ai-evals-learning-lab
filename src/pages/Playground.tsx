import { useParams } from 'react-router-dom';
import { Sim } from '../components/sims/registry';
import { PageHead } from '../components/ui/kit';
import { Tabs } from '../components/ui/Tabs';
import { useTitle } from '../components/ui/useTitle';
const T: [string, string][] = [['compare', 'Compare replies'], ['judge', 'Human against judge'], ['reference', 'Reference checks'], ['hallucination', 'Spot hallucinations'], ['threshold', 'Thresholds'], ['nondeterminism', 'Repeated runs'], ['rag', 'RAG system'], ['agent', 'Agent grading'], ['injection', 'Prompt injection'], ['guardrail', 'Guardrails'], ['logs', 'Log filtering'], ['fairness', 'Fairness slices'], ['regression', 'Release gate'], ['experiment', 'Experiments'], ['trace', 'Trace reader']];
export default function Playground() {
  const { id } = useParams(), cur = T.some((t) => t[0] === id) ? id! : 'compare'; useTitle('Playground');
  return <><PageHead title="Evals playground" lead="Fifteen experiments you can run without an API key. Each one says at the top whether its results are simulated or calculated for real." /><Tabs base="/playground" items={T} current={cur} label="Experiments" /><Sim key={cur} id={cur} /></>;
}
