import { Link } from 'react-router-dom';
import { Sim } from '../components/sims/registry';
import { PageHead } from '../components/ui/kit';
import { useTitle } from '../components/ui/useTitle';
export default function PipelinePage() {
  useTitle('Eval pipeline');
  return <><PageHead title="The evaluation pipeline" lead="Watch one evaluation run from start to finish. At each stage you see the real data being passed along, and the mistake people most often make there." /><Sim id="pipeline" /><p className="mt-8 max-w-read">The final stage links back to the first: production failures become new cases in the dataset. Learn how the full cycle works in <Link className="link" to="/learn/process/lifecycle">the two-phase lifecycle</Link>, and how to run it on every change in <Link className="link" to="/learn/process/regression">regression tests and release gates</Link>.</p></>;
}
