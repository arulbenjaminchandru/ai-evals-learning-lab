/** Shape of all learning content. Edit files in src/content to change the course; no component changes needed. */

/** How strong a claim is. Shown to learners as a label. */
export type Evidence = 'established' | 'practice' | 'research' | 'illustrative';
export type Tone = 'blue' | 'cyan' | 'teal' | 'violet' | 'good' | 'warn' | 'bad';

/**
 * Inline markup allowed in any text string:
 *   **bold**   `code`   [[glossary-id|shown text]]   {{reference-id}}
 */
export type Block =
  | string
  | { h: string }
  | { list: string[]; ordered?: boolean }
  | { table: { head: string[]; rows: string[][]; caption?: string } }
  | { note: 'analogy' | 'caution' | 'nuance' | 'tip' | 'source'; title: string; body: string; evidence?: Evidence }
  | { code: string; caption: string }
  | { steps: { t: string; d: string }[] }
  | { evalRows: { input: string; expected: string; actual: string; verdict: 'pass' | 'fail' | 'partial'; why: string }[] };

export interface VisualNode { label: string; detail: string; tone?: Tone; tag?: string }
export type Visual = { caption: string } & (
  | { kind: 'flow'; nodes: VisualNode[] }
  | { kind: 'loop'; centre: string; nodes: VisualNode[] }
  | { kind: 'split'; left: { title: string; tone: Tone; items: string[] }; right: { title: string; tone: Tone; items: string[] } }
  | { kind: 'stack'; levels: VisualNode[] }
  | { kind: 'bars'; dims: string[]; series: { name: string; tone: Tone; values: number[] }[] }
);

/** options: the FIRST option is always the correct one; the app shuffles them. [text, feedback shown when chosen] */
interface QBase { id: string; prompt: string; scenario?: string; why: string; lesson?: string; topic?: string }
export type Question = QBase & (
  | { type: 'mcq'; options: [string, string][] }
  | { type: 'scenario'; options: [string, string][] }
  | { type: 'tf'; answer: boolean }
  | { type: 'match'; pairs: [string, string][] }
  | { type: 'spot'; lines: string[]; wrong: number }
  | { type: 'number'; answer: number; tolerance: number; unit?: string; hint?: string }
);

export interface Lesson {
  id: string; title: string; minutes: number;
  /** pdf = taught in the source guide; both = guide topic extended with research; added = enrichment only */
  origin: 'pdf' | 'both' | 'added';
  /** The seven-step teaching pattern. Every field is required on purpose. */
  simple: Block[];
  why: Block[];
  visual: Visual;
  example: Block[];
  exercise: { sim: string; intro: string };
  check: Question[];
  takeaways: string[];
  refs: string[];
}
export interface Module {
  id: string; n: number; title: string; tagline: string; source: string; objectives: string[]; lessons: Lesson[]; summary: string;
}
export interface Reference {
  id: string; title: string; org: string; date: string; url: string; kind: 'paper' | 'docs' | 'article' | 'standard' | 'tool'; note: string; evidence: Evidence;
}
export interface Term { id: string; term: string; simple: string; technical: string; example: string; related: string[] }
