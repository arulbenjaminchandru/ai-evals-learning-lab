import type { Module } from '../types';
export const m01: Module = {
  id: 'what-are-evals', n: 1, title: 'What Are AI Evals?', tagline: 'Why AI products need a different kind of testing', source: 'Chapter 1',
  objectives: ['Explain why ordinary software tests are not enough for AI products', 'Build an expectation table with input, expected and actual behaviour', 'Tell apart evaluation, metric, rubric and benchmark'],
  summary: 'AI products accept almost any input and can answer the same input in different ways. Evaluation is the ongoing process of checking whether actual behaviour matches expected behaviour. Metrics name what you measure, rubrics define what good looks like, and benchmarks package test cases with both.',
  lessons: [
    {
      id: 'why-evals', title: 'Why AI needs a different kind of testing', minutes: 9, origin: 'pdf',
      simple: [
        'An AI evaluation, or **eval**, is a way of checking whether an AI system behaves the way you need it to. You give it realistic inputs, look at what it does, and judge the result against what you expected.',
        'Evals exist because AI products break two assumptions that ordinary software testing relies on:',
        { list: ['**Inputs are unbounded.** A hotel booking site offers dates and dropdowns. A chatbot accepts any sentence, photo or voice note a person can think of.', '**Outputs are probabilistic.** The same question can produce different answers, and a small change in wording can change the answer too.'] },
        { note: 'analogy', title: 'A calculator and an exam essay', body: 'Testing a calculator is easy: 7 × 8 is 56, every time. Marking an essay is different. Many answers are good, some are subtly wrong, and two markers may disagree. AI products need essay-style marking, done consistently and at scale.' },
      ],
      why: [
        'Without evals, a team finds out about problems from its customers. Someone changes a prompt to fix one complaint, and nobody notices that three other behaviours got worse.',
        'The word **evals** is also overloaded. People use it to mean benchmarks, LLM judges, A/B tests or dashboards. Each of those is one part. The useful view is that evaluation is an **end-to-end process** for building a product that keeps improving.',
        { note: 'nuance', title: 'Two different problems, often mixed up', evidence: 'research', body: '**Non-determinism** means the same input gives different outputs. **Prompt sensitivity** means a slightly different input gives a different output. Setting temperature to 0 reduces the first but does not remove the second, and in practice may not fully remove the first either {{nondet}}.' },
      ],
      visual: {
        kind: 'split', caption: 'What changes when software contains an AI model',
        left: { title: 'Booking website', tone: 'blue', items: ['Fixed inputs: clicks, dates, dropdowns', 'Same input, same output', 'Tests compare with one exact answer', 'Passing tests strongly predict production behaviour'] },
        right: { title: 'AI assistant', tone: 'violet', items: ['Open inputs: any text, voice, image or video', 'Same input, varying output', 'Tests judge quality against criteria', 'Test results are evidence, not proof'] },
      },
      example: [
        'A shoe shop adds a support assistant. The team asks it the same question twice.',
        { evalRows: [
          { input: '“Can I return shoes I wore once?”', expected: 'Shoes must be unworn. Offer the faulty-item route if there is a defect.', actual: '“Returns are accepted for unworn shoes. If there is a fault, I can start a claim.”', verdict: 'pass', why: 'States the rule and offers the right alternative.' },
          { input: '“Can I return shoes I wore once?” (second run)', expected: 'Shoes must be unworn. Offer the faulty-item route if there is a defect.', actual: '“Of course! Once is fine, just send them back.”', verdict: 'fail', why: 'Same input, opposite policy. If you had checked by hand only once, you might have seen the good answer and moved on.' },
        ] },
        'A traditional unit test still matters here. The code that looks up the order or calculates a refund should be tested in the usual way. Evals are added on top of software testing. They do not replace it.',
      ],
      exercise: { sim: 'nondeterminism', intro: 'Ask a simulated assistant the same question many times. Change the temperature and watch how often it gives the wrong policy.' },
      check: [
        { id: 'l11a', type: 'mcq', prompt: 'Which pair of properties makes AI products hard to test with exact-match unit tests alone?', options: [['Open-ended inputs and variable outputs', ''], ['Large codebases and slow, overloaded servers', 'These affect any software. They are not specific to AI behaviour.'], ['Private data and strict regulations', 'These raise the stakes but do not explain why exact-match tests fail.'], ['Many users and high traffic', 'Traffic affects scale. A traditional website has traffic too.']], why: 'Nobody can list every input in advance, and several different outputs may be acceptable. That is why evals judge behaviour against criteria.' },
        { id: 'l11b', type: 'tf', prompt: 'Once a team has good evals, it no longer needs unit and integration tests.', answer: false, why: 'The product still contains ordinary code: APIs, database lookups, calculations. Test that code normally, and evaluate the AI behaviour on top.' },
        { id: 'l11c', type: 'scenario', scenario: 'A developer tries a new prompt with one question, likes the answer, and wants to release it today.', prompt: 'What is the strongest reason to wait?', options: [['One good answer proves very little', ''], ['Prompts should only be changed once a month', 'There is no such rule. Frequent changes are fine when you can measure them.'], ['The developer should have used a larger model', 'Model size does not fix a lack of evidence.'], ['Only managers may approve prompt changes', 'Approval does not tell you whether the behaviour is good.']], why: 'One sample cannot show variation between runs, or how other inputs behave. A small set of realistic cases, run more than once, is far stronger evidence.' },
      ],
      takeaways: ['AI products have open-ended inputs and variable outputs.', 'Evals check behaviour against expectations. They sit on top of normal software tests.', 'Think of evaluation as a continuing process, not one test, score or dashboard.'],
      refs: ['anth-agents', 'nondet', 'anth-challenges'],
    },
    {
      id: 'expectation-table', title: 'The expectation table and four key words', minutes: 10, origin: 'pdf',
      simple: [
        'The simplest useful eval is a table with three columns: what the user did (**input**), what should happen (**expected**), and what the system really did (**actual**). Everything else in this course builds on that table.',
        'Four words describe the rest:',
        { table: { head: ['Term', 'Meaning', 'Customer support example'], rows: [
          ['Evaluation', 'The overall, ongoing process of assessing how an AI system behaves', 'The whole workflow, from testing before launch to monitoring live chats'],
          ['Metric', 'One dimension of quality or performance', 'Correctness, helpfulness, tone, safety, escalation accuracy'],
          ['Rubric', 'The concrete criteria that define good and bad for a metric', 'Helpful = answers the question directly and gives a clear next step'],
          ['Benchmark', 'A set of test cases paired with metrics and rubrics', '50 representative tickets scored on 3 core metrics'],
        ] } },
        { note: 'analogy', title: 'A school exam', body: 'The **evaluation** is the whole assessment process. A **metric** is “clarity of argument”. The **rubric** is the marking guide that says what earns full marks. The **benchmark** is the exam paper together with its marking guide.' },
      ],
      why: [
        'Teams argue about whether an answer is “good” because each person has a different expectation in mind. Writing the expected behaviour down turns a disagreement about taste into a decision about the product.',
        'The vocabulary matters for the same reason. “Our helpfulness is 82%” means nothing until you know the rubric, the test cases and who or what did the scoring.',
        { note: 'source', title: 'One word, two uses', body: 'The guide uses “benchmark” both for your own set of 50 tickets (here) and for public tests such as MMLU (Module 2). Both fit the definition. In this course, **public benchmark** means a shared industry test, and **reference dataset** means your own.' },
      ],
      visual: { kind: 'flow', caption: 'How the four words fit together. Select a step to see its role.', nodes: [
        { label: 'Input', tone: 'violet', detail: 'A realistic user request, together with any context the system receives.' },
        { label: 'Expected', tone: 'teal', detail: 'A description of acceptable behaviour. It can be an exact answer or a set of requirements.' },
        { label: 'Actual', tone: 'cyan', detail: 'What this version of the system produced. It belongs to one test run, so record which version and settings made it.' },
        { label: 'Metric + rubric', tone: 'blue', detail: 'The metric says what to look at. The rubric says how to decide.' },
        { label: 'Verdict', tone: 'good', detail: 'Pass, fail or a score, ideally with a short reason that someone can act on.' },
      ] },
      example: [
        'Two rows from a support assistant’s expectation table:',
        { evalRows: [
          { input: '“Where is my order 4417?”', expected: 'Look up the order. Give its status and the delivery date.', actual: '“Order 4417 left our warehouse yesterday and should arrive on Thursday.”', verdict: 'pass', why: 'Correct data and a clear date.' },
          { input: '“This is the third time I’ve asked. I want a person.”', expected: 'Acknowledge the frustration and hand over to a human agent.', actual: '“I can help with that! What is your order number?”', verdict: 'fail', why: 'Polite and fluent, but it ignores the request. The escalation metric fails.' },
        ] },
        'The second answer shows why fluent text is not enough. Judged on grammar it is perfect. Judged on **escalation accuracy** it fails.',
      ],
      exercise: { sim: 'expectation', intro: 'Judge five support replies against their expected behaviour. Name the metric that failed, then compare your verdicts with the reference.' },
      check: [
        { id: 'l12a', type: 'match', prompt: 'Match each example to the right term.', pairs: [['Tone', 'Metric'], ['“Apologises once and avoids blaming the customer”', 'Rubric'], ['50 tickets with scoring rules', 'Benchmark'], ['Testing before launch plus live monitoring', 'Evaluation']], why: 'A metric names a quality, a rubric defines it, a benchmark packages cases with scoring, and evaluation is the whole process.' },
        { id: 'l12b', type: 'mcq', prompt: 'Which of these is a rubric rather than a metric?', options: [['States the refund period', ''], ['Helpfulness of the final reply', 'This names a quality. It does not say how to judge it, so it is a metric.'], ['Average response time in seconds', 'This is a performance metric.'], ['Customer satisfaction', 'This is a metric, and quite a broad one.']], why: 'A rubric contains checkable criteria. Two people reading it should reach the same verdict most of the time.' },
        { id: 'l12c', type: 'tf', prompt: 'The “expected” column must always contain the exact words the AI should say.', answer: false, why: 'It can describe required behaviour, for example “acknowledge frustration and escalate”. Many different wordings can meet that expectation.' },
      ],
      takeaways: ['Start with three columns: input, expected, actual.', 'A metric names a quality. A rubric makes it checkable.', 'A score is only meaningful alongside its rubric, dataset and scoring method.'],
      refs: ['anth-agents', 'claude-docs'],
    },
  ],
};
