import type { Module } from '../types';
export const m10: Module = {
  id: 'process', n: 10, title: 'The Complete Evaluation Process', tagline: 'Joining everything into one continuous loop', source: 'Chapter 8',
  objectives: ['Describe both phases of the evaluation lifecycle', 'Run evals automatically on every change', 'Set a release gate that catches regressions'],
  summary: 'The lifecycle has two phases joined in a loop. Before deployment: understand the context, build a focused dataset, implement calibrated metrics. In production: monitor, guard, analyse and feed new failures back. Regression gates keep old problems from returning.',
  lessons: [
    {
      id: 'lifecycle', title: 'The two-phase lifecycle', minutes: 9, origin: 'pdf',
      simple: [
        'Everything so far fits into one continuous loop with two phases.',
        { h: 'Phase 1: Pre-deployment (offline)' },
        { list: ['Understand the business context and constraints with SMEs and product teams', 'Build a focused, high-signal reference dataset', 'Implement deterministic checks and calibrated judges, until you have the confidence to ship'], ordered: true },
        { h: 'Phase 2: Production (online)' },
        { list: ['Deploy with live monitoring and smart log filtering', 'Enforce fast online guardrails against harmful output', 'Run deeper offline analysis on flagged traces', 'Feed new failure modes back into the dataset and the product roadmap'], ordered: true },
        { note: 'analogy', title: 'Running a restaurant', body: 'You plan a menu, taste every dish and train the staff before opening night. After that you watch the dining room, stop bad plates at the pass, review the week and update the menu. Opening night is the middle of the story.' },
      ],
      why: [
        'Teams often do one half well. Those who only prepare are surprised by reality. Those who only monitor keep fixing the same thing. The value is in the **connection** between the two.',
        { note: 'tip', title: 'Where to start on Monday', evidence: 'practice', body: 'Choose one workflow. Write 20 cases with someone who knows the domain. Run them and read every output. You will learn more in that afternoon than from a month of choosing tools.' },
      ],
      visual: { kind: 'loop', centre: 'Continuous loop', caption: 'Phase 1 (teal and violet) flows into Phase 2 (blue and amber) and back', nodes: [
        { label: 'Context', tone: 'violet', detail: 'Phase 1. Business goals, risks and constraints, agreed with SMEs and product.' },
        { label: 'Dataset', tone: 'violet', detail: 'Phase 1. 20 to 50 high-signal cases.' },
        { label: 'Metrics', tone: 'teal', detail: 'Phase 1. Code checks and calibrated judges.' },
        { label: 'Deploy + monitor', tone: 'blue', detail: 'Phase 2. Live signals and log filtering.' },
        { label: 'Guardrails', tone: 'warn', detail: 'Phase 2. Block serious harm in real time.' },
        { label: 'Analyse', tone: 'blue', detail: 'Phase 2. Root causes in flagged traces.' },
      ] },
      example: [
        'One failure, followed all the way round:',
        { steps: [
          { t: 'Monitor', d: 'Retries rise in chats that mention “gift card”.' },
          { t: 'Analyse', d: 'Reading 12 traces shows the assistant applying the card-refund policy to gift cards.' },
          { t: 'Extend the dataset', d: 'Four gift-card cases are added, with expected behaviour agreed by the payments expert.' },
          { t: 'Fix and test', d: 'The prompt gains a gift-card rule. The 4 new cases pass, and none of the 46 old ones break.' },
          { t: 'Release and confirm', d: 'Retries on “gift card” return to normal the following week.' },
        ] },
      ],
      exercise: { sim: 'pipeline', intro: 'Send a batch of test cases through all nine stages of an evaluation pipeline.' },
      check: [
        { id: 'l101a', type: 'match', prompt: 'Which phase does each activity belong to?', pairs: [['Agree constraints with subject experts', 'Pre-deployment'], ['Filter live logs for unusual chats', 'Production'], ['Turn a live failure into a new test case', 'The link between them']], why: 'The third activity is what turns two separate phases into a loop.' },
        { id: 'l101b', type: 'mcq', prompt: 'What comes first in the pre-deployment phase?', options: [['Understanding the context', ''], ['Building an LLM judge', 'A judge needs a rubric, and a rubric needs context.'], ['Choosing a monitoring tool', 'Tools support the process. They come later.'], ['Collecting ten thousand examples', 'Start with 20 to 50 focused cases.']], why: 'Without context you cannot say what expected behaviour is, so nothing that follows has a target.' },
        { id: 'l101c', type: 'tf', prompt: 'The evaluation process ends when the product launches.', answer: false, why: 'Launch begins the second phase. Users, content, models and policies keep changing, so evaluation continues.' },
      ],
      takeaways: ['Two phases, one loop.', 'The link from production failures back to the dataset creates most of the value.', 'Begin small: one workflow, 20 cases, read every output.'],
      refs: ['anth-agents', 'claude-docs'],
    },
    {
      id: 'regression', title: 'Regression tests and release gates', minutes: 10, origin: 'both',
      simple: [
        'A **regression** is something that used to work and now does not. In AI products they are common, because one prompt change can affect every behaviour at once.',
        'A **regression suite** is a set of cases your system already handles, run again after every change. A **release gate** is the rule that decides whether the change may ship.',
        { note: 'analogy', title: 'Tightening a wheel', body: 'Tighten one spoke on a bicycle wheel and others go slack. You spin the whole wheel after each adjustment, not just the spoke you touched.' },
      ],
      why: [
        'Look at what sits behind a score. If version B fixes 5 cases and breaks 4, the total rises by one. The average says “slightly better”, and four groups of users would disagree.',
        { note: 'tip', title: 'Two suites, two goals', evidence: 'practice', body: '**Capability evals** contain hard cases you cannot do yet, so a low score is expected. **Regression evals** contain what already works and should pass nearly 100% of the time. When a capability case becomes reliable, move it to the regression suite {{anth-agents}}.' },
        { h: 'Making runs reproducible' },
        { list: ['Record the version of everything: model, prompt, tools, dataset, rubric and judge.', 'Run each case several times if outputs vary, and store every result.', 'Never change the judge and the product in the same comparison.', 'Keep your cases and graders in files you own. Hosted tools can be withdrawn: OpenAI announced that its Evals platform would close on 30 November 2026 {{openai-migrate}}.'] },
      ],
      visual: { kind: 'flow', caption: 'Evals inside a release pipeline (CI/CD)', nodes: [
        { label: 'Change', tone: 'violet', detail: 'A new prompt, model, tool or document.' },
        { label: 'Unit tests', tone: 'blue', detail: 'Ordinary software tests. Seconds.' },
        { label: 'Fast evals', tone: 'cyan', detail: 'Code checks on the core cases. A minute or two, on every change.' },
        { label: 'Full evals', tone: 'teal', detail: 'Judges on all cases, before merging or every night.' },
        { label: 'Gate', tone: 'warn', detail: 'No critical failures, and the overall score holds.' },
        { label: 'Canary', tone: 'good', detail: 'A small share of traffic, watched closely.' },
      ] },
      example: [
        'A gate written as plain rules:',
        { code: `release_gate:
  critical_cases:   100% pass      # safety, payments, privacy
  regression_suite: >= 97% pass    # each new failure is read by a person
  overall_quality:  not lower than current version (paired comparison)
  p95_latency:      <= 4 seconds
  cost_per_reply:   <= $0.02`, caption: 'Illustrative numbers. Set yours according to risk. A joke generator and a pharmacy assistant should not share a gate.' },
        { note: 'nuance', title: 'Why not demand 100% everywhere?', body: 'Outputs vary, so a strict 100% on hundreds of cases will sometimes fail by chance. Demand it for a small critical set, and repeat those cases to be sure. Use a high threshold plus human reading for the rest.' },
      ],
      exercise: { sim: 'regression', intro: 'Compare two versions case by case, set your own gate, and decide whether to ship.' },
      check: [
        { id: 'l102a', type: 'scenario', scenario: 'Version B scores 88% against 86% for version A. It fixes 7 cases and breaks 5. Two of the broken cases are payment errors.', prompt: 'Should it ship?', options: [['No, critical payment cases have regressed', ''], ['Yes, the overall score has gone up', 'The total hides two serious new failures.'], ['Yes, more cases were fixed than broken', 'A payment error can outweigh several small fixes.'], ['No, because every change must score a full 100%', 'That is not realistic. The reason to stop is the critical failures.']], why: 'A gate should treat critical cases separately from the average. Fix the payment errors, then re-run.' },
        { id: 'l102b', type: 'mcq', prompt: 'Your regression suite usually passes at 98%, and today it is at 85%. The product did not change, but the judge model was updated. What is most likely?', options: [['The judge became stricter', ''], ['The product suddenly got worse', 'Nothing in the product changed.'], ['Users have changed their behaviour', 'The suite uses fixed cases, so users have no effect on it.'], ['The dataset has worn out from overuse', 'Datasets can go stale, but not in one day.']], why: 'When only the measuring tool changes, suspect the measuring tool. This is why you version judges and change one thing at a time.' },
        { id: 'l102c', type: 'spot', prompt: 'Which line in this process is a mistake?', lines: ['Store the prompt, model and dataset version with each run.', 'Change the judge and the prompt together to save time.', 'Read every new failure before approving a release.', 'Run critical cases several times.'], wrong: 1, why: 'If both change at once you cannot tell which one moved the score.' },
      ],
      takeaways: ['Run a regression suite on every change, including content and model updates.', 'Compare case by case. An average can hide new failures.', 'Gate critical cases separately, and version everything.'],
      refs: ['anth-agents', 'openai-migrate', 'canary', 'promptfoo'],
    },
  ],
};
