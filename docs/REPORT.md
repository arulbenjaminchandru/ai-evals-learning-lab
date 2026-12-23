# Project report

Completed on 23 December 2026.

## Syllabus coverage

The guide is a five-page summary of [AI Evals for Everyone](https://github.com/aishwaryanr/awesome-generative-ai-guide/tree/main/free_courses/ai_evals_for_everyone) by Aishwarya Naresh Reganti and Kiriti Badam. Every chapter of it is taught. The full topic-by-topic map is on the site's **About this course** page, and a test checks that it covers every lesson.

| Guide section | Module |
| --- | --- |
| Chapter 1: What are AI evals? | 1 |
| Chapter 2: Model vs. product evaluations | 2 |
| Chapter 3: The evaluation framework | 3 |
| Chapter 4: Reference datasets | 4 |
| Chapter 5: Implementing metrics | 5 |
| Chapters 6 and 7: Production and monitoring | 7 |
| Chapter 8: The complete process | 10 |
| Chapter 9: Misconceptions (all nine) | 11 |
| Hands-on: Arize Phoenix, Parts 1 to 3 | 12 |

Modules 6, 8 and 9 are added.

## Added beyond the guide

| Topic | Why |
| --- | --- |
| Reference-based and reference-free checks | Makes "code-based checks" concrete |
| Judge biases, kappa | The guide says judges have bias, but not which kinds or how to measure agreement |
| Precision, recall, F1, thresholds | Needed to calibrate judges and tune guardrails |
| Confidence intervals, paired comparison | Shows what a 50-case dataset can and cannot prove |
| RAG, hallucination, agents | The guide's own demonstration evaluates an agent that uses search |
| Prompt injection, fairness, safety | Extends the guide's guardrail and safety themes |
| Regression suites, release gates | Turns Chapter 8 into a daily practice |

Claims carry one of four labels: established, industry practice, research finding, or illustrative.

## Points in the guide that were clarified

- **Metric count:** Chapter 4 says 2 to 4 and Chapter 9 says 5 to 6. Taught as two stages, and as guidance.
- **Reference dataset:** the guide includes actual responses. The course stores them with each run, so versions can be compared.
- **Humans as the "gold standard":** kept, with the caveat that reviewers disagree.
- **Non-determinism:** separated from prompt sensitivity, which the guide's example describes.
- **"Always use code":** kept, on condition that the code measures what you care about.
- **String-matching guardrails:** kept, with their limits.
- **Dated details:** LMArena is now Arena, GPT-4o is no longer the judge in Phoenix's examples, and `auto_instrument=True` only covers installed packages.

## Tests performed

| Test | Result |
| --- | --- |
| Unit and content tests (`npm test`) | 39 of 39 pass |
| Type check and production build | Pass |
| All 87 addresses at 1280, 768 and 375 px: crashes, errors, overflow, dead internal links, unlabelled controls | No problems |
| Stress test of interactives on 60 pages: every slider to both ends, buttons clicked in turn (621 actions on desktop, 660 on mobile) | No crashes, invalid numbers or overflow |
| Full learner journey: 29 lessons, 87 lesson questions, 25 quiz questions, two assessment attempts (66% fail, 90% pass) | Pass |
| Progress after reload, and an unfinished assessment after reload | Kept |
| Certificate locked until all lessons are complete and the assessment is passed; locks again if the pass mark is raised above the score | Pass |
| Certificate printed to PDF through Microsoft Edge | One A4 page |
| Reduced motion, compared with normal mode in Microsoft Edge | Diagrams stop advancing by themselves, page movement stops, and no text stays hidden |
| Finished build in `dist/`: all 87 addresses plus one deliberately wrong one | No errors or missing files; the wrong address shows the "not found" page |
| Text contrast | 4.6:1 or higher for every text colour on every background |

Problems found by testing and fixed:

- Two open tabs could overwrite each other's progress.
- The correct answer was the longest option in 74% of questions, which gave it away. A test now keeps this below 40%.
- Three simulation notes did not match what the simulations calculate.
- Simulation takeaways were shown before the learner had tried anything. They are now revealed on request.
- The printed certificate had black margins.

## Known limitations

- **Simulations are simulations.** No AI model is called. Each tool says whether its results are preset or calculated.
- **The Phoenix code was not run.** It follows the Phoenix documentation as read in December 2026. Running it needs your own Phoenix instance and model key.
- **Browsers:** tested in Chromium only. Not tested in Firefox or Safari, on a physical phone, or with a screen reader.
- **Links:** external links were checked in December 2026 and may change.
- **Lesson times** are estimates. They have not been measured with learners.
- **Progress** lives in one browser. It does not sync between devices, and clearing browser data removes it.
- **The certificate** is a personal record, not an accredited qualification. The answers can be found in the site's code, so do not use it as a secure exam.
- **Reviewed by its author only.** A subject expert and a few real beginners should review it before you use it formally.
