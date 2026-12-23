import type { Module } from '../types';
export const m12: Module = {
  id: 'phoenix', n: 12, title: 'Hands-On with Arize Phoenix', tagline: 'Trace an agent, judge its work and prove an improvement', source: 'Hands-on demonstration, Parts 1 to 3',
  objectives: ['Explain traces and spans', 'Describe how a completeness judge scores agent reports', 'Use experiments to test whether a change really helps'],
  summary: 'The guide ends with a three-part demonstration using Arize Phoenix, an open-source observability tool. Tracing shows what the agent did, an LLM judge scores its reports, and experiments compare versions on the same dataset.',
  lessons: [
    {
      id: 'tracing', title: 'Part 1: Observability and tracing', minutes: 10, origin: 'pdf',
      simple: [
        'A **trace** is the complete record of one run. It is made of **spans**, one for each step, such as a model call or a web search. Each span stores its input, output, duration and any error {{otel}}.',
        'The demonstration builds a small team of two AI agents with the CrewAI framework:',
        { list: ['A **Researcher** that searches the web using a tool called Serper', 'A **Report Writer** that turns the findings into a financial analysis, for example on Tesla'] },
        'One setup call to Phoenix then records every step automatically.',
        { note: 'analogy', title: 'A parcel’s tracking page', body: '“Delivered” tells you little when something goes wrong. The tracking page shows every stop and how long each took. A trace is the tracking page for an AI request.' },
      ],
      why: [
        'When an agent gives a poor report, was the search bad, or did the writer ignore good results? Without a trace you are guessing. With one, you read the search span and know.',
        'Traces are also the raw material for everything else: you score them, filter them, and turn them into datasets.',
      ],
      visual: { kind: 'flow', caption: 'What gets recorded for one report', nodes: [
        { label: 'Request', tone: 'violet', detail: '“Analyse TSLA, focusing on revenue growth.” This opens the root span.' },
        { label: 'Researcher', tone: 'blue', tag: 'agent span', detail: 'Decides what to look for.' },
        { label: 'Serper search', tone: 'cyan', tag: 'tool span', detail: 'The query and the results are stored.' },
        { label: 'Report Writer', tone: 'blue', tag: 'agent span', detail: 'Turns the findings into a report.' },
        { label: 'Phoenix', tone: 'teal', detail: 'Shows all spans as a tree with timings.' },
      ] },
      example: [
        'The setup, based on the current Phoenix documentation {{phoenix-crew}}:',
        { code: `# pip install arize-phoenix-otel openinference-instrumentation-crewai \\
#             openinference-instrumentation-openai crewai
from phoenix.otel import register

tracer_provider = register(
    project_name="financial-analysis",
    auto_instrument=True,   # turns on every installed instrumentor
)

# ...then define your CrewAI agents and run the crew as usual.
# Each agent, tool and model call now appears as a span in Phoenix.`, caption: 'Checked against the Phoenix docs in December 2026. You need your own Phoenix instance and model API key to run it. Nothing in this course requires either.' },
        { note: 'source', title: 'What auto_instrument needs', body: 'The guide says `auto_instrument=True` captures spans automatically. That is right, with one condition: it switches on the instrumentation packages you have **installed**. If a package is missing, those spans are silently absent. For CrewAI the docs list both the CrewAI package and one for your model provider.' },
      ],
      exercise: { sim: 'trace', intro: 'Open a simulated trace of the financial agent. Find the slowest step, then find where a wrong figure came from.' },
      check: [
        { id: 'l121a', type: 'match', prompt: 'Match each term to its meaning.', pairs: [['Trace', 'The full record of one request'], ['Span', 'One step within that record'], ['Instrumentation', 'Code that captures the steps']], why: 'Instrumentation creates spans, and related spans together form a trace.' },
        { id: 'l121b', type: 'scenario', scenario: 'A report gives the wrong revenue figure. In the trace, the search span contains the correct figure.', prompt: 'Where is the fault?', options: [['In the Report Writer step', ''], ['In the web search step', 'The search returned the right figure.'], ['In Phoenix itself', 'Phoenix records what happened. It does not write the report.'], ['It cannot be known', 'The trace shows it: right data went in and a wrong figure came out.']], why: 'The correct value reached the writer and was changed. This is a generation failure, like the ones you saw in RAG.' },
        { id: 'l121c', type: 'tf', prompt: 'Setting auto_instrument=True records spans for a framework even if its instrumentation package is not installed.', answer: false, why: 'It activates installed instrumentors. If spans are missing, check your installed packages first.' },
      ],
      takeaways: ['A trace is one run. Spans are its steps.', 'Traces show where a failure began, not only that it happened.', 'Auto-instrumentation covers only what you have installed.'],
      refs: ['phoenix', 'phoenix-crew', 'otel'],
    },
    {
      id: 'phoenix-judge', title: 'Part 2: An LLM judge for completeness', minutes: 10, origin: 'pdf',
      simple: [
        'With traces recorded, the demonstration scores them. It runs **10 or more varied company requests**, downloads the recorded spans with the Phoenix client, and passes them to a **completeness** judge that used GPT-4o.',
        'The rubric asks whether the report covers what was requested:',
        { list: ['**Ticker coverage**: is every requested company included?', '**Focus area**: does it address the topic asked about?', '**Financial data**: does it contain actual figures?', '**Multi-ticker comparison**: if several companies were requested, are they compared?'] },
        'The judge gives **1.0** (complete) or **0.0** (incomplete). The scores are then written back to Phoenix as **annotations**, next to the trace they describe.',
        { note: 'analogy', title: 'A checklist before posting', body: 'This judge does not ask whether the report is brilliant. It checks that nothing requested is missing, like ticking off a packing list.' },
      ],
      why: [
        'This brings Module 5 to life: one quality, observable criteria, a binary verdict. It also shows a limit. **Complete is not the same as correct.** A report with every section and wrong revenue figures scores 1.0.',
        { note: 'source', title: 'Two updates to the demonstration', body: 'The demo used GPT-4o as judge. Current Phoenix examples use newer models and a `create_classifier` helper. The method has not changed, but re-calibrate if you change the judge. Also, 10 requests are enough to learn the workflow and too few to report a reliable pass rate.' },
      ],
      visual: { kind: 'flow', caption: 'From traces to scored traces', nodes: [
        { label: '10+ requests', tone: 'violet', detail: 'Different companies, focus areas and numbers of tickers.' },
        { label: 'Spans', tone: 'blue', detail: 'Downloaded from Phoenix with its client.' },
        { label: 'Judge', tone: 'teal', detail: 'Applies the completeness rubric and explains its verdict.' },
        { label: '1.0 or 0.0', tone: 'cyan', detail: 'Binary, so it is easy to average and to check by hand.' },
        { label: 'Annotations', tone: 'good', detail: 'Logged back to Phoenix, so you can filter for every 0.0 and read it.' },
      ] },
      example: [
        { evalRows: [
          { input: '“Compare AAPL and MSFT on cloud revenue”', expected: 'Both tickers, cloud focus, figures, a direct comparison', actual: 'Detailed sections on each company, but never compared', verdict: 'fail', why: 'Three criteria met, and the comparison is missing. Score 0.0.' },
          { input: '“Analyse TSLA revenue growth”', expected: 'TSLA, revenue growth, figures. No comparison needed', actual: 'Covers TSLA revenue growth with figures', verdict: 'pass', why: 'The comparison criterion does not apply to one ticker. A good rubric says so. Score 1.0.' },
        ] },
        { code: `from phoenix.evals import LLM, create_classifier

completeness = create_classifier(
    name="completeness",
    llm=LLM(provider="openai", model="your-judge-model"),
    prompt_template="""Label the report complete or incomplete.
Complete = covers every requested ticker, addresses the focus area,
includes specific financial figures and, if more than one ticker
was requested, compares them.

Request: {{input}}
Report: {{output}}""",
    choices={"complete": 1.0, "incomplete": 0.0},
)`, caption: 'Adapted from the current Phoenix pattern {{phoenix-exp}}. The rubric is based on the guide’s four criteria.' },
      ],
      exercise: { sim: 'completeness', intro: 'Apply the four-part rubric to simulated reports, then compare your verdicts with the reference labels.' },
      check: [
        { id: 'l122a', type: 'scenario', scenario: 'A report covers every ticker, addresses the focus area, includes figures and compares companies. One of the figures is wrong.', prompt: 'What should the completeness judge give?', options: [['1.0, as accuracy is a separate check', ''], ['0.0, because the report contains a mistake', 'Accuracy is a different metric. Mixing it in makes both unclear.'], ['0.5, as a compromise between the two', 'This rubric is binary, and correctness is outside it.'], ['No score, because the report is unusual', 'All four criteria can be judged normally.']], why: 'Focused judges answer one question each. Completeness is satisfied. Add a correctness check, ideally in code against source data.' },
        { id: 'l122b', type: 'mcq', prompt: 'Why write scores back to the traces as annotations?', options: [['To find failing runs quickly', ''], ['To retrain the language model', 'Annotations do not retrain anything by themselves.'], ['To make the agent run faster', 'They describe past runs and have no effect on speed.'], ['To hide failed runs from the team', 'The purpose is the reverse: making failures easy to see.']], why: 'A score next to its trace lets you go from “0.0” to the exact step that caused it.' },
        { id: 'l122c', type: 'tf', prompt: 'A single-company request should fail the rubric if it has no multi-company comparison.', answer: false, why: 'That criterion only applies when several tickers are requested. Rubrics need to say when a criterion does not apply.' },
      ],
      takeaways: ['The judge checks four observable criteria and returns 1.0 or 0.0.', 'Complete does not mean correct. Use separate checks.', 'Attach scores to traces so failures can be investigated.'],
      refs: ['phoenix-exp', 'phoenix', 'mtbench'],
    },
    {
      id: 'experiments', title: 'Part 3: Iterative experiments', minutes: 9, origin: 'pdf',
      simple: [
        'The final part turns captured traces into a **dataset** inside Phoenix. The team can then change a prompt or the agent logic, run the new version on the same dataset, and see whether the scores really improve.',
        'An experiment has three parts {{phoenix-exp}}:',
        { list: ['**Dataset**: the fixed test cases', '**Task**: the version being tested', '**Evaluators**: the code or judges that score it'] },
        { note: 'analogy', title: 'Testing a recipe', body: 'To find out if more salt helps, cook the same dish twice and change only the salt. Change the oven temperature as well and you have learned nothing about salt.' },
      ],
      why: [
        'This closes the loop. “I think the new prompt is better” becomes “it passes 4 more of the same 20 cases and breaks 1, and here is that one”.',
        { list: ['**Change one thing at a time**, or you will not know what helped.', '**Keep the dataset fixed** within a comparison.', '**Hold some cases back.** If you tune a prompt against the same 20 cases for weeks, it can get good at those 20 and nothing else.'] },
        { note: 'caution', title: 'An improvement on 10 cases is a hint', body: 'Going from 6/10 to 8/10 is encouraging and well within the range of chance. Read the changed cases, add more, and run each several times before announcing a result.' },
      ],
      visual: { kind: 'loop', centre: 'Better agent', caption: 'The experiment loop', nodes: [
        { label: 'Traces', tone: 'blue', detail: 'Captured from tests or production.' },
        { label: 'Dataset', tone: 'violet', detail: 'Selected traces become fixed test cases.' },
        { label: 'Change one thing', tone: 'warn', detail: 'One prompt edit, or one logic change.' },
        { label: 'Run experiment', tone: 'cyan', detail: 'Same cases, same evaluators.' },
        { label: 'Compare', tone: 'teal', detail: 'Which cases were fixed? Which broke? Is it more than noise?' },
      ] },
      example: [
        'Results across three iterations of the financial agent, on the same 20 requests:',
        { table: { caption: 'Illustrative results, invented to show the reasoning.', head: ['Version', 'One change', 'Complete', 'What the team learned'], rows: [
          ['v1', 'Baseline', '11 / 20', 'Most failures lack a comparison'],
          ['v2', 'Prompt: “If several tickers, add a comparison table”', '16 / 20', '6 fixed, 1 broken. A single-ticker report now has an empty table'],
          ['v3', 'Add “only if there are two or more tickers”', '17 / 20', 'The broken case is fixed. The other 3 lack figures, which points to search'],
        ] } },
        'Notice that each result suggests the next change. The remaining failures are not about the prompt at all, so the team should now improve the research step.',
      ],
      exercise: { sim: 'experiment', intro: 'Choose one change at a time for a simulated agent and see which cases it fixes or breaks.' },
      check: [
        { id: 'l123a', type: 'match', prompt: 'Match each part of an experiment to its role.', pairs: [['Dataset', 'Fixed cases used for every version'], ['Task', 'The version being tested'], ['Evaluator', 'Scores each output']], why: 'Keep the dataset and evaluators the same and vary the task. Then differences come from your change.' },
        { id: 'l123b', type: 'spot', prompt: 'Which step makes this experiment hard to interpret?', lines: ['Use the same 20 requests for both versions.', 'Change the prompt, the model and the search tool together.', 'Score both versions with the same judge.', 'Read each case that changed result.'], wrong: 1, why: 'With three changes at once, you cannot tell which one helped, or whether one helped while another hurt.' },
        { id: 'l123c', type: 'mcq', prompt: 'After weeks of tuning, a prompt passes 20 of 20 cases, but users still report problems. What is the likely cause?', options: [['The prompt has been fitted to those 20 cases', ''], ['The users are reporting the problems wrongly', 'User reports are evidence of cases your set is missing.'], ['Passing 20 cases proves that the prompt is good', 'It proves it is good on those 20.'], ['Phoenix calculated the scores incorrectly', 'Possible in theory, but the pattern fits overfitting far better.']], why: 'This is overfitting. Keep unseen cases aside, and refresh the dataset with real failures.' },
      ],
      takeaways: ['An experiment is a dataset, a task and evaluators.', 'Change one thing at a time and compare case by case.', 'Hold back unseen cases to detect overfitting.'],
      refs: ['phoenix-exp', 'phoenix', 'anth-stats'],
    },
  ],
};
