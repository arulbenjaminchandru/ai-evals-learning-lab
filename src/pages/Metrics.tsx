import { useParams } from 'react-router-dom';
import { Sim } from '../components/sims/registry';
import { DataTable } from '../components/ui/Blocks';
import { PageHead } from '../components/ui/kit';
import { Tabs } from '../components/ui/Tabs';
import { useTitle } from '../components/ui/useTitle';
const T: [string, string][] = [['confusion', 'Precision, recall, F1'], ['threshold', 'Thresholds'], ['confidence', 'Pass rate and uncertainty'], ['kappa', 'Human and judge agreement'], ['latency', 'Latency and cost']];
export default function Metrics() {
  const { id } = useParams(), cur = T.some((t) => t[0] === id) ? id! : 'confusion'; useTitle('Metrics lab');
  return (
    <><PageHead title="Metrics lab" lead="Every number here is recalculated from the standard formula as you change the inputs." /><Tabs base="/metrics" items={T} current={cur} label="Metrics" /><Sim key={cur} id={cur} />
      <h2 className="mb-4 mt-12 text-2xl font-bold">Choosing a metric</h2>
      <DataTable head={['Metric', 'Use it when', 'It misleads when']} rows={[
        ['Accuracy', 'Good and bad cases are roughly balanced, and both errors cost about the same', 'Failures are rare. Doing nothing can score 99%'], ['Precision', 'False alarms are expensive: paging people, or blocking users', 'Used alone. Flagging one obvious case gives 100%'], ['Recall', 'Misses are dangerous: safety, medical, fraud', 'Used alone. Flagging everything gives 100%'], ['F1', 'You need one number, and both errors matter equally', 'One error costs far more than the other, or true negatives matter'],
        ['Pass rate', 'Tracking one clear pass/fail rubric over time', 'Reported without the number of cases, or with a changed rubric or dataset'], ['p95 latency', 'Checking what slow experiences feel like', 'Based on few requests. The tail needs plenty of data'], ['Cost per evaluation', 'Deciding how much traffic to judge', 'It leaves out human time spent reviewing results'], ['Cohen’s kappa', 'Comparing two raters when classes are unbalanced', 'Almost all cases fall in one class. Kappa can then be low and unstable even when raters agree'],
      ]} /></>
  );
}
