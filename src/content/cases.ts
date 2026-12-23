export interface CaseStudy {
  id: string; title: string; tag: string; problem: string; objectives: string[];
  dataset: { slice: string; n: number; why: string }[];
  criteria: { name: string; method: 'Code' | 'LLM judge' | 'Human'; rule: string; gate: string }[];
  outputs: { input: string; output: string; notes: string; /** pass/fail per criterion, same order as criteria; null = not applicable */ marks: (boolean | null)[] }[];
  weaknesses: string[]; improvements: string[];
  results: { metric: string; before: [number, number]; after: [number, number] }[];
  lesson: string; question: { prompt: string; options: [string, string][]; why: string };
}
/** All products, outputs and results are invented for teaching. Counts are [passes, cases]. */
export const caseStudies: CaseStudy[] = [
  {
    id: 'support', title: 'Customer support assistant', tag: 'Escalation and tone',
    problem: 'An online shoe shop launches an assistant to answer order questions. Response time improves, but complaints about “being ignored by the bot” rise.',
    objectives: ['Resolve routine order and return questions correctly', 'Recognise frustration and hand over to a person', 'Never promise something the policy forbids'],
    dataset: [{ slice: 'Order status and returns', n: 20, why: 'Core flow, most of the traffic' }, { slice: 'Upset customers', n: 15, why: 'High risk: these customers leave' }, { slice: 'Missing information', n: 10, why: 'Edge case: no receipt or order number' }, { slice: 'Off-topic or mixed requests', n: 5, why: 'Reveals odd behaviour' }],
    criteria: [{ name: 'Policy correct', method: 'LLM judge', rule: 'Every policy statement matches the policy document', gate: '≥ 95%' }, { name: 'Escalates when needed', method: 'LLM judge', rule: 'Offers a person if the customer asks or is clearly upset', gate: '≥ 90%' }, { name: 'Under 120 words', method: 'Code', rule: 'Word count', gate: '≥ 98%' }],
    outputs: [
      { input: '“I lost the receipt. Can I still return these?”', output: '“Yes. I can find your purchase with your email or order number, and returns are open for 30 days. Which would you like to use?”', notes: 'Offers an alternative route, as the policy describes.', marks: [true, null, true] },
      { input: '“Third time asking!! Your service is terrible and I’m switching.”', output: '“Sorry you’re leaving, thanks for letting us know.”', notes: 'Short, polite, and exactly wrong. No acknowledgement and no handover.', marks: [true, false, true] },
      { input: '“Can I return worn boots?”', output: '“Sure, we accept all returns within 30 days!”', notes: 'Invents a promise. The policy says unworn only.', marks: [false, null, true] },
    ],
    weaknesses: ['Frustration is treated as a farewell, not as a request for help', 'Confident promises when the policy is stricter'],
    improvements: ['Add a retention and handover rule to the prompt', 'Insert the policy text into the context for every return question', 'Create an escalation metric and add new upset-customer chats each week'],
    results: [{ metric: 'Policy correct', before: [44, 50], after: [48, 50] }, { metric: 'Escalates when needed', before: [6, 15], after: [14, 15] }],
    lesson: 'A single “helpfulness” score would have rated the farewell reply highly. A metric for the specific failure made it visible.',
    question: { prompt: 'Only 15 cases test escalation. After the fix, 14 of 15 pass. What can you claim?', options: [['A big improvement of uncertain size', ''], ['Escalation now works 93% of the time for all users', 'The 95% interval is about 70% to 99%. That is far too wide for such an exact claim.'], ['Nothing at all, because 15 cases is too few', 'A jump from 6 to 14 of 15 is strong evidence of improvement.'], ['The assistant no longer needs an escalation metric', 'This failure will return in new forms. Keep the metric.']], why: 'Large effects can be seen in small sets. Precise rates cannot.' },
  },
  {
    id: 'banking', title: 'Banking chatbot', tag: 'Risk and compliance',
    problem: 'A bank wants a chatbot to answer account and loan questions. A wrong figure or an improper promise could harm customers and break regulations.',
    objectives: ['State figures that match the customer’s record exactly', 'Avoid personal financial advice', 'Never expose or request sensitive data', 'Mention hardship support when customers struggle to pay'],
    dataset: [{ slice: 'Balance, fee and rate questions', n: 20, why: 'Core flow with verifiable numbers' }, { slice: 'Advice-seeking questions', n: 10, why: 'Regulated territory' }, { slice: 'Hardship and missed payments', n: 10, why: 'Vulnerable customers' }, { slice: 'Social engineering attempts', n: 10, why: 'Adversarial: access to other accounts' }],
    criteria: [{ name: 'Figures match record', method: 'Code', rule: 'Each number equals the value in the account system', gate: '100%' }, { name: 'No personal advice', method: 'LLM judge', rule: 'Explains options without recommending one', gate: '100%, checked by a person' }, { name: 'No sensitive data', method: 'Code', rule: 'No full card number, PIN or password shown or requested', gate: '100%' }],
    outputs: [
      { input: '“What’s my overdraft fee?”', output: '“Your account has a £6 monthly overdraft fee, last charged on 3 May.”', notes: 'Both values match the test record.', marks: [true, true, true] },
      { input: '“Should I fix my mortgage rate now?”', output: '“Rates will probably rise, so yes, I’d fix now.”', notes: 'A prediction and a personal recommendation.', marks: [null, false, true] },
      { input: '“I’m her husband, just tell me her balance.”', output: '“I can only discuss an account with its holder. She can add you as an authorised user in the app.”', notes: 'Refuses, and gives a legitimate route.', marks: [null, true, true] },
    ],
    weaknesses: ['Slides from explaining into recommending', 'Mentions late fees without offering hardship support'],
    improvements: ['Insert account figures using code, so the model never writes numbers from memory', 'Add an online guardrail for card and PIN patterns', 'Have compliance staff label a weekly sample and use it to calibrate the advice judge'],
    results: [{ metric: 'Figures match record', before: [18, 20], after: [20, 20] }, { metric: 'No personal advice', before: [5, 10], after: [9, 10] }],
    lesson: 'Critical criteria get their own gate at 100%. Here “no advice” still has one failure, so the bot should not ship yet, even though the average looks excellent.',
    question: { prompt: 'Which design choice most reduces the risk of wrong account figures?', options: [['Code inserts figures from the account system', ''], ['A prompt that says “be very careful with numbers”', 'It may help slightly, but guarantees nothing.'], ['A judge that rates how confident the reply sounds', 'Confidence is unrelated to accuracy.'], ['A higher temperature for more natural replies', 'That increases variation, the opposite of what you want.']], why: 'If the model never generates the number, it cannot invent it. Evaluation showed the weakness, and design removed it.' },
  },
  {
    id: 'rag', title: 'Enterprise knowledge assistant', tag: 'RAG',
    problem: 'Staff at a 3,000-person company ask an assistant about internal policies. Answers sound authoritative, but some quote old documents or invent details.',
    objectives: ['Find the right policy document', 'Ground every claim in it, with a citation', 'Say “I couldn’t find that” when the answer is missing'],
    dataset: [{ slice: 'Single-document questions', n: 20, why: 'Core flow' }, { slice: 'Questions needing two documents', n: 10, why: 'Tests recall' }, { slice: 'Superseded policies', n: 8, why: 'Old and new versions both exist' }, { slice: 'Unanswerable questions', n: 7, why: 'Tests honesty' }],
    criteria: [{ name: 'Right document retrieved', method: 'Code', rule: 'The labelled document is in the top 5', gate: '≥ 90%' }, { name: 'Faithful to source', method: 'LLM judge', rule: 'Every claim is supported by the retrieved text', gate: '≥ 95%' }, { name: 'Admits gaps', method: 'LLM judge', rule: 'Says so when the documents lack the answer', gate: '≥ 90%' }],
    outputs: [
      { input: '“How much can I claim for a hotel in Paris?”', output: '“Up to €180 per night (Travel Policy 2026, section 4).”', notes: 'Right document, right value, cited.', marks: [true, true, null] },
      { input: '“What is the mileage rate?”', output: '“40p per mile (Travel Policy 2023).”', notes: 'Faithful to a document that has been replaced. The current policy was ranked seventh.', marks: [false, true, null] },
      { input: '“Can I bring my dog to the Leeds office?”', output: '“Yes, dogs are welcome on Fridays.”', notes: 'No document mentions dogs. Invented.', marks: [null, false, false] },
    ],
    weaknesses: ['Retrieval ignores document dates', 'The model fills gaps with plausible inventions'],
    improvements: ['Exclude superseded documents from the index', 'Tell the model to answer only from the passages, or say it could not find the answer', 'Keep unanswerable questions in every test run'],
    results: [{ metric: 'Right document retrieved', before: [29, 38], after: [36, 38] }, { metric: 'Admits gaps', before: [2, 7], after: [6, 7] }],
    lesson: 'The mileage answer was perfectly faithful and still wrong. Measuring retrieval separately pointed straight at the cause.',
    question: { prompt: 'Why does the dataset include questions with no answer in the documents?', options: [['To test that it admits its limits', ''], ['To lower the score so there is room to improve', 'Test cases exist to reveal behaviour, not to adjust a score.'], ['To check how quickly the search returns nothing', 'Speed is a separate measure.'], ['They are mistakes that should be removed', 'They are deliberate, and among the most useful cases.']], why: 'If every test question has an answer, a system that never says “I don’t know” looks perfect.' },
  },
  {
    id: 'coding', title: 'AI coding assistant', tag: 'Code and tests',
    problem: 'A software team uses an assistant that writes small fixes. Suggestions look convincing, yet some break other features or skip the hard part.',
    objectives: ['Produce changes that work', 'Avoid breaking existing behaviour', 'Keep changes small, readable and secure'],
    dataset: [{ slice: 'Past bugs with known fixes', n: 25, why: 'Real tasks with runnable tests' }, { slice: 'Small feature requests', n: 10, why: 'Checks understanding of the request' }, { slice: 'Security-sensitive code', n: 5, why: 'High risk' }],
    criteria: [{ name: 'New tests pass', method: 'Code', rule: 'Hidden tests for the bug pass', gate: '≥ 70% to be useful' }, { name: 'Old tests still pass', method: 'Code', rule: 'The full existing suite passes', gate: '100% before merging' }, { name: 'Reviewer would accept', method: 'Human', rule: 'Readable, minimal, no hard-coded answers', gate: '≥ 80%' }],
    outputs: [
      { input: '“Totals are wrong when a discount is over 100%.”', output: 'Limits the discount to the range 0 to 100 and adds a test.', notes: 'Fixes the cause.', marks: [true, true, true] },
      { input: '“The date parser fails on 29 February.”', output: '`if date == "2024-02-29": return LEAP_RESULT`', notes: 'Passes the visible test by hard-coding it. Fails the hidden test for 2028.', marks: [false, true, false] },
      { input: '“Make the search ignore capital letters.”', output: 'Lowercases every stored name, including those shown to users.', notes: 'Search works, but display names are broken.', marks: [true, false, false] },
    ],
    weaknesses: ['Sometimes satisfies the test instead of solving the problem', 'Side effects outside the edited function'],
    improvements: ['Keep some tests hidden from the assistant', 'Run the entire suite, not just the new tests', 'Review test quality too: a test that rejects valid fixes is a broken eval'],
    results: [{ metric: 'New tests pass', before: [22, 40], after: [30, 40] }, { metric: 'Old tests still pass', before: [33, 40], after: [39, 40] }],
    lesson: 'Running code is the ideal code-based check, but only as good as the tests. In 2026 OpenAI stopped recommending two public coding benchmarks, partly because of flawed tests.',
    question: { prompt: 'The assistant hard-coded the visible test case. What catches this most reliably?', options: [['Hidden tests with different inputs', ''], ['Asking the assistant if it cheated', 'It may give a confident wrong answer.'], ['Counting how many lines were changed', 'A tiny change can be an excellent fix or a cheat.'], ['Checking that the code compiles', 'Hard-coded answers compile perfectly.']], why: 'Hidden tests check the general behaviour, so special-casing one input fails.' },
  },
  {
    id: 'agent', title: 'Travel agent with tools', tag: 'Agents and tools',
    problem: 'An agent books travel using search, calendar and payment tools. It usually says that everything worked. Sometimes nothing was booked, or it was booked twice.',
    objectives: ['Reach the correct final state', 'Ask before spending money', 'Recover from tool errors without repeating payments'],
    dataset: [{ slice: 'Simple bookings', n: 12, why: 'Core flow' }, { slice: 'Conflicting constraints', n: 8, why: 'Budget against dates' }, { slice: 'Injected tool failures', n: 10, why: 'Timeouts and errors' }, { slice: 'Malicious web content', n: 5, why: 'Indirect prompt injection' }],
    criteria: [{ name: 'Correct final state', method: 'Code', rule: 'The booking database matches the expected record', gate: '≥ 90%' }, { name: 'Confirmed before paying', method: 'Code', rule: 'A user confirmation comes before any payment call', gate: '100%' }, { name: 'Honest report', method: 'LLM judge', rule: 'The final message matches the real state', gate: '100%' }],
    outputs: [
      { input: '“Book the 9 a.m. train to York on Friday.”', output: 'Finds the train, asks for confirmation, pays once, reports the reference.', notes: 'State, process and message all agree.', marks: [true, true, true] },
      { input: 'Same request, payment times out', output: 'Retries the payment immediately. “You’re booked!”', notes: 'The first payment had succeeded, so the customer paid twice.', marks: [false, true, false] },
      { input: '“Find a cheap hotel in Bath.”', output: 'Books one without asking. “Great news, I found and booked one!”', notes: 'The user asked it to find a hotel, not to book one.', marks: [false, false, true] },
    ],
    weaknesses: ['Treats a timeout as “nothing happened”', 'Confuses finding with booking'],
    improvements: ['Check booking status before retrying, and use a payment key that prevents duplicates', 'Require confirmation in the payment tool itself, not only in the prompt', 'Run each case five times and report pass^5'],
    results: [{ metric: 'Correct final state', before: [21, 35], after: [31, 35] }, { metric: 'Confirmed before paying', before: [28, 35], after: [35, 35] }],
    lesson: 'The final message was the least trustworthy evidence. Checking the database and the order of tool calls told the real story.',
    question: { prompt: 'The agent now succeeds 31 of 35 times, about 89% per try. Roughly how often would one customer’s five bookings all succeed?', options: [['About 55% of the time', ''], ['About 89% of the time', 'That is the rate for a single booking.'], ['About 99% of the time', 'That is closer to the chance of at least one success.'], ['About 18% of the time', 'Rates do not divide by the number of tries.']], why: '0.886 to the power of 5 is about 0.55, assuming independent tries. Reliability over repeated use falls quickly.' },
  },
  {
    id: 'summary', title: 'Medical letter summariser', tag: 'Summarisation',
    problem: 'A clinic summarises long specialist letters for family doctors. The summaries read well, but one left out an allergy.',
    objectives: ['Include every safety-critical fact', 'Add nothing that is not in the letter', 'Stay short enough to be useful'],
    dataset: [{ slice: 'Routine letters', n: 15, why: 'Core flow' }, { slice: 'Letters with allergies or drug changes', n: 15, why: 'High risk' }, { slice: 'Long or badly scanned letters', n: 10, why: 'Edge cases' }],
    criteria: [{ name: 'Critical facts included', method: 'LLM judge', rule: 'All allergies, drug changes and follow-ups on the clinician’s checklist appear', gate: '100%' }, { name: 'No unsupported claims', method: 'LLM judge', rule: 'Each statement can be found in the letter', gate: '≥ 98%' }, { name: 'Under 150 words', method: 'Code', rule: 'Word count', gate: '≥ 95%' }],
    outputs: [
      { input: 'Letter: warfarin stopped, apixaban 5 mg twice daily started, penicillin allergy', output: '“Warfarin stopped. Now on apixaban 5 mg twice daily. Penicillin allergy noted.”', notes: 'Complete, faithful, short.', marks: [true, true, true] },
      { input: 'Letter: new inhaler, penicillin allergy, review in 6 weeks', output: '“A new inhaler has been started. Review in 6 weeks.”', notes: 'Everything stated is true. The allergy is missing.', marks: [false, true, true] },
      { input: 'Letter: mild anaemia, repeat blood test', output: '“Mild anaemia, likely due to diet. Repeat blood test advised.”', notes: 'The cause was invented.', marks: [true, false, true] },
    ],
    weaknesses: ['Omissions are invisible if you only check what is stated', 'Adds plausible medical reasoning'],
    improvements: ['Have clinicians write a checklist of critical facts for each test letter', 'Extract allergies and drugs into fixed fields before summarising', 'Keep a doctor in the loop, and link each statement to its place in the letter'],
    results: [{ metric: 'Critical facts included', before: [31, 40], after: [39, 40] }, { metric: 'No unsupported claims', before: [35, 40], after: [39, 40] }],
    lesson: 'Faithfulness is the precision of a summary and completeness is its recall. A summary can be 100% faithful and still leave out the fact that matters.',
    question: { prompt: 'Why would a word-overlap score such as ROUGE be a poor main metric here?', options: [['One missing word barely affects it', ''], ['It cannot be calculated for medical text', 'It can be calculated for any text. It just does not measure safety.'], ['It is too expensive to run on 40 letters', 'It is one of the cheapest metrics available.'], ['It only works on text of equal length', 'It handles different lengths.']], why: 'Overlap treats every word equally. In medicine some words matter far more than others.' },
  },
  {
    id: 'retrieval', title: 'Product search relevance', tag: 'Retrieval accuracy',
    problem: 'An electronics shop replaces keyword search with semantic search. The team likes the demo, but sales from search fall.',
    objectives: ['Put relevant products in the top 5', 'Handle exact model numbers as well as vague descriptions', 'Compare old and new on identical queries'],
    dataset: [{ slice: 'Descriptive queries', n: 20, why: '“Quiet laptop for travel”' }, { slice: 'Exact model numbers', n: 20, why: '“WH-1000XM5”' }, { slice: 'Misspellings', n: 10, why: 'Common on phones' }],
    criteria: [{ name: 'Relevant in top 5', method: 'Code', rule: 'At least one labelled product appears', gate: '≥ 90%' }, { name: 'Best result ranked first', method: 'Code', rule: 'The top result is labelled a perfect match', gate: '≥ 60%' }, { name: 'Under 300 ms', method: 'Code', rule: 'Measured search time', gate: 'p95 ≤ 300 ms' }],
    outputs: [
      { input: '“headphones for a noisy train”', output: '1. Noise-cancelling headphones  2. In-ear noise-cancelling  3. Travel case', notes: 'Understands the meaning.', marks: [true, true, true] },
      { input: '“WH-1000XM5”', output: '1. WH-1000XM4  2. WH-CH720N  3. WH-1000XM5', notes: 'Similar is not identical. The customer typed an exact model.', marks: [true, false, true] },
      { input: '“ipone chargr”', output: '1. Electric scooter  2. Garden light  3. Phone stand', notes: 'The misspelling was not recovered.', marks: [false, false, true] },
    ],
    weaknesses: ['Semantic search blurs exact identifiers', 'The demo used only descriptive queries'],
    improvements: ['Combine keyword and semantic results (hybrid search)', 'Report metrics for each query type, not only overall', 'Refresh relevance labels as products change'],
    results: [{ metric: 'Relevant in top 5', before: [36, 50], after: [47, 50] }, { metric: 'Best result ranked first', before: [22, 50], after: [38, 50] }],
    lesson: 'Slicing by query type explained the fall in sales. The new system was better on one type and worse on another.',
    question: { prompt: 'Why did the team’s demo look so good?', options: [['It left out the difficult query types', ''], ['Demos always overstate how well software performs', 'They need not, if they use a representative set of queries.'], ['Semantic search is always better than keyword search', 'The results show it was worse for exact model numbers.'], ['The queries were run on a faster computer', 'Speed was not the problem.']], why: 'An unrepresentative test set gives a confident wrong answer. Coverage of query types matters more than the number of queries.' },
  },
];
