import type { Module } from '../types';
export const m11: Module = {
  id: 'misconceptions', n: 11, title: 'Common Misconceptions', tagline: 'Nine myths that stall teams, and what to do instead', source: 'Chapter 9',
  objectives: ['Recognise nine common myths about evals', 'Replace each one with a workable practice', 'Explain when a “myth” contains some truth'],
  summary: 'Most myths come from expecting evals to behave like traditional tests: complete, automatic and finished. Good practice is collaborative, focused, and continuous.',
  lessons: [
    {
      id: 'myths', title: 'Nine myths about evals', minutes: 12, origin: 'pdf',
      simple: [
        'The guide groups the myths by the stage at which they cause trouble.',
        { table: { head: ['Stage', 'Myth', 'Better practice'], rows: [
          ['Foundations', 'Model benchmarks are enough', 'Evaluate your own product, with its data and rules'],
          ['Foundations', 'Engineers alone can write evals', 'Involve subject experts and product managers throughout'],
          ['Foundations', 'Evals are a one-time setup', 'Keep going as the product evolves'],
          ['Before launch', 'We need 98 to 99% coverage before shipping', 'Ship when key thresholds pass, then iterate quickly'],
          ['Before launch', 'Code metrics are too simple', 'Use code checks wherever they can decide the matter'],
          ['Before launch', 'Build one “super judge” for everything', 'Build focused judges with one aspect each'],
          ['Production', 'Every single trace must be evaluated', 'Filter logs and flag the important ones'],
          ['Production', 'We need dozens of metrics', 'Start with 5 or 6 core metrics'],
          ['Production', 'Online evals are always better than offline', 'Combine light online guardrails with deep offline analysis'],
        ] } },
        { note: 'analogy', title: 'Getting fit', body: 'You do not wait for the perfect plan, buy every machine and train once. You start with a few basics, do them regularly, and adjust as you learn. Evals work the same way.' },
      ],
      why: [
        'Myths cost real time. “We need full coverage” delays launches for months. “One judge for everything” gives a number nobody can act on. “Dozens of metrics” produces a dashboard nobody reads.',
        { h: 'Where the myths contain some truth' },
        { list: [
          '**Coverage.** Shipping before 99% coverage does not mean shipping with known critical failures. Safety, payments and privacy still deserve a strict gate.',
          '**Evaluating every trace.** Cheap code checks *should* run on every trace. It is the expensive ones that need selection.',
          '**Number of metrics.** “5 or 6” is guidance, not a law. A regulated product may need more. Each one should lead to a decision.',
        ] },
      ],
      visual: { kind: 'split', caption: 'The shift in mindset behind all nine', left: { title: 'Myth mindset', tone: 'bad', items: ['Evals are a test you pass once', 'More metrics mean more control', 'One owner, one judge, one score', 'Wait until it is perfect'] }, right: { title: 'Working mindset', tone: 'good', items: ['Evals are a habit you keep', 'A few metrics that change decisions', 'Shared ownership, focused judges', 'Ship at your threshold, then learn'] } },
      example: [
        'A team has spent four months on evals and has not launched. They have 53 metrics, one judge giving an “overall quality” score, and a rule that coverage must reach 99%.',
        { steps: [
          { t: 'Cut the metrics', d: 'Read 40 failures. Three patterns explain most of them. Keep those three metrics plus latency and cost.' },
          { t: 'Split the judge', d: 'Replace the overall score with three pass/fail judges, each calibrated on 60 human labels.' },
          { t: 'Replace the coverage rule', d: 'Gate on 15 critical cases at 100% and the rest at an agreed threshold.' },
          { t: 'Launch small', d: 'Release to 5% of users with guardrails, and learn from real traffic.' },
        ] },
      ],
      exercise: { sim: 'myths', intro: 'Fourteen statements from real-sounding meetings. Decide which are myths and which are good practice.' },
      check: [
        { id: 'l111a', type: 'mcq', prompt: 'A judge returns one “quality” score covering accuracy, tone, policy and length. What is the main problem?', options: [['A drop does not show you what to fix', ''], ['It costs too little to be taken seriously', 'Cost is not the issue, and being cheap would be an advantage.'], ['Judges are not able to measure tone', 'They can, with a clear rubric and calibration.'], ['Scores should always be from 1 to 10', 'The scale does not matter here. Mixing four qualities does.']], why: 'Focused judges make failures diagnosable, and each can be calibrated separately.' },
        { id: 'l111b', type: 'scenario', scenario: 'Key thresholds pass, critical cases are at 100%, and guardrails are in place. A colleague wants to delay launch until the test set covers 99% of possible questions.', prompt: 'What is the best reply?', options: [['Inputs are unbounded, so launch carefully', ''], ['Agreed, we must wait until we have 99% coverage', 'With open-ended inputs you cannot even define 99%, so you would wait forever.'], ['Let’s launch and stop evaluating after that', 'Production is where evaluation reveals the unexpected.'], ['Let’s delete the harder cases to raise coverage', 'That changes the number and not the risk.']], why: 'You cannot list everything people might say. Meet the thresholds for known risks, limit exposure, and let production teach you the rest.' },
        { id: 'l111c', type: 'tf', prompt: 'Code-based checks are only useful for beginners. Mature teams replace them with LLM judges.', answer: false, why: 'Mature teams keep code checks everywhere a rule can decide, because they are fast, cheap and consistent. Judges are added for what code cannot do.' },
      ],
      takeaways: ['Evals are continuous, shared and focused.', 'Ship at clear thresholds. Perfect coverage does not exist for open-ended inputs.', 'Few metrics, single-purpose judges, and both online and offline evaluation.'],
      refs: ['anth-agents', 'openai-bp', 'claude-docs'],
    },
  ],
};
