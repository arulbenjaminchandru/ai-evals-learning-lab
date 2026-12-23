import type { Module } from '../types';
export const m02: Module = {
  id: 'model-vs-product', n: 2, title: 'Model vs. Product Evaluations', tagline: 'A top leaderboard score does not mean your product works', source: 'Chapter 2',
  objectives: ['Distinguish model evaluations from product evaluations', 'Use public benchmarks as a filter, and know their limits', 'Apply the four-level evaluation hierarchy'],
  summary: 'Model evals ask how capable a model is under standard conditions. Product evals ask whether your complete system behaves acceptably for your users. Use the first to shortlist candidates and put most of your effort into the second.',
  lessons: [
    {
      id: 'benchmarks', title: 'Model evals, public benchmarks and leaderboards', minutes: 10, origin: 'both',
      simple: [
        'A **model evaluation** asks: how capable is this model compared with others? It uses the same test for every model, under the same conditions, so the results can be compared.',
        { table: { head: ['Public benchmark', 'What it measures', 'How it scores'], rows: [
          ['MMLU', 'Academic knowledge across 57 subjects {{mmlu}}', 'Multiple choice, checked against an answer key'],
          ['HumanEval', 'Writing short Python functions {{humaneval}}', 'Runs unit tests on the generated code'],
          ['LMArena (now Arena)', 'Which of two answers people prefer {{arena}}', 'Human votes turned into a ranking'],
        ] } },
        { note: 'analogy', title: 'Hiring from exam results', body: 'Exam grades help you shortlist job applicants. They do not tell you who will handle your angriest customer well. For that you need a work trial, using your own tasks.' },
      ],
      why: [
        'Dozens of models are available and you cannot trial them all. Public benchmarks are a cheap first filter. The guide suggests using them to pick the top four or five candidates, then stopping.',
        'They also have real limits that a headline score hides:',
        { list: ['**Contamination.** Test questions can leak into training data. One study wrote fresh maths questions to check for this and found signs of overfitting in several models {{gsm1k}}.', '**Errors.** Answer keys can be wrong. Researchers re-checked MMLU and found mistakes in its ground truth {{mmlu-redux}}.', '**Saturation.** When most models score near the top, the test no longer separates them.', '**Leaderboard effects.** Submission practices can distort rankings {{illusion}}.'] },
        { note: 'caution', title: 'Benchmarks age: a 2026 example', evidence: 'research', body: 'In February 2026 OpenAI stopped using SWE-bench Verified, a popular coding benchmark. It cited contamination, and flawed tests that rejected correct solutions {{swe-retire}}. In July it withdrew its suggested replacement after estimating that about 30% of those tasks were broken {{swe-pro}}. Always ask when a benchmark was last checked.' },
      ],
      visual: { kind: 'flow', caption: 'A public benchmark is a filter at the start, not the decision at the end', nodes: [
        { label: 'All models', tone: 'violet', detail: 'Far too many to test by hand.' },
        { label: 'Hard limits', tone: 'blue', detail: 'Remove models that miss your requirements on price, privacy, region or supported inputs.' },
        { label: 'Public benchmarks', tone: 'blue', detail: 'Keep the four or five strongest on capabilities close to your task.' },
        { label: 'Your product eval', tone: 'cyan', detail: 'Run the shortlist inside your real system, on your own cases.' },
        { label: 'Choice', tone: 'good', detail: 'Pick using product quality, latency and cost together.' },
      ] },
      example: [
        'A bank compares three hypothetical models for its support assistant.',
        { table: { caption: 'Illustrative figures, invented for this example.', head: ['Model', 'Public knowledge score', 'Follows the bank’s policies', 'Escalates correctly'], rows: [['Model A', '91%', '74%', '61%'], ['Model B', '88%', '93%', '90%'], ['Model C', '85%', '86%', '88%']] } },
        'Model A wins the leaderboard and would be the worst choice. It knows a lot, but it does not follow this bank’s rules or notice when a customer needs a person.',
      ],
      exercise: { sim: 'benchmark', intro: 'Pick a model using the leaderboard, then reveal how each one performs on a product eval. See how the ranking changes with your priorities.' },
      check: [
        { id: 'l21a', type: 'mcq', prompt: 'What is the best use of a public leaderboard when building a product?', options: [['Narrowing many models to a few candidates', ''], ['Proving that the product is ready for its launch', 'A leaderboard has never seen your prompts, tools, data or policies.'], ['Setting the pass mark for your own eval', 'Your pass mark should come from the risk and needs of your use case.'], ['Replacing your own test cases', 'Public tests cannot cover your domain or your rules.']], why: 'Leaderboards compare general capability cheaply. The final choice needs evidence from your own system.' },
        { id: 'l21b', type: 'match', prompt: 'Match each problem to its description.', pairs: [['Contamination', 'Test items appeared in the training data'], ['Saturation', 'Almost every model scores near the top'], ['Label errors', 'The answer key itself is wrong']], why: 'Each one makes a score say less about real ability, but the fixes differ: fresh questions, harder questions, or a corrected key.' },
        { id: 'l21c', type: 'tf', prompt: 'If a well-known benchmark is still widely quoted, you can assume its questions and answers are valid.', answer: false, why: 'Popular benchmarks have been found to contain errors and contaminated items years after release. Popularity is not a quality check.' },
      ],
      takeaways: ['Model evals compare general capability under standard conditions.', 'Use public benchmarks to shortlist, not to decide.', 'Benchmarks can be contaminated, wrong or saturated, so check their age and known issues.'],
      refs: ['mmlu', 'humaneval', 'arena', 'gsm1k', 'mmlu-redux', 'illusion', 'swe-retire', 'swe-pro'],
    },
    {
      id: 'product-evals', title: 'Product evals and the four-level hierarchy', minutes: 9, origin: 'pdf',
      simple: [
        'A **product evaluation** asks a different question: does our whole system behave acceptably, for our use case and our users? The system includes the model, prompts, tools, knowledge base and business rules.',
        { table: { head: ['Dimension', 'Model evaluation', 'Product evaluation'], rows: [
          ['Main question', 'How capable is this model compared with others?', 'Does our system behave acceptably for our users?'],
          ['Scope', 'General reasoning, coding and recall', 'Model + tools + knowledge + business rules'],
          ['Examples', 'MMLU, HumanEval, LMArena', 'Policy compliance, escalation accuracy, contract risk'],
          ['Your focus', 'A quick filter', 'Where most of your effort goes'],
        ] } },
        { note: 'analogy', title: 'An engine and a car', body: 'A model eval tests the engine on a stand. A product eval drives the finished car on your roads, in your weather, with your passengers. A powerful engine cannot make up for poor brakes.' },
      ],
      why: [
        'Real businesses bring messy data, unusual vocabulary, a brand voice and strict risk limits. A support assistant that scores well on general helpfulness can still miss a customer’s frustration or break a company escalation policy.',
        'Mistaking a high general score for a working product is the **benchmark illusion**. The four-level hierarchy avoids it by treating each level as a gate to the next, with the most work at the last level.',
        { note: 'nuance', title: 'Research adds a middle view', evidence: 'practice', body: 'Teams also run **component evals**, such as testing retrieval alone. These help to find *where* a system fails. The end-to-end product eval tells you *whether* it fails. You need both.' },
      ],
      visual: { kind: 'stack', caption: 'The evaluation hierarchy. Width shows roughly how much effort each level deserves.', levels: [
        { label: '1. General capability', tag: 'Quick filter', tone: 'violet', detail: 'Is the model broadly able enough? Use public benchmarks to shortlist.' },
        { label: '2. Domain benchmarks', tag: 'Quick filter', tone: 'blue', detail: 'Is it able in your field, such as law, medicine or code? Use field-specific tests where they exist.' },
        { label: '3. Production readiness and guardrails', tag: 'Gate', tone: 'cyan', detail: 'Is it safe, fast and affordable enough to run? Check latency, cost, safety and failure handling.' },
        { label: '4. Product-specific evals and improvement loop', tag: 'Most of your time', tone: 'teal', detail: 'Does it do your job well, and is it improving? This work never finishes.' },
      ] },
      example: [
        'A law firm builds a contract reviewer. Its general model is excellent at legal exam questions. In the firm’s own eval it misses 6 of 20 clauses that breach the firm’s standard position on liability.',
        'Nothing is wrong with the benchmark. It simply never asked the firm’s question. The fix is not a “smarter” model but the missing context: the firm’s clause library and risk rules. The team then measures **firm-specific contract risk** after each change.',
      ],
      exercise: { sim: 'sort-hierarchy', intro: 'Decide which of the four levels each check belongs to.' },
      check: [
        { id: 'l22a', type: 'scenario', scenario: 'An assistant ranks first on a public helpfulness leaderboard. In production, customers complain that it never passes them to a person.', prompt: 'What is the most likely gap?', options: [['Escalation was never evaluated', ''], ['The leaderboard result must be fake', 'It can be perfectly real. It measured something else.'], ['The model needs more parameters', 'Capability is not the issue. The desired behaviour was never specified or tested.'], ['The customers are using it incorrectly', 'Asking for a person is normal behaviour that the product should handle.']], why: 'General helpfulness does not include your escalation policy. That needs its own metric, rubric and cases.' },
        { id: 'l22b', type: 'mcq', prompt: 'Where should a product team spend most of its evaluation effort?', options: [['Product-specific evals and an improvement loop', ''], ['Re-running public benchmarks each week', 'Those results change little and say little about your product.'], ['Building its own general-knowledge exam', 'General knowledge is already covered by public tests.'], ['Comparing every new model on launch day', 'Trying models is useful, but without product evals you could not judge them.']], why: 'Levels 1 and 2 are filters and level 3 is a gate. Level 4 is where the product gets better.' },
        { id: 'l22c', type: 'spot', prompt: 'Which line in this launch plan contains the mistake?', lines: ['Shortlist four models using public benchmarks.', 'Check latency, cost and safety limits for each.', 'Launch the one with the highest MMLU score.', 'Keep adding real failures to our test set.'], wrong: 2, why: 'The launch decision should come from a product eval. The highest MMLU score only says the model answers academic questions well.' },
      ],
      takeaways: ['Product evals test the whole system against your own standards.', 'Work through four levels, and spend most of your time on the fourth.', 'The benchmark illusion is assuming general capability equals product quality.'],
      refs: ['helm', 'claude-docs', 'anth-agents'],
    },
  ],
};
