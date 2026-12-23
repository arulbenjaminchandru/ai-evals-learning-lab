import type { Module } from '../types';
export const m06: Module = {
  id: 'reading-results', n: 6, title: 'Reading Results Correctly', tagline: 'Precision, recall and knowing when a difference is real', source: 'Enrichment, supporting Chapters 5 and 9',
  objectives: ['Read a confusion matrix and calculate precision, recall and F1', 'Explain when accuracy misleads', 'Use a confidence interval before claiming an improvement'],
  summary: 'Accuracy hides rare failures. Precision and recall show the two ways a check can be wrong, and a threshold trades one for the other. Every score from a sample is uncertain, so show an interval before you claim that something improved.',
  lessons: [
    {
      id: 'confusion', title: 'Confusion matrix, precision, recall and F1', minutes: 12, origin: 'added',
      simple: [
        'Any check that says “fail” or “pass” can be wrong in two ways: it can raise a false alarm, or miss a real problem. A **confusion matrix** counts both.',
        'In this course **positive means “flagged as a failure”**, because failures are what we are hunting for.',
        { table: { head: ['', 'Really a failure', 'Really fine'], rows: [['Flagged', '**True positive**: caught it', '**False positive**: false alarm'], ['Not flagged', '**False negative**: missed it', '**True negative**: rightly left alone']] } },
        { list: ['**Accuracy**: of everything, how much was right? (TP + TN) ÷ all', '**Precision**: of what was flagged, how much was really bad? TP ÷ (TP + FP)', '**Recall**: of all real failures, how many were caught? TP ÷ (TP + FN)', '**F1**: one number that is high only if precision and recall are both high. 2TP ÷ (2TP + FP + FN)'] },
        { note: 'analogy', title: 'A smoke alarm', body: 'An alarm that rings whenever you make toast has poor **precision**. One that sleeps through a real fire has poor **recall**. You would accept some burnt toast to be sure of the fire.' },
      ],
      why: [
        '**Accuracy misleads when failures are rare.** If 2% of replies are harmful, a check that never flags anything is 98% accurate and completely useless.',
        'Which error matters more depends on the job. A medical safety check should favour recall. A check that wakes an engineer at 3 a.m. needs good precision, or people will start ignoring it {{google-ml}}.',
        { note: 'caution', title: 'Say what “positive” means', body: 'Some teams define positive as “good answer”. Precision and recall then describe something else entirely. Always state the definition next to the number.' },
      ],
      visual: { kind: 'split', caption: 'Moving a threshold trades one kind of error for the other', left: { title: 'Strict: flag more', tone: 'violet', items: ['Catches more real failures (recall rises)', 'More false alarms (precision usually falls)', 'Suits safety, medical and fraud checks'] }, right: { title: 'Lenient: flag less', tone: 'blue', items: ['Fewer false alarms (precision usually rises)', 'Misses more failures (recall falls)', 'Suits paging, blocking and costly follow-up'] } },
      example: [
        'A policy check reviews 200 replies. 20 of them really break policy. It flags 25, and 15 of those are real.',
        { list: ['TP = 15, FP = 10, FN = 5, TN = 170', 'Accuracy = (15 + 170) ÷ 200 = **92.5%**', 'Precision = 15 ÷ 25 = **60%**', 'Recall = 15 ÷ 20 = **75%**', 'F1 = 30 ÷ (30 + 10 + 5) = **66.7%**'] },
        '“92.5% accurate” sounds ready to ship. “Misses one in four policy breaches” starts a very different conversation. Both are true.',
      ],
      exercise: { sim: 'threshold', intro: 'Move the threshold on 24 scored replies. Watch each one change cell, and find a setting that suits a medical product.' },
      check: [
        { id: 'l61a', type: 'number', prompt: 'A check flags 50 replies. 40 of them are real failures. What is its precision?', answer: 80, tolerance: 0.5, unit: '%', why: 'Precision = 40 ÷ 50 = 80%. To find recall you would also need to know how many failures it missed.' },
        { id: 'l61b', type: 'mcq', prompt: 'For a check that must catch dangerous medical advice, which number deserves most attention?', options: [['Recall on dangerous replies', ''], ['Overall accuracy', 'Dangerous replies are rare, so accuracy can look high while they slip through.'], ['Precision on dangerous replies', 'It matters, but a false alarm costs a review. A miss could harm someone.'], ['Average response length', 'Length says nothing about danger.']], why: 'A miss (false negative) is the costly error here, and recall measures misses. Keep an eye on precision so that reviewers are not overwhelmed.' },
        { id: 'l61c', type: 'scenario', scenario: 'Out of 1,000 replies, 10 are harmful. A filter flags nothing at all.', prompt: 'Which statement is right?', options: [['Accuracy is 99% and recall is 0%', ''], ['Accuracy is 0% and recall is 99%', 'This is the wrong way round. 990 harmless replies were rightly left alone.'], ['Accuracy and recall are both 99%', 'It caught none of the 10 harmful replies, so recall is zero.'], ['Precision is 100% and recall is 0%', 'With nothing flagged, precision is 0 ÷ 0. It is undefined.']], why: '990 of 1,000 decisions were right, yet every harmful reply got through. This is the accuracy trap.' },
      ],
      takeaways: ['Precision is about false alarms. Recall is about misses.', 'Accuracy misleads when failures are rare.', 'State what “positive” means, then choose a threshold based on the cost of each error.'],
      refs: ['google-ml', 'sklearn'],
    },
    {
      id: 'uncertainty', title: 'Is the improvement real?', minutes: 11, origin: 'added',
      simple: [
        'Your test set is a **sample** of everything users might ask. A different sample would give a slightly different score. A **confidence interval** shows how far the score could reasonably be from the true rate.',
        'Suppose 40 of 50 cases pass. The score is 80%, but the 95% interval runs from about 67% to 89%. With 500 cases and the same score, it narrows to about 76% to 83%.',
        { note: 'analogy', title: 'Tasting soup', body: 'One spoonful tells you if the soup is far too salty. It cannot tell you whether today’s is 2% saltier than yesterday’s. For that you need more careful tasting.' },
      ],
      why: [
        'Teams regularly celebrate a move from 80% to 84% that is only noise, then get confused when it disappears. The reverse is worse: a real drop gets dismissed as noise.',
        { list: ['**Show an interval** next to every score.', '**Use the same cases** for both versions and compare case by case. This paired comparison removes much of the noise {{anth-stats}}.', '**Repeat runs** when outputs vary. Report the rate over all runs, not the best one.', '**Beware related cases.** Ten questions about one document are not ten independent pieces of evidence.'] },
        { note: 'nuance', title: 'What a 95% interval really means', evidence: 'established', body: 'If you repeated the sampling many times, about 95% of intervals built this way would contain the true rate. It does not cover other problems, such as a test set that fails to represent your users. No formula fixes an unrepresentative sample.' },
        { note: 'nuance', title: 'Significant is not the same as important', evidence: 'established', body: 'With enough cases a 0.3-point gain can be statistically significant and not worth the extra cost. Decide in advance what size of improvement matters to users.' },
      ],
      visual: { kind: 'bars', caption: 'Width of the 95% Wilson interval, in percentage points, for a true score of 80%. Calculated, not estimated. More cases help, but with diminishing returns.', dims: ['50 cases', '200 cases', '500 cases', '2,000 cases'], series: [{ name: 'Interval width (points)', tone: 'cyan', values: [21.8, 11.0, 7.0, 3.5] }] },
      example: [
        'Prompt B passes 42 of 50. Prompt A passed 38 of the same 50. That is 84% against 76%.',
        'Compare case by case: B fixed 6 failures and broke 2 cases that A handled. An exact paired test on those 8 changes gives p ≈ 0.29, so a split like this is quite likely even if the prompts are equally good.',
        { note: 'tip', title: 'The sensible conclusion', body: '“B looks promising, and we can’t tell yet.” Read the 2 new failures, add cases, and run again. That is a perfectly good result to report.' },
      ],
      exercise: { sim: 'confidence', intro: 'Set the true quality of two versions and the number of cases. Run the experiment repeatedly and see how often you would have been misled.' },
      check: [
        { id: 'l62a', type: 'scenario', scenario: 'Version A scores 80% and version B scores 84%, each on 50 cases. Someone writes “B is 4 points better” in the launch note.', prompt: 'What is the fairest response?', options: [['The sample is too small to say that', ''], ['It is right, because 84 is bigger than 80', 'The observed score is higher. The true rate may not be.'], ['It is wrong, because B must be worse', 'Nothing here suggests that B is worse.'], ['Scores from AI systems can never be compared', 'They can, with enough cases and a paired comparison.']], why: 'Four points of 50 cases is two cases. That is well inside the range of ordinary sampling noise.' },
        { id: 'l62b', type: 'mcq', prompt: 'Which change most improves a comparison between two prompts, at no extra cost in test cases?', options: [['Running both on the same cases', ''], ['Giving each prompt its own set of cases', 'Then differences between the sets are mixed up with differences between prompts.'], ['Reporting only the best of several runs', 'This inflates the score and hides variability.'], ['Rounding the scores to whole numbers', 'Rounding hides precision. It does not add any.']], why: 'Pairing removes the variation caused by some cases being harder than others.' },
        { id: 'l62c', type: 'tf', prompt: 'A narrow confidence interval proves that your test set represents real users.', answer: false, why: 'The interval only covers sampling noise. Ten thousand unrepresentative cases give a very precise answer to the wrong question.' },
      ],
      takeaways: ['Every score from a sample has uncertainty. Show it.', 'Compare versions on the same cases, pair by pair.', 'More cases narrow the interval, but cannot fix an unrepresentative set.'],
      refs: ['anth-stats', 'miller', 'nist-ci'],
    },
  ],
};
