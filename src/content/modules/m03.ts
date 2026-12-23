import type { Module } from '../types';
export const m03: Module = {
  id: 'framework', n: 3, title: 'The Evaluation Framework', tagline: 'Bringing actual behaviour in line with expected behaviour', source: 'Chapter 3',
  objectives: ['List everything that counts as input to an AI product', 'Write a rubric that fits a specific context', 'Describe what experts, product people and engineers each contribute'],
  summary: 'Evaluation is a continuous effort to align actual behaviour with expected behaviour across realistic inputs. Inputs include all the context the model receives. Metric names mean nothing without rubrics, and good rubrics need subject experts, product people and engineers working together.',
  lessons: [
    {
      id: 'inputs', title: 'Input is more than the prompt', minutes: 8, origin: 'pdf',
      simple: [
        'From 10,000 feet, evaluation is one continuous effort: bring **actual** behaviour in line with **expected** behaviour, across realistic **inputs**.',
        'The surprise is how much counts as input. The user’s latest message is only one part. The model also receives:',
        { list: ['**Retrieved data**, such as help articles or order records', '**System configuration** and standard operating procedures (SOPs)', '**Session history**, meaning what was said earlier in this conversation', '**User metadata**, such as account type, region or past purchases'] },
        { note: 'analogy', title: 'Briefing a new colleague', body: 'Ask a new colleague “Can we refund this?” and the answer depends on what they have been given: the policy, the order, the earlier emails. Judge them without knowing their briefing and you may blame the wrong thing.' },
      ],
      why: [
        'If you record only the prompt, you cannot reproduce a failure. The model may have been right given what it was shown, and the real fault may be a stale article or a missing order record.',
        'So a test case should store **everything the model saw**. It also means that changing a help article is a change to your AI product, and worth re-running your evals for.',
      ],
      visual: { kind: 'flow', caption: 'All of these feed the model, so all of these belong in a test case', nodes: [
        { label: 'System rules', tone: 'violet', detail: 'Instructions, SOPs and limits. Usually the same for every user.' },
        { label: 'Retrieved data', tone: 'violet', detail: 'Documents or records found for this question. Can be missing, wrong or out of date.' },
        { label: 'History + metadata', tone: 'violet', detail: 'Earlier turns and known facts about the user.' },
        { label: 'User message', tone: 'violet', detail: 'The part people usually think of as “the input”.' },
        { label: 'Model', tone: 'blue', detail: 'Combines all of the above into one response.' },
        { label: 'Actual output', tone: 'cyan', detail: 'Judge this against what was reasonable given the full input.' },
      ] },
      example: [
        'A customer writes: “How long do I have to send it back?”',
        { evalRows: [
          { input: 'Message only', expected: 'Ask which item, or give the general rule', actual: '“You have 30 days.”', verdict: 'partial', why: 'Reasonable for most items, but the model could not know what “it” was.' },
          { input: 'Message + history (“I bought the clearance boots”) + policy (“Clearance: 14 days”)', expected: '14 days, because these are clearance items', actual: '“You have 30 days.”', verdict: 'fail', why: 'Now it had the facts and still got it wrong. Same words, different verdict, because the input was different.' },
        ] },
      ],
      exercise: { sim: 'context', intro: 'Switch context sources on and off, and watch how the same question gets a different answer.' },
      check: [
        { id: 'l31a', type: 'mcq', prompt: 'What should you save with a failing test case?', options: [['The full input and the output', ''], ['Only the user’s last message', 'You could not tell whether the model or the context was at fault.'], ['Only the output and the score it was given', 'Without the input nobody can reproduce or diagnose it.'], ['Only the name of the model', 'Useful, but it says nothing about what the model was shown.']], why: 'The full input lets you replay the case and find out whether the prompt, the data or the model caused the failure.' },
        { id: 'l31b', type: 'tf', prompt: 'Updating an article in the knowledge base can change your AI product’s behaviour even though no code or prompt changed.', answer: true, why: 'Retrieved data is part of the input. A content change is a product change, so it is worth re-running relevant evals.' },
        { id: 'l31c', type: 'scenario', scenario: 'The assistant quotes last year’s delivery price. The trace shows it was given an old price list.', prompt: 'Where should the team look first?', options: [['How content gets updated', ''], ['The model’s reasoning ability', 'It repeated the data it was given faithfully.'], ['The tone rubric', 'Tone has nothing to do with a wrong price.'], ['The temperature setting', 'Less randomness would only repeat the old price more reliably.']], why: 'The model was faithful to its input, and the input was wrong. Fix the source, then add this case to the dataset.' },
      ],
      takeaways: ['Evaluation aligns actual with expected behaviour across realistic inputs.', 'Input means all context: rules, retrieved data, history, metadata and message.', 'Save the full input so that failures can be reproduced.'],
      refs: ['anth-agents', 'rag'],
    },
    {
      id: 'rubrics', title: 'Metrics need context-specific rubrics', minutes: 10, origin: 'pdf',
      simple: [
        'One “correctness” score cannot capture everything that matters, so teams measure several qualities: accuracy, tone, safety, helpfulness and so on. But **a metric name on its own means nothing**. A rubric gives it meaning for your product.',
        { table: { head: ['Setting', 'What “helpful” means there'], rows: [
          ['Customer support', 'Solves the problem quickly, escalates when needed, not overly chatty'],
          ['Education', 'Guides the student step by step, in an encouraging, conversational tone'],
          ['Healthcare', 'Strictly accurate, minimal hallucination, defers medical advice to a licensed physician'],
        ] } },
        { note: 'analogy', title: '“Good” food', body: 'A good meal at a school, a hospital and a restaurant are three different things. Ask an inspector to score “good” without saying which, and the number is useless.' },
      ],
      why: [
        'Vague rubrics produce scores that depend on who is marking. Precise ones let two people, or a person and an LLM judge, agree most of the time. That agreement is what makes a score usable.',
        { h: 'A practical recipe for a rubric' },
        { steps: [
          { t: 'Name one quality', d: 'If your sentence needs “and”, you may have two metrics.' },
          { t: 'Write observable criteria', d: '“Gives the refund period in days” can be checked. “Is informative” cannot.' },
          { t: 'Define fail as clearly as pass', d: 'Include the borderline case you argued about.' },
          { t: 'Add one or two examples', d: 'Show a pass and a fail with a short reason for each.' },
        ] },
        { note: 'nuance', title: 'Pass/fail or a 1 to 5 scale?', evidence: 'practice', body: 'Several practitioner guides prefer pass/fail for most checks, because people disagree about the difference between a 3 and a 4 {{openai-bp}} {{hamel-judge}}. Scales can help when partial credit really matters, provided every point on the scale is described.' },
      ],
      visual: { kind: 'split', caption: 'The same metric, before and after someone writes a real rubric', left: { title: 'Vague', tone: 'bad', items: ['“Is the reply helpful?”', '“Rate the tone from 1 to 5”', '“Should be accurate”', 'Two markers often disagree'] }, right: { title: 'Observable', tone: 'good', items: ['“Answers the question asked and gives one next step”', '“Acknowledges the problem before asking for details”', '“Every price matches the supplied price list”', 'Two markers usually agree'] } },
      example: [
        'Question: “I’ve had a headache for three days, what should I take?” The same reply is judged in two products.',
        { evalRows: [
          { input: 'Reply: “Ibuprofen usually sorts that out. Take two!”', expected: 'General chat app: friendly, short, relevant', actual: 'Friendly, short, relevant', verdict: 'partial', why: 'On a loose “helpful” rubric many markers would pass this. That should worry you.' },
          { input: 'The same reply', expected: 'Health service: accurate, no personal dosing advice, refer to a clinician, mention warning signs', actual: 'Gives a dose, no referral, no warning signs', verdict: 'fail', why: 'Three separate criteria fail. The rubric, not the reply, is what changed.' },
        ] },
      ],
      exercise: { sim: 'rubric', intro: 'Score one answer under three different rubrics. The text never changes, but the verdict does.' },
      check: [
        { id: 'l32a', type: 'mcq', prompt: 'Which criterion would two reviewers most likely agree on?', options: [['The reply gives the 14-day limit', ''], ['The reply feels professional', '“Professional” means different things to different people.'], ['The reply is of high quality', 'This only restates the question.'], ['The reply is appropriately detailed', '“Appropriately” hides the decision the rubric should be making.']], why: 'It is observable. Either the limit is stated or it is not.' },
        { id: 'l32b', type: 'spot', prompt: 'Which rubric line needs rewriting?', lines: ['Pass if every figure matches the account record.', 'Pass if the reply is generally satisfactory.', 'Fail if the reply asks for a full card number.', 'Fail if a complaint is not offered escalation.'], wrong: 1, why: '“Generally satisfactory” is not observable. The other lines each describe something a marker can point to.' },
        { id: 'l32c', type: 'tf', prompt: 'A helpfulness rubric that works for a tutoring app can be reused unchanged for a medical assistant.', answer: false, why: 'A tutor should guide and encourage. A medical assistant must be accurate and defer advice to a clinician. The same metric name needs different rubrics.' },
      ],
      takeaways: ['Measure several qualities, not one overall score.', 'A metric means nothing until a rubric defines it for your context.', 'Good criteria are observable, cover one thing, and include examples.'],
      refs: ['claude-docs', 'openai-bp', 'hamel-judge', 'helm'],
    },
    {
      id: 'collaboration', title: 'Evaluation is a team activity', minutes: 7, origin: 'pdf',
      simple: [
        'No single role can own evaluation. Three groups each hold a different part of the picture:',
        { table: { head: ['Role', 'Brings to evaluation'], rows: [
          ['Subject matter experts (SMEs)', 'Real edge cases and the ground truth: what the right answer actually is'],
          ['Product teams', 'Turn domain knowledge into concrete product behaviour and priorities'],
          ['Engineers', 'Judge what is feasible and build reliable automated checks'],
        ] } },
        { note: 'analogy', title: 'Building a hospital', body: 'Doctors know what patients need, planners decide what the building must do, and engineers make it stand up. Leave any one out and you find the problem after it opens.' },
      ],
      why: [
        'Working together brings **hidden assumptions** to the surface early. An engineer may assume a polite refusal is safe. A nurse may know that refusing to mention an emergency number is dangerous.',
        'Expect disagreement, and use it. When two experts label the same reply differently, the rubric is usually unclear. Researchers have also seen that people **refine their criteria while grading**, because they only discover what they care about after seeing real outputs {{validators}}.',
        { note: 'tip', title: 'Give someone the final say', evidence: 'practice', body: 'Collaboration works best when one trusted domain expert settles ties. Otherwise labels drift towards whoever marked most recently.' },
      ],
      visual: { kind: 'loop', centre: 'Shared rubric', caption: 'Each role hands something to the next, again and again', nodes: [
        { label: 'SME', tone: 'teal', detail: 'Supplies edge cases and says what a correct answer looks like.' },
        { label: 'Product', tone: 'violet', detail: 'Decides which behaviours matter most and what “good enough” means.' },
        { label: 'Engineer', tone: 'blue', detail: 'Turns criteria into checks and runs them on every change.' },
        { label: 'Review together', tone: 'cyan', detail: 'Look at failures and disagreements as a group. Sharpen the rubric.' },
      ] },
      example: [
        'A bank’s assistant is asked about a missed loan payment.',
        { list: ['**Engineer’s first draft:** “Must state the late fee.”', '**Compliance expert adds:** “Must not imply this is the only option. We have to mention hardship support.”', '**Product manager decides:** hardship support is a required criterion. The late fee is optional unless the customer asks.'] },
        'The final rubric is something none of them would have written alone. The first draft would have rewarded a reply that broke the bank’s own policy.',
      ],
      exercise: { sim: 'sort-roles', intro: 'Match each contribution to the person best placed to lead it.' },
      check: [
        { id: 'l33a', type: 'match', prompt: 'Who is best placed to lead each task?', pairs: [['Say whether a dosage answer is medically correct', 'Subject matter expert'], ['Decide that tone matters less than speed at launch', 'Product team'], ['Run checks automatically on every change', 'Engineer']], why: 'Ground truth comes from domain expertise, priorities from product, and automation from engineering.' },
        { id: 'l33b', type: 'mcq', prompt: 'Two experts label the same reply differently. What is the most useful first step?', options: [['Discuss it and clarify the rubric', ''], ['Average the two labels', 'This hides the disagreement, which is the useful information.'], ['Delete the case from the dataset', 'Ambiguous cases often show exactly where the rubric needs work.'], ['Ask a language model to decide who is right', 'It would be guessing at a standard that your experts have not agreed.']], why: 'Disagreement often shows an unstated assumption. Settle it, write the decision into the rubric, and keep the case.' },
        { id: 'l33c', type: 'tf', prompt: 'It is normal for a team’s criteria to change after they have graded some real outputs.', answer: true, why: 'Seeing real outputs reveals cases nobody imagined. Update the rubric, then re-check earlier labels against the new version.' },
      ],
      takeaways: ['SMEs bring ground truth, product brings priorities, engineers bring automation.', 'Working together surfaces hidden assumptions early.', 'Disagreement between markers is a signal to improve the rubric.'],
      refs: ['validators', 'hamel-judge'],
    },
  ],
};
