<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="src/assets/brand/tiben-logo-white-text.png"><img src="src/assets/brand/tiben-logo-dark-text.png" alt="TiBen AI Academy" width="300"></picture></p>

# AI Evals Learning Lab

A free interactive course on evaluating AI products, from [TiBen AI Academy](https://tibenai.in). It assumes no prior experience.

<p align="center"><a href="https://arulbenjaminchandru.github.io/ai-evals-learning-lab/"><img src="https://img.shields.io/badge/Start_the_course-free,_no_sign--up-20C3AF?style=for-the-badge&labelColor=0B1F3A" alt="Start the course: free, no sign-up"></a></p>

[![The course dashboard](docs/dashboard.png)](https://arulbenjaminchandru.github.io/ai-evals-learning-lab/)

## For learners

Open **https://arulbenjaminchandru.github.io/ai-evals-learning-lab/** in any modern browser, on a computer or phone. There is nothing to install.

| Go to | What you do there |
| --- | --- |
| [Lessons](https://arulbenjaminchandru.github.io/ai-evals-learning-lab/#/learn) | Work through 12 modules in order, about 5 hours in total |
| [Playground](https://arulbenjaminchandru.github.io/ai-evals-learning-lab/#/playground) | Try 15 hands-on experiments |
| [Metrics lab](https://arulbenjaminchandru.github.io/ai-evals-learning-lab/#/metrics) | Change the numbers and see precision, recall and other scores respond |
| [Case studies](https://arulbenjaminchandru.github.io/ai-evals-learning-lab/#/cases) | See how seven AI products were evaluated |
| [Quizzes](https://arulbenjaminchandru.github.io/ai-evals-learning-lab/#/quizzes) | Check what you remember |
| [Final assessment](https://arulbenjaminchandru.github.io/ai-evals-learning-lab/#/assessment) | Answer 30 questions; the default pass mark is 75% |
| [Certificate](https://arulbenjaminchandru.github.io/ai-evals-learning-lab/#/certificate) | Print it once you finish every lesson and pass the assessment |
| [Glossary](https://arulbenjaminchandru.github.io/ai-evals-learning-lab/#/glossary) | Look up a term |

Your progress is saved only in the browser you use. Keep to the same browser and device, and don't clear its site data until you have your certificate.

The syllabus is adapted from [AI Evals for Everyone](https://github.com/aishwaryanr/awesome-generative-ai-guide/tree/main/free_courses/ai_evals_for_everyone) by Aishwarya Naresh Reganti and Kiriti Badam, with added research. See [Credits](#credits).

Everything runs in the browser. There is no backend, account or API key, and progress is saved in the browser's local storage.

## Run it on your own computer

This part is for developers. Learners can use the link above.

You need [Node.js](https://nodejs.org) 20 or later.

```
git clone https://github.com/arulbenjaminchandru/ai-evals-learning-lab.git
cd ai-evals-learning-lab
npm install
npm run dev
```

Open the address it prints, normally http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development |
| `npm test` | Runs the unit and content tests |
| `npm run build` | Checks types and writes the finished site to `dist/` |
| `npm run preview` | Serves the finished site from `dist/` |

Every push to `main` is tested, built and published to GitHub Pages by [deploy.yml](.github/workflows/deploy.yml).

To publish somewhere else, upload the contents of `dist/` to any static host. Links use the `#` part of the address, so no server rules are needed and a subfolder works. Opening `dist/index.html` by double-clicking will not work, because browsers block module scripts on `file://` pages. Use `npm run preview`.

## What is inside

- **12 modules, 29 lessons.** Each lesson has seven steps: plain explanation, why it matters, visual, example, interactive exercise, questions, takeaways.
- **Playground** (15 experiments), **Metrics lab** (5 tools) and a **nine-stage pipeline**.
- **7 case studies**, **6 quiz sets** and a **30-question final assessment**.
- **Glossary**, **references** and a printable **certificate**.

![A precision and recall workbench in the metrics lab](docs/metrics-lab.png)

## Change the content

All teaching content is in `src/content/`. You don't need to touch any components.

| To change | Edit |
| --- | --- |
| Lessons and their questions | `modules/m01.ts` to `m12.ts` |
| Quizzes, assessment, case studies | `quizzes.ts`, `assessment.ts`, `cases.ts` |
| Glossary, sources | `glossary.ts`, `references.ts` |
| Guide-to-lesson map shown on the About page | `contentMap.ts` |
| Academy name, course name and links | `../brand.ts` |
| Brand colours, logos | `tailwind.config.js`, `src/assets/brand/` |

Rules to know:

- In multiple-choice questions the **first option is the correct one**. The app shuffles them.
- Text supports `**bold**`, `` `code` ``, `[[glossary-id|shown text]]` and `{{reference-id}}`.
- Run `npm test` after editing. It catches broken references, duplicate ids, empty lessons, unmapped lessons, and answers that are given away by their length.

## Code layout

| Folder | Contents |
| --- | --- |
| `src/content/` | Teaching content, with types in `types.ts` |
| `src/data/` | Sample data for the simulations |
| `src/lib/stats.ts` | Statistics: precision, recall, kappa, Wilson and Newcombe intervals, McNemar |
| `src/components/sims/` | Interactive exercises, listed in `registry.tsx` |
| `src/components/quiz/` | Question display, grading and assessment scoring |
| `src/components/viz/` | Diagrams and charts |
| `src/state/` | Progress storage and course statistics |
| `src/pages/`, `src/components/layout/` | Pages and navigation |

The pass mark defaults to 75%. Learners can change it. It is a setting for this site, not an industry standard.

See [docs/REPORT.md](docs/REPORT.md) for syllabus coverage, added research, tests and known limitations.

## Credits

- Interactive course by [TiBen AI Academy](https://tibenai.in), founded by Arul Benjamin Chandru.
- Syllabus adapted from **AI Evals for Everyone** by Aishwarya Naresh Reganti and Kiriti Badam, used under the MIT licence. They are not affiliated with TiBen AI Academy and have not endorsed this version. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

The TiBen AI Academy name and logo belong to TiBen AI Academy.
