/** Pure maths used by every simulation. No UI code here, so it can be unit-tested. */

export interface Confusion { tp: number; fp: number; fn: number; tn: number }
export interface ConfusionMetrics {
  total: number; accuracy: number | null; precision: number | null; recall: number | null;
  f1: number | null; fpr: number | null; specificity: number | null; prevalence: number | null;
}
const ratio = (a: number, b: number): number | null => (b === 0 ? null : a / b);

/** Undefined ratios (0/0) return null rather than a misleading 0. */
export function confusionMetrics({ tp, fp, fn, tn }: Confusion): ConfusionMetrics {
  const total = tp + fp + fn + tn;
  return {
    total,
    accuracy: ratio(tp + tn, total),
    precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn),
    f1: ratio(2 * tp, 2 * tp + fp + fn),
    fpr: ratio(fp, fp + tn),
    specificity: ratio(tn, tn + fp),
    prevalence: ratio(tp + fn, total),
  };
}

/** Build a confusion matrix from paired booleans. `true` is the positive class. */
export function confusionFrom(pairs: { actual: boolean; predicted: boolean }[]): Confusion {
  const c: Confusion = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (const { actual, predicted } of pairs) {
    if (actual && predicted) c.tp++;
    else if (!actual && predicted) c.fp++;
    else if (actual && !predicted) c.fn++;
    else c.tn++;
  }
  return c;
}

/** Cohen's kappa for two raters and two categories. Null when chance agreement is 1. */
export function cohenKappa({ tp, fp, fn, tn }: Confusion): number | null {
  const n = tp + fp + fn + tn;
  if (n === 0) return null;
  const po = (tp + tn) / n;
  const pe = ((tp + fp) * (tp + fn) + (fn + tn) * (fp + tn)) / (n * n);
  return Math.abs(1 - pe) < 1e-12 ? null : (po - pe) / (1 - pe);
}

/** Wilson score interval for a pass rate. Behaves sensibly for small n and rates near 0 or 1. */
export function wilson(passes: number, n: number, z = 1.96): [number, number] {
  if (n === 0) return [0, 1];
  const p = passes / n, z2 = z * z, d = 1 + z2 / n;
  const mid = (p + z2 / (2 * n)) / d;
  const half = (z / d) * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
  return [Math.max(0, mid - half), Math.min(1, mid + half)];
}

/** Newcombe (Wilson-based) interval for the difference pB - pA of two independent samples. */
export function diffInterval(a: number, na: number, b: number, nb: number): [number, number] {
  const pa = a / na, pb = b / nb;
  const [la, ua] = wilson(a, na), [lb, ub] = wilson(b, nb);
  const d = pb - pa;
  return [d - Math.sqrt((pb - lb) ** 2 + (ua - pa) ** 2), d + Math.sqrt((ub - pb) ** 2 + (pa - la) ** 2)];
}

/** Exact two-sided McNemar test for paired pass/fail results. b and c are the discordant counts. */
export function mcnemarExact(b: number, c: number): number {
  const n = b + c;
  if (n === 0) return 1;
  let term = Math.pow(0.5, n), cum = 0;
  for (let i = 0; i <= Math.min(b, c); i++) {
    cum += term;
    term = (term * (n - i)) / (i + 1);
  }
  return Math.min(1, 2 * cum);
}

/** Chance of at least one success / of all successes in k independent trials. */
export const passAtK = (p: number, k: number) => 1 - Math.pow(1 - p, k);
export const passHatK = (p: number, k: number) => Math.pow(p, k);

/** Softmax with temperature. Temperature 0 is treated as greedy (argmax). */
export function softmax(logits: number[], temperature: number): number[] {
  if (temperature <= 0) {
    const m = logits.indexOf(Math.max(...logits));
    return logits.map((_, i) => (i === m ? 1 : 0));
  }
  const s = logits.map((l) => l / temperature), max = Math.max(...s);
  const e = s.map((v) => Math.exp(v - max)), sum = e.reduce((x, y) => x + y, 0);
  return e.map((v) => v / sum);
}

/** Small seeded random generator, so every simulation can be reproduced. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function sampleIndex(probs: number[], r: number): number {
  let c = 0;
  for (let i = 0; i < probs.length; i++) { c += probs[i]; if (r < c) return i; }
  return probs.length - 1;
}
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function shuffle<T>(arr: readonly T[], seed: number): T[] {
  const out = [...arr], r = rng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Percentile by linear interpolation between closest ranks (the NumPy default). */
export function percentile(values: number[], p: number): number {
  const s = [...values].sort((x, y) => x - y);
  if (!s.length) return NaN;
  const i = (p / 100) * (s.length - 1), lo = Math.floor(i), hi = Math.ceil(i);
  return s[lo] + (s[hi] - s[lo]) * (i - lo);
}
export const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);

/* ---- Text comparison: these run for real in the browser ---- */
export const normalise = (s: string) =>
  s.toLowerCase().replace(/[^\p{L}\p{N}\s.]/gu, ' ').replace(/\.(?!\d)/g, ' ').replace(/\b(a|an|the)\b/g, ' ').replace(/\s+/g, ' ').trim();
export const exactMatch = (a: string, b: string) => normalise(a) === normalise(b);
export function tokenF1(answer: string, reference: string): { precision: number; recall: number; f1: number } {
  const a = normalise(answer).split(' ').filter(Boolean), r = normalise(reference).split(' ').filter(Boolean);
  if (!a.length || !r.length) return { precision: 0, recall: 0, f1: 0 };
  const bag = new Map<string, number>();
  r.forEach((t) => bag.set(t, (bag.get(t) ?? 0) + 1));
  let hit = 0;
  a.forEach((t) => { const c = bag.get(t) ?? 0; if (c > 0) { hit++; bag.set(t, c - 1); } });
  const precision = hit / a.length, recall = hit / r.length;
  return { precision, recall, f1: hit ? (2 * precision * recall) / (precision + recall) : 0 };
}

/* ---- Retrieval ---- */
export function retrievalMetrics(ranked: string[], relevant: string[], k: number) {
  const top = ranked.slice(0, k), hits = top.filter((d) => relevant.includes(d)).length;
  const first = top.findIndex((d) => relevant.includes(d));
  return {
    precision: top.length ? hits / k : 0,
    recall: relevant.length ? hits / relevant.length : 0,
    reciprocalRank: first === -1 ? 0 : 1 / (first + 1),
  };
}

export function weightedScore(scores: number[], weights: number[]): number {
  const w = weights.reduce((a, b) => a + b, 0);
  return w === 0 ? 0 : scores.reduce((a, s, i) => a + s * weights[i], 0) / w;
}

export const pct = (v: number | null, digits = 0) => (v === null || Number.isNaN(v) ? 'n/a' : `${(v * 100).toFixed(digits)}%`);
