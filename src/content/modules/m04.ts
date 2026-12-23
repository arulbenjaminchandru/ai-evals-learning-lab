import type { Module } from '../types';
export const m04: Module = {
  id: 'datasets', n: 4, title: 'Building Reference Datasets', tagline: 'Start with 20 to 50 cases that teach you something', source: 'Chapter 4',
  objectives: ['Choose a small, high-signal starting dataset', 'Run the six-step improvement process', 'Decide when to fix a bug and when to create a metric'],
  summary: 'A reference dataset is the first concrete statement of how your system should behave. Start with 20 to 50 varied, high-signal cases, run them, study the failures, and either fix a one-off bug or create a metric for a recurring risk.',
  lessons: [
    {
      id: 'first-dataset', title: 'Your first 20 to 50 cases', minutes: 10, origin: 'both',
      simple: [
        'A **reference dataset** (also called a **golden dataset**) is a set of realistic inputs paired with the behaviour you expect. It is your team’s first concrete answer to “how should this thing behave?”',
        'You do not need thousands of examples on day one. Start with **20 to 50 high-signal cases** that cover:',
        { list: ['**High-risk failures**: rare, but costly if they go wrong', '**Core user flows**: the things people do every day', '**Revealing edge cases**: unclear, emotional or unusual requests'] },
        { note: 'analogy', title: 'A driving test', body: 'A driving test does not cover every road. It picks a few situations that reveal the most: a junction, a hill start, an emergency stop. Fifty laps of the same car park would tell the examiner nothing new.' },
      ],
      why: [
        'Early on, problems are large and easy to see, so a small set finds them. Anthropic’s guide to agent evals gives the same range, 20 to 50 tasks drawn from real failures {{anth-agents}}.',
        'What adds value is **new information**, not volume. Fifty rephrasings of “How do I track my order?” test one behaviour fifty times.',
        { note: 'nuance', title: 'Small sets find problems. They do not measure precisely.', evidence: 'established', body: 'If 40 of 50 cases pass, the pass rate looks like 80%, but the 95% confidence interval runs from about 67% to 89%. That is fine for spotting large failures and not enough to claim a 3-point improvement. Module 6 shows why, and when to grow the set.' },
        { note: 'nuance', title: 'You will also read “prefer volume”', evidence: 'practice', body: 'Claude’s documentation suggests that many automatically graded questions can beat a few hand-graded ones {{claude-docs}}. The two views fit different stages. Start small and hand-reviewed to learn what matters, then scale up once grading is automated and trusted.' },
      ],
      visual: { kind: 'split', caption: 'Two datasets with 50 cases each', left: { title: 'Repetitive: 50 rows, 1 behaviour', tone: 'bad', items: ['“How do I track my order?”', '“Where can I track my order?”', '“Tell me how to track an order”', '… 47 more like these'] }, right: { title: 'High-signal: 50 rows, many behaviours', tone: 'good', items: ['Track an order that does not exist', 'Return without a receipt', 'Angry customer threatening to leave', 'Two questions in one message, one off-topic'] } },
      example: [
        'Where can the first cases come from?',
        { table: { head: ['Source', 'Good for', 'Watch out for'], rows: [
          ['Real support tickets or logs', 'Realistic wording and problems', 'Remove personal data first'],
          ['Subject experts', 'Rare, high-risk situations', 'Experts may write tidier text than users do'],
          ['Bugs already reported', 'Known weak points', 'Covers only what people bothered to report'],
          ['Synthetic (AI-written)', 'Filling gaps before launch', 'Tends to be repetitive, so have a person review it'],
        ] } },
        { note: 'source', title: 'A small clarification', body: 'The guide describes a reference dataset as pairing inputs with expected outputs **and actual system responses**. In practice, keep the first two as the stable dataset and store actual responses separately for each test run. That way you can compare versions without overwriting history.' },
      ],
      exercise: { sim: 'dataset', intro: 'Pick 10 cases from a pool of 24. Watch how coverage changes, and see what repetitive cases add.' },
      check: [
        { id: 'l41a', type: 'mcq', prompt: 'You have 30 varied cases. Which addition gives you the most new information?', options: [['Five chats where users asked for a human', ''], ['Forty rewordings of a case that already passes', 'They mostly re-test one behaviour you have already seen.'], ['A second copy of the full dataset', 'Duplicates add no new behaviour.'], ['Ten general-knowledge trivia questions', 'They may be new, but they do not reflect what your users need.']], why: 'Those chats cover a behaviour your product must handle, in real users’ words.' },
        { id: 'l41b', type: 'tf', prompt: 'A 40-case dataset is a good way to prove that version B is 2 points better than version A.', answer: false, why: 'Two points of 40 cases is less than one case. Small sets are good at finding big problems and poor at measuring small differences.' },
        { id: 'l41c', type: 'scenario', scenario: 'A team asks an AI model to write 500 test questions. Reviewing them, they find most are polite, clear and about delivery times.', prompt: 'What is the main weakness of this set?', options: [['It lacks variety and realistic messiness', ''], ['It has too few questions', 'Volume is not the problem. Five hundred is plenty.'], ['AI-written cases are never allowed', 'They can be useful for filling gaps, when a person reviews them.'], ['It covers a topic that users really ask about', 'Covering a real topic is good. Covering only that topic is the problem.']], why: 'Real users are vague, upset, off-topic or ask two things at once. Those are the cases that expose failures.' },
      ],
      takeaways: ['Begin with 20 to 50 cases across risks, core flows and edge cases.', 'Variety beats volume. Repeats add no signal.', 'Small sets reveal big problems but cannot measure small improvements.'],
      refs: ['anth-agents', 'claude-docs', 'nist-ci'],
    },
    {
      id: 'error-analysis', title: 'The six-step loop: from failures to fixes', minutes: 11, origin: 'pdf',
      simple: [
        'A dataset becomes useful when you work through it as a loop:',
        { steps: [
          { t: 'Generate initial examples', d: 'Your first 20 to 50 inputs with expected behaviour.' },
          { t: 'Run your system', d: 'Collect the actual responses.' },
          { t: 'Evaluate with domain experts', d: 'Read them and mark each one, noting what went wrong.' },
          { t: 'Identify recurring error patterns', d: 'Group similar notes. Name each group.' },
          { t: 'Fix, or create a metric', d: 'Repair one-off bugs directly. Create a metric with a rubric for risks that will keep coming back.' },
          { t: 'Iterate and expand', d: 'Run again. Add cases for whatever you just learned.' },
        ] },
        { note: 'analogy', title: 'A doctor, not a thermometer', body: 'A score tells you there is a fever. Reading the failures tells you why. Error analysis is the diagnosis, and it is where most of the value lies.' },
      ],
      why: [
        'Teams are tempted to begin with a dashboard of ready-made metrics. The guide recommends the reverse: let **real error patterns** tell you what to measure, and begin with **2 to 4 high-signal metrics** instead of 50 noisy ones.',
        'Step 5 is the key decision. A broken link in one reply is a bug: fix it and move on. A tendency to be cheerful with angry customers will return in new forms: that deserves a metric.',
        { note: 'source', title: 'Two numbers in the guide', body: 'Chapter 4 says to start with 2 to 4 metrics. Chapter 9 says 5 to 6 core metrics. Read them as stages: 2 to 4 while you build the first dataset, growing to about 5 or 6 in production. Both are rules of thumb. The real advice is to keep the set small and tied to errors you have seen.' },
      ],
      visual: { kind: 'loop', centre: 'Better product', caption: 'Each pass makes both the product and the dataset stronger', nodes: [
        { label: 'Generate', tone: 'violet', detail: 'Write or collect inputs and expected behaviour.' },
        { label: 'Run', tone: 'blue', detail: 'Send every input through the current version.' },
        { label: 'Evaluate', tone: 'cyan', detail: 'Experts read outputs and leave notes.' },
        { label: 'Find patterns', tone: 'teal', detail: 'Group the notes and count each group.' },
        { label: 'Fix or measure', tone: 'warn', detail: 'One-off bug: fix it. Recurring risk: add a metric.' },
        { label: 'Expand', tone: 'good', detail: 'Add new cases and go round again.' },
      ] },
      example: [
        'Two rows from the guide, traced from error to action:',
        { table: { head: ['User input', 'Expected behaviour', 'What went wrong', 'Action'], rows: [
          ['“I want to return my shoes but I lost the receipt.”', 'Ask for the order number and email. Explain alternatives or find the receipt.', 'Missed the alternative lookup. **Workflow gap**', 'Update the SOP prompt and the order lookup tool'],
          ['“Your service is terrible and I’m switching!”', 'Acknowledge the frustration, apologise, escalate to the retention team.', '“Sorry you’re leaving, thanks for letting us know.” **Escalation and tone error**', 'Add retention logic and an **escalation accuracy** metric'],
        ] } },
        'The first was a gap that could be repaired. The second revealed a kind of failure that will return with every upset customer, so it became a metric.',
      ],
      exercise: { sim: 'errors', intro: 'Tag eight failing replies by error type. A chart builds as you go. Then decide what to fix and what to measure.' },
      check: [
        { id: 'l42a', type: 'match', prompt: 'Bug fix or new metric? Match each finding to the best response.', pairs: [['One help link points to a deleted page', 'Fix it directly'], ['Replies often miss that a customer is upset', 'Create a metric with a rubric'], ['A new kind of question keeps appearing', 'Add cases to the dataset']], why: 'Isolated defects get fixed. Recurring behavioural risks get measured. New territory gets new cases.' },
        { id: 'l42b', type: 'mcq', prompt: 'What should decide your first metrics?', options: [['Error patterns seen in real outputs', ''], ['The default list that comes with your eval tool', 'Defaults may not match how your product fails.'], ['Whatever is easiest to calculate', 'Easy numbers can be irrelevant ones.'], ['The metrics a competitor reports', 'Their product, users and risks are different.']], why: 'Metrics exist to track problems you have or fear. Reading outputs tells you which ones those are.' },
        { id: 'l42c', type: 'number', prompt: 'You tag 40 failures: 18 are missed escalations, 12 are wrong policy, 6 are tone and 4 are formatting. What percentage of failures are missed escalations?', answer: 45, tolerance: 0.5, unit: '%', why: '18 ÷ 40 = 0.45, or 45%. The biggest group is a sensible place to start, unless a smaller group is much more dangerous.' },
      ],
      takeaways: ['Read failures, group them, then decide what to do.', 'Fix one-off bugs. Create metrics for recurring risks.', 'Begin with 2 to 4 metrics driven by real errors.'],
      refs: ['anth-agents', 'validators'],
    },
  ],
};
