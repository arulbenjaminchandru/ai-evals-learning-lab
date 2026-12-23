import type { Module } from '../types';
export const m07: Module = {
  id: 'production', n: 7, title: 'Production Deployment and Monitoring', tagline: 'What to do once real users arrive', source: 'Chapters 6 and 7',
  objectives: ['Compare offline validation with online monitoring', 'Filter logs to find the conversations worth reading', 'Decide what to block immediately and what to analyse later'],
  summary: 'Offline evals test a fixed dataset before release. Online monitoring watches live traffic. Together they form a flywheel: production failures become new test cases. Filter logs, keep cheap checks broad, use guardrails for harm, and keep looking for what you did not expect.',
  lessons: [
    {
      id: 'offline-online', title: 'Offline, online and the data flywheel', minutes: 9, origin: 'pdf',
      simple: [
        '**Offline evaluation** runs your system on a fixed dataset before users see a change. **Online monitoring** watches what happens with live, unpredictable traffic.',
        { table: { head: ['', 'Offline validation', 'Online monitoring'], rows: [['Question', 'Is this version good enough to release?', 'How is it behaving with real people?'], ['Data', 'Fixed cases with expected behaviour', 'Live traffic, usually without a known right answer'], ['Strength', 'Repeatable and safe', 'Real, current and surprising'], ['Weakness', 'Only covers what you thought of', 'A failure has already reached a user']] } },
        'Join them and you get a **data flywheel**: flagged production failures become new offline test cases, and the product gets stronger with every turn.',
        { note: 'analogy', title: 'A flight simulator and a flight recorder', body: 'Pilots rehearse known emergencies in a simulator. Recorders capture what really happened in the air. Each surprise from a real flight becomes a new simulator exercise.' },
      ],
      why: [
        'Neither side is enough. Offline sets cannot contain situations you have not imagined, and relying on production alone means that customers are your testers.',
        { note: 'nuance', title: 'Where A/B tests fit', evidence: 'practice', body: 'An A/B test is a form of online evaluation. It shows some users version B and compares outcomes. It measures real impact but takes time and exposes people to risk, so pass your offline evals first. A **canary release** sends a small share of traffic to a new version to limit the damage if it goes wrong {{canary}}.' },
      ],
      visual: { kind: 'loop', centre: 'Data flywheel', caption: 'Production failures strengthen the tests for the next release', nodes: [
        { label: 'Offline evals', tone: 'teal', detail: 'Run the reference dataset. Release only if thresholds pass.' },
        { label: 'Release', tone: 'blue', detail: 'Start with a small share of traffic if the risk is significant.' },
        { label: 'Monitor', tone: 'cyan', detail: 'Watch cheap checks and user signals on live traffic.' },
        { label: 'Flag failures', tone: 'warn', detail: 'Pick out conversations that look wrong and read them.' },
        { label: 'Add to dataset', tone: 'good', detail: 'Write the expected behaviour and add the case, with personal data removed.' },
      ] },
      example: [
        'A travel assistant passes all 60 offline cases. In week one, monitoring shows many retries in chats that include “visa”.',
        'Reading ten of them reveals the pattern: users ask about visa rules, and the assistant answers about paying by Visa card. No one had thought of it. The team adds six visa cases, fixes the prompt, and the suite now guards against that failure for good.',
      ],
      exercise: { sim: 'sort-online', intro: 'Decide whether each activity is offline validation, online monitoring, or the flywheel link between them.' },
      check: [
        { id: 'l71a', type: 'mcq', prompt: 'What makes the flywheel turn?', options: [['Production failures become offline test cases', ''], ['Offline cases are deleted after each launch', 'They should stay, to guard against old failures returning.'], ['Users are asked to write the test cases', 'Users supply behaviour. The team writes the expected result.'], ['The model retrains itself every night', 'The flywheel improves tests and product. It does not require retraining.']], why: 'Each real surprise becomes a permanent check, so the same failure is caught before release next time.' },
        { id: 'l71b', type: 'tf', prompt: 'Online evaluation is always better than offline, because it uses real users.', answer: false, why: 'By the time online monitoring sees a failure, a user has already experienced it. Offline evals prevent known failures. Online evals reveal unknown ones.' },
        { id: 'l71c', type: 'scenario', scenario: 'You have a risky new prompt that passed offline evals.', prompt: 'What is a sensible next step?', options: [['Release to a small share of traffic', ''], ['Release to everyone and wait for complaints', 'This exposes everyone to an unknown risk.'], ['Never release anything that is risky', 'Then nothing improves. Limit the exposure instead.'], ['Run the same offline cases another ten times', 'Repeats measure variation, but cannot reveal situations missing from the set.']], why: 'A canary gives real evidence and limits the number of people affected if something is wrong.' },
      ],
      takeaways: ['Offline protects against known failures. Online reveals new ones.', 'Feed flagged production failures back into the dataset.', 'Limit exposure with canary releases when risk is high.'],
      refs: ['canary', 'anth-agents', 'phoenix'],
    },
    {
      id: 'log-filtering', title: 'Finding the needle: log filtering and metric choice', minutes: 10, origin: 'pdf',
      simple: [
        'A busy product creates thousands of conversations a day, and almost all are fine. **Smart log filtering** picks out the few worth reading, using:',
        { list: ['**Business logic**: refunds over a limit, mentions of “lawyer”, a failed tool call', '**Explicit signals**: thumbs down, a complaint, a low rating', '**Implicit signals**: retrying the same question, rephrasing, leaving halfway through'] },
        '**Strategic metric selection** solves the matching cost problem. Run fast, cheap checks on everything. Save slow, expensive metrics for places where a rare error would hurt.',
        { note: 'analogy', title: 'Airport security', body: 'Everyone walks through the scanner: quick, cheap, broad. A few bags get opened: slow, costly, targeted. Opening every bag would close the airport.' },
      ],
      why: [
        'Reading everything is impossible and running every judge on every trace is expensive. But filters have a blind spot: **they only find what you told them to look for**. Most unhappy users never press thumbs down.',
        { note: 'tip', title: 'Always add a random sample', evidence: 'established', body: 'Review a small random slice as well as filtered logs. It is the only fair way to estimate your overall failure rate, and the only way to notice problems your filters miss. A failure rate calculated from flagged logs alone will look far worse than reality.' },
      ],
      visual: { kind: 'stack', caption: 'Cost rises as volume falls. Each layer sees less traffic but looks harder.', levels: [
        { label: 'Code checks', tag: 'Every trace', tone: 'blue', detail: 'Format, latency, tool errors, banned terms. Nearly free.' },
        { label: 'User and business signals', tag: 'Every trace', tone: 'cyan', detail: 'Thumbs, retries, drop-offs, high-value actions.' },
        { label: 'LLM judges', tag: 'Flagged + a random sample', tone: 'teal', detail: 'Policy compliance, escalation quality, groundedness.' },
        { label: 'Human review', tag: 'A handful a day', tone: 'violet', detail: 'The strangest, riskiest or most disputed conversations.' },
      ] },
      example: [
        'Illustrative numbers for a product with 10,000 chats a day, of which 200 have a real problem:',
        { table: { head: ['Plan', 'Chats reviewed', 'Problems found', 'What you learn'], rows: [['Read 200 at random', '200', 'about 4', 'A fair estimate of the failure rate (2%)'], ['Read 200 that match filters', '200', 'about 70', 'Many failures to fix, but no fair rate'], ['150 filtered + 50 random', '200', 'about 54', 'Both: plenty to fix, plus an honest baseline']] } },
      ],
      exercise: { sim: 'logs', intro: 'Choose filters for 60 conversations. Try to find most of the real problems without reading everything.' },
      check: [
        { id: 'l72a', type: 'match', prompt: 'What kind of signal is each one?', pairs: [['Thumbs down', 'Explicit user signal'], ['Asks the same thing three times', 'Implicit user signal'], ['Refund above the approval limit', 'Business rule']], why: 'Explicit signals are stated by the user. Implicit ones are inferred from behaviour. Business rules come from your own policies.' },
        { id: 'l72b', type: 'mcq', prompt: 'Why review some random conversations as well as flagged ones?', options: [['To see what the filters are missing', ''], ['To make the dashboard look healthier', 'Mixing the two to change a headline number would mislead people.'], ['Because flagged logs are usually wrong', 'Flagged logs are where most of the findings are.'], ['Because random logs cost less to read', 'Each one takes the same time to read.']], why: 'Filters reflect what you already suspect. A random sample is unbiased, so it can surprise you.' },
        { id: 'l72c', type: 'scenario', scenario: 'A judge costs $0.02 per trace. You have 50,000 traces a day and want to run it on every one.', prompt: 'What is the best first question?', options: [['Would a filter and a sample do?', ''], ['Can we find room for another ten judges?', 'That multiplies a $1,000 daily bill without a reason.'], ['Can we turn off all of our monitoring?', 'You would lose sight of real failures.'], ['Can users be charged for the evaluation?', 'It dodges the question of whether full coverage is needed.']], why: 'Full coverage costs $1,000 a day. Often a filter and a random sample give nearly the same insight for a fraction of that. Full coverage is justified when missing even one failure is very costly.' },
      ],
      takeaways: ['Filter with business rules plus explicit and implicit user signals.', 'Run cheap checks broadly and expensive ones selectively.', 'Always add a random sample, to see what filters miss.'],
      refs: ['phoenix', 'otel', 'claude-docs'],
    },
    {
      id: 'guardrails', title: 'Guardrails, flywheels and continuous discovery', minutes: 9, origin: 'pdf',
      simple: [
        'Some failures must be stopped **before** the user sees them. Others can be studied later. That gives two tools:',
        { list: ['A **guardrail** runs online, in the request path. It is fast and cheap, and can block, rewrite or escalate.', 'The **offline flywheel** runs afterwards. It can be slow and thorough, and it finds root causes.'] },
        '**Continuous discovery** is the third habit: use live conversations to notice new topics, changing behaviour and blind spots that no test before launch could have predicted.',
        { note: 'analogy', title: 'A kitchen', body: 'The chef at the pass stops a plate with a hair on it (guardrail). The weekly tasting session works out why the sauce is bland (flywheel). Listening to what diners ask for shapes next month’s menu (discovery).' },
      ],
      why: [
        'Every guardrail adds delay, and every guardrail is sometimes wrong. A false alarm blocks a good answer, which is a failure the user sees. So keep them for harm that cannot be undone, and send everything else to the flywheel.',
        { note: 'caution', title: 'String matching is a start, not a safety system', evidence: 'practice', body: 'The guide mentions string matching as a fast guardrail. It is excellent for fixed patterns such as card numbers. It is weak for meaning: a list of banned words misses rephrased harm and blocks innocent text. Serious products add small trained classifiers and test both error types.' },
      ],
      visual: { kind: 'flow', caption: 'One response, two paths', nodes: [
        { label: 'Response', tone: 'cyan', detail: 'The model has produced an answer. The user has not seen it yet.' },
        { label: 'Guardrail', tone: 'bad', detail: 'A fast check for serious harm: leaked data, unsafe content, forbidden promises.' },
        { label: 'User', tone: 'good', detail: 'Sees the answer, or a safe fallback if it was blocked.' },
        { label: 'Log', tone: 'blue', detail: 'Everything is recorded, including what was blocked and why.' },
        { label: 'Flywheel', tone: 'teal', detail: 'Slower analysis: judges, people, root causes, new test cases.' },
      ] },
      example: [
        { table: { head: ['Problem', 'Guardrail or flywheel?', 'Why'], rows: [
          ['Reply contains a full card number', '**Guardrail**', 'Serious, cannot be undone, easy to detect with a pattern'],
          ['Tone slightly too formal', '**Flywheel**', 'Harmless in one reply. Fix the prompt later'],
          ['Promises a refund the policy forbids', '**Guardrail** for amounts, **flywheel** for wording', 'The amount can be checked by code. Subtle phrasing needs analysis'],
          ['Users start asking about a new product', '**Discovery**', 'Not an error, but a signal about what to support next'],
        ] } },
      ],
      exercise: { sim: 'guardrail', intro: 'Choose which checks run before the user sees a reply. Balance harm blocked, good replies lost and added delay.' },
      check: [
        { id: 'l73a', type: 'mcq', prompt: 'Which check belongs in an online guardrail?', options: [['Blocking replies that contain a passport number', ''], ['Rating how warm each greeting sounds', 'A cool greeting harms nobody. Study it offline.'], ['Finding the root cause of low ratings', 'Analysis takes time and does not need to happen within a request.'], ['Choosing the product features for next quarter', 'That is discovery, done over many conversations.']], why: 'It is serious, irreversible once shown, and quick to detect. Those are the three signs of a good guardrail.' },
        { id: 'l73b', type: 'scenario', scenario: 'After adding a guardrail, harmful replies fall by 90%. But 8% of perfectly good replies are now blocked too.', prompt: 'What should the team conclude?', options: [['The false alarms are a cost to weigh and reduce', ''], ['The guardrail is a complete success', 'About one good reply in twelve being blocked is a visible failure for users.'], ['The guardrail should be removed at once', 'It prevents real harm. Improve it before throwing it away.'], ['Blocked good replies do not really count as errors', 'To the person asking, they certainly do.']], why: 'Guardrails have false positives and false negatives like any classifier. Whether 8% is acceptable depends on how bad the harm is.' },
        { id: 'l73c', type: 'tf', prompt: 'Continuous discovery is only about finding errors.', answer: false, why: 'It also reveals new topics, changing user behaviour and unmet needs, which shape the product roadmap.' },
      ],
      takeaways: ['Guardrails are fast and block serious harm before users see it.', 'Send everything else to the offline flywheel for root-cause analysis.', 'Watch live use for new needs, not only for errors.'],
      refs: ['owasp', 'nist', 'phoenix'],
    },
  ],
};
