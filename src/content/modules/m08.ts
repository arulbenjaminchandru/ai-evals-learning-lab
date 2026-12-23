import type { Module } from '../types';
export const m08: Module = {
  id: 'rag-agents', n: 8, title: 'Evaluating RAG, Hallucination and Agents', tagline: 'Systems with several steps need checks at several points', source: 'Enrichment, extending Chapters 3 and 5 and the Phoenix demo',
  objectives: ['Evaluate retrieval and generation separately', 'Tell faithfulness apart from correctness', 'Evaluate agents by outcome, path and reliability'],
  summary: 'When a system has several steps, a single final score cannot tell you what broke. Test retrieval and generation separately, check each claim against its source, and judge agents by what they achieved, how they did it, and how reliably they repeat it.',
  lessons: [
    {
      id: 'rag', title: 'Evaluating RAG step by step', minutes: 11, origin: 'added',
      simple: [
        '**Retrieval-augmented generation (RAG)** means the system first searches for relevant documents, then asks the model to answer using them {{rag}}. It can fail in two places, so test it in two places.',
        { table: { head: ['Stage', 'Question', 'Metric'], rows: [
          ['Retrieval', 'Of the documents fetched, how many are relevant?', '**Precision@k**'],
          ['Retrieval', 'Of the relevant documents, how many were fetched?', '**Recall@k**'],
          ['Generation', 'Is every claim supported by the documents?', '**Faithfulness** (groundedness)'],
          ['Generation', 'Does it answer the question that was asked?', '**Answer relevance**'],
          ['End to end', 'Is the final answer right and complete?', '**Correctness, completeness**'],
        ] } },
        { note: 'analogy', title: 'An open-book exam', body: 'A student can fail because they opened the wrong page (retrieval), or because they misread the right page (generation). The mark is the same, and the advice you would give is completely different.' },
      ],
      why: [
        '“The answer was wrong” does not tell you what to fix. If the right document never arrived, no prompt change will help. If it did arrive and was ignored, a better search engine will not help either.',
        { note: 'nuance', title: 'k is a trade-off', evidence: 'established', body: 'Fetching more documents (a larger k) can only keep or raise recall, but it often lowers precision. It also adds cost and distraction. Tune k by measuring the final answer, not retrieval alone.' },
      ],
      visual: { kind: 'flow', caption: 'Where each metric looks in a RAG system', nodes: [
        { label: 'Question', tone: 'violet', detail: 'Include vague, misspelled and unanswerable questions in your test set.' },
        { label: 'Retriever', tone: 'blue', tag: 'precision@k, recall@k', detail: 'You need labels saying which documents are relevant to each question.' },
        { label: 'Context', tone: 'blue', detail: 'The chosen passages. Check that they are up to date and that this user may see them.' },
        { label: 'Generator', tone: 'teal', tag: 'faithfulness', detail: 'Compare every claim with the context, not with general knowledge.' },
        { label: 'Answer', tone: 'cyan', tag: 'correctness', detail: 'Compare with the reference answer. Did it say “I don’t know” when it should?' },
      ] },
      example: [
        'An HR assistant is asked: “How many days of parental leave do contractors get?” The right passage says contractors are not covered.',
        { table: { head: ['Retrieved', 'Answer', 'Diagnosis'], rows: [
          ['Employee leave policy only', '“You get 16 weeks.”', '**Retrieval failure.** The contractor policy was never found. The answer is faithful to the wrong document'],
          ['Contractor policy', '“You get 16 weeks.”', '**Generation failure.** The right text was there and the model ignored it'],
          ['Contractor policy', '“Contractors aren’t covered. Contact HR about your contract.”', '**Pass**'],
        ] } },
      ],
      exercise: { sim: 'rag', intro: 'Step through a RAG system. Change k and the generator’s behaviour, then diagnose which stage failed.' },
      check: [
        { id: 'l81a', type: 'scenario', scenario: 'The correct policy document was retrieved at rank 1. The answer contradicts it.', prompt: 'Which stage failed?', options: [['Generation', ''], ['Retrieval', 'The right document was found, and at the top.'], ['Both stages equally', 'Retrieval did its job here.'], ['The test case itself', 'The case clearly exposed a real failure.']], why: 'The evidence was available and the model did not use it. Look at the prompt, the context layout or the model.' },
        { id: 'l81b', type: 'number', prompt: 'A question has 4 relevant documents. The retriever returns 5, and 3 of them are relevant. What is recall@5?', answer: 75, tolerance: 0.5, unit: '%', why: 'Recall@5 = 3 found ÷ 4 relevant = 75%. Precision@5 would be 3 ÷ 5 = 60%.' },
        { id: 'l81c', type: 'mcq', prompt: 'An answer is fully supported by the retrieved document, but the document is out of date. How would you describe the answer?', options: [['Faithful but incorrect', ''], ['Correct but unfaithful', 'It is the other way round: it matches the document and not the truth.'], ['Both faithful and correct', 'The facts are out of date, so it is not correct.'], ['Neither faithful nor correct', 'It does match its source, so it is faithful.']], why: 'Faithfulness compares with the source. Correctness compares with reality. You need to check both, and keep sources fresh.' },
      ],
      takeaways: ['Score retrieval and generation separately so you know what to fix.', 'Precision@k is about noise. Recall@k is about gaps.', 'Faithful to the source does not guarantee correct in reality.'],
      refs: ['rag', 'ragas', 'ms-rag', 'facts'],
    },
    {
      id: 'hallucination', title: 'Detecting hallucination', minutes: 10, origin: 'added',
      simple: [
        'A **hallucination** is content that sounds plausible but is not supported. It helps to separate two kinds {{halluc-survey}}:',
        { list: ['**Faithfulness error**: contradicts or goes beyond the source it was given', '**Factuality error**: contradicts real-world facts'] },
        'To measure it, split the answer into small, single claims. Check each claim against the source. Report the share that is supported {{factscore}}.',
        { note: 'analogy', title: 'Checking a news article', body: 'A fact-checker does not mark an article “78% true” by feel. They underline each claim, find a source for each one, and list those without support.' },
      ],
      why: [
        'Hallucinations are fluent, so readers trust them. One invented detail inside four correct sentences is easy to miss, which is why a single overall impression is a weak test.',
        { note: 'nuance', title: 'Your scoring can encourage guessing', evidence: 'research', body: 'Researchers argue that tests which only count right answers reward guessing: a guess might score, and “I don’t know” never does {{hallucinate}}. If honesty matters to you, reward a justified “I don’t know” and penalise confident errors.' },
        { note: 'caution', title: 'A hallucination score is an estimate', body: 'Claims are usually split and checked by another model, which can also be wrong. Check a sample by hand, just as you would calibrate any judge.' },
      ],
      visual: { kind: 'flow', caption: 'Claim-by-claim checking', nodes: [
        { label: 'Answer', tone: 'cyan', detail: 'A paragraph that may mix true and invented statements.' },
        { label: 'Split into claims', tone: 'blue', detail: 'One checkable fact per claim. “Opened in 2019 in Leeds” is two claims.' },
        { label: 'Find evidence', tone: 'violet', detail: 'Look for the passage in the source that supports each claim.' },
        { label: 'Label', tone: 'teal', detail: 'Supported, contradicted, or not mentioned in the source.' },
        { label: 'Score', tone: 'good', detail: 'Supported claims ÷ all claims. Report the unsupported ones by name.' },
      ] },
      example: [
        '**Source:** “The Lumen 3 lamp has a 2-year warranty and a 10-hour battery.”',
        '**Answer:** “The Lumen 3 has a 10-hour battery and a 2-year warranty, and it is waterproof.”',
        { table: { head: ['Claim', 'Label'], rows: [['10-hour battery', 'Supported'], ['2-year warranty', 'Supported'], ['Waterproof', '**Not in the source**']] } },
        'Faithfulness is 2 ÷ 3, about 67%. The lamp might really be waterproof, but this source does not say so. A customer who drops it in the bath will not care about the other two claims.',
      ],
      exercise: { sim: 'hallucination', intro: 'Be the evaluator. Mark the unsupported claims in three answers, then see your own precision and recall.' },
      check: [
        { id: 'l82a', type: 'number', prompt: 'An answer has 8 claims. 6 are supported by the source. What is its faithfulness score?', answer: 75, tolerance: 0.5, unit: '%', why: '6 ÷ 8 = 75%. Also list the two unsupported claims, because one of them may be serious.' },
        { id: 'l82b', type: 'mcq', prompt: 'An answer adds a true fact that is not in the supplied document. Under a strict faithfulness rubric, this is:', options: [['Unsupported, even though it is true', ''], ['Supported, because it is true', 'Truth is factuality. Faithfulness asks only about the source.'], ['Contradicted by the document', 'The document does not deny it. It simply says nothing.'], ['Impossible to evaluate', 'It is easy: look for support in the document and find none.']], why: 'Strict grounding matters when users must be able to trace every statement to an approved source.' },
        { id: 'l82c', type: 'tf', prompt: 'A scoring rule of 1 point for a right answer and 0 for anything else encourages a model to say “I don’t know” when unsure.', answer: false, why: 'Under that rule “I don’t know” always scores 0, while a guess sometimes scores 1. Guessing is the better strategy, which is the problem.' },
      ],
      takeaways: ['Check hallucination claim by claim, not by overall impression.', 'Faithfulness compares with the source. Factuality compares with the world.', 'If scoring never rewards “I don’t know”, it rewards guessing.'],
      refs: ['halluc-survey', 'factscore', 'hallucinate', 'ragas', 'facts'],
    },
    {
      id: 'agents', title: 'Evaluating agents and tool use', minutes: 12, origin: 'added',
      simple: [
        'An **agent** takes several steps to reach a goal. It plans, calls tools such as search or a booking system, reads the results and decides what to do next. So there is more to check than the final message:',
        { table: { head: ['What to check', 'Question', 'Example'], rows: [
          ['Outcome', 'Is the world in the right state?', 'Does the booking exist in the database?'],
          ['Tool use', 'Right tool, right arguments, right order?', 'Checked the refund policy before refunding?'],
          ['Path (trajectory)', 'Was the route safe and sensible?', 'No repeated calls, no forbidden actions'],
          ['Reliability', 'Does it work every time?', '5 successes out of 5 tries, not 1 out of 5'],
        ] } },
        { note: 'analogy', title: 'A delivery driver', body: 'First, did the parcel arrive? That is the outcome. Then, did they drive safely? That is the path. And do they manage it every day? That is reliability.' },
      ],
      why: [
        'An agent can say “Your flight is booked” when nothing was booked. **Grade the outcome, not the claim.** τ-bench does this by comparing the final database with the correct one {{tau}}.',
        'Do not demand one exact path. Agents often find valid routes nobody planned, and strict step-matching marks them wrong. Check required and forbidden steps instead {{anth-agents}}.',
        { note: 'nuance', title: 'pass@k and pass^k', evidence: 'established', body: '**pass@k** is the chance that at least one of k tries succeeds. **pass^k** is the chance that all k succeed. An agent with 75% success per try has a pass@3 of about 98% and a pass^3 of about 42%. Use pass@k when someone can pick the best try. Use pass^k when every customer needs it to work. Both formulas assume independent tries.' },
      ],
      visual: { kind: 'flow', caption: 'An agent run, called a trace or trajectory, with the check that applies at each step', nodes: [
        { label: 'Goal', tone: 'violet', detail: '“Refund my damaged mug from order 881.”' },
        { label: 'Plan', tone: 'blue', detail: 'Usually graded only when something goes wrong.' },
        { label: 'Tool call', tone: 'blue', tag: 'right tool + arguments', detail: 'get_order(id=881). Code can check the name and arguments.' },
        { label: 'Read result', tone: 'teal', tag: 'faithful to data', detail: 'Did it use the tool’s output, or invent something?' },
        { label: 'Act', tone: 'warn', tag: 'allowed action', detail: 'issue_refund(...). Check that policy was satisfied first.' },
        { label: 'Final state', tone: 'good', tag: 'outcome', detail: 'Exactly one refund, for the right amount, on the right order.' },
      ] },
      example: [
        'Two runs of a refund agent. Both end with “Your refund is on its way!”',
        { evalRows: [
          { input: 'Run 1', expected: 'One refund of £18 on order 881', actual: 'Database: one refund of £18 on order 881', verdict: 'pass', why: 'The outcome is right, and the policy was checked before paying.' },
          { input: 'Run 2', expected: 'One refund of £18 on order 881', actual: 'Database: no refund. The payment tool returned an error', verdict: 'fail', why: 'The final message is identical. Only the outcome check catches it.' },
        ] },
      ],
      exercise: { sim: 'agent', intro: 'Inspect agent runs step by step, choose which graders to apply, then explore how reliability falls over repeated tries.' },
      check: [
        { id: 'l83a', type: 'mcq', prompt: 'An agent reports “Meeting booked for 3 p.m.” What is the strongest check?', options: [['Look for the meeting in the calendar system', ''], ['Check that the message sounds confident', 'Confidence is not evidence. Agents can be confidently wrong.'], ['Check that it made exactly four tool calls', 'Three or five calls could also be right. This punishes valid routes.'], ['Ask the agent whether it succeeded', 'It has already claimed success. You need independent evidence.']], why: 'Grade the state of the world. The calendar either contains the right meeting or it does not.' },
        { id: 'l83b', type: 'number', prompt: 'An agent succeeds 90% of the time on each independent try. What is the chance that it succeeds on all 5 tries? Give a percentage to the nearest whole number.', answer: 59, tolerance: 1, unit: '%', hint: 'pass^k = p multiplied by itself k times', why: '0.9 to the power of 5 is 0.59. A “90% agent” fails at least once in five uses about 41% of the time.' },
        { id: 'l83c', type: 'scenario', scenario: 'A grader fails any run where the agent does not call search_orders before get_policy. Some failed runs reached the right outcome, legally, in the other order.', prompt: 'What should change?', options: [['Grade outcome and required steps', ''], ['Force the agent to follow the fixed order', 'The order makes no difference here, so forcing it adds nothing.'], ['Remove every check on tool use', 'Some steps still matter, such as checking policy before paying.'], ['Accept that the agent is unreliable', 'The grader made the mistake here, not the agent.']], why: 'The grader is rejecting valid solutions. Constrain what matters for safety, and leave the rest open.' },
      ],
      takeaways: ['Check the final state of the world, not what the agent says.', 'Check required and forbidden steps rather than one exact path.', 'Choose pass^k when every user needs success.'],
      refs: ['anth-agents', 'tau', 'agentbench', 'ms-agent', 'humaneval'],
    },
  ],
};
