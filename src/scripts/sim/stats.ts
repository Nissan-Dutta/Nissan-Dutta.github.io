// Paired comparison of two models' accuracies on the same benchmark items.
//
// Both models answer the same n items, so their per-item correctness is
// correlated (ρ). The variance of the accuracy difference is
//   Var(p̂B − p̂A) = (σA² + σB² − 2ρ·σA·σB) / n,   σ² = p(1 − p),
// which is the Wald form of the paired test. It is the large-sample
// counterpart of McNemar's test, which looks only at the items the two
// models disagree on (the discordant pairs).

export interface Comparison {
  /** Number of benchmark items. */
  n: number;
  /** Baseline accuracy, 0–1. */
  pA: number;
  /** Candidate accuracy, 0–1. */
  pB: number;
  /** Item-level correlation between the two models' correctness, 0–1. */
  rho: number;
}

export type Verdict = 'pass' | 'fail' | 'hold';

export interface ComparisonResult {
  delta: number;
  /** The correlation used: the requested ρ, capped at what pA and pB allow. */
  rho: number;
  rhoMax: number;
  rhoCapped: boolean;
  seUnpaired: number;
  sePaired: number;
  ciUnpaired: [number, number];
  ciPaired: [number, number];
  z: number;
  /** Two-sided p-value of the paired test. */
  p: number;
  /** Items needed for 80% power at α = 0.05, or null when the gain is ~0. */
  requiredN: number | null;
  /** Expected discordant items: only B correct, only A correct. */
  onlyB: number;
  onlyA: number;
  verdict: Verdict;
  /** How much narrower the paired interval is than the unpaired one, 0–1. */
  narrowing: number;
}

export const Z_95 = 1.96;
/** (z₀.₉₇₅ + z₀.₈₀)² = (1.96 + 0.84)², for 80% power at α = 0.05. */
export const POWER_80 = 7.84;
export const ALPHA = 0.05;

/** Standard normal CDF (Abramowitz & Stegun 26.2.17, error < 7.5e-8). */
export function normalCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const tail = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - tail : tail;
}

/**
 * The largest correlation two Bernoulli variables with these means can have.
 * Both models can be right on at most min(pA, pB) of the items (Fréchet bound).
 */
export function maxCorrelation(pA: number, pB: number): number {
  const sd = Math.sqrt(pA * (1 - pA) * pB * (1 - pB));
  if (sd === 0) return 0;
  return Math.min(1, (Math.min(pA, pB) - pA * pB) / sd);
}

export function compare({ n, pA, pB, rho }: Comparison): ComparisonResult {
  const delta = pB - pA;
  const varA = pA * (1 - pA);
  const varB = pB * (1 - pB);

  const rhoMax = maxCorrelation(pA, pB);
  const r = Math.min(rho, rhoMax);
  const cov = r * Math.sqrt(varA * varB);

  const unitUnpaired = varA + varB;
  const unitPaired = Math.max(1e-9, varA + varB - 2 * cov);
  const seUnpaired = Math.sqrt(unitUnpaired / n);
  const sePaired = Math.sqrt(unitPaired / n);

  const z = Math.abs(delta) / sePaired;
  const p = Math.min(1, 2 * (1 - normalCdf(z)));
  const requiredN = Math.abs(delta) < 1e-3 ? null : Math.ceil((POWER_80 * unitPaired) / (delta * delta));

  // Var(XB − XA) = P(discordant) − Δ², and (only B) − (only A) = Δ.
  const discordant = unitPaired + delta * delta;
  const onlyB = (n * (discordant + delta)) / 2;
  const onlyA = Math.max(0, (n * (discordant - delta)) / 2);

  const significant = p < ALPHA;
  const verdict: Verdict = significant && delta > 0 ? 'pass' : significant && delta < 0 ? 'fail' : 'hold';

  return {
    delta,
    rho: r,
    rhoMax,
    rhoCapped: rho > rhoMax + 1e-9,
    seUnpaired,
    sePaired,
    ciUnpaired: [delta - Z_95 * seUnpaired, delta + Z_95 * seUnpaired],
    ciPaired: [delta - Z_95 * sePaired, delta + Z_95 * sePaired],
    z,
    p,
    requiredN,
    onlyB,
    onlyA,
    verdict,
    narrowing: 1 - sePaired / seUnpaired,
  };
}

/** Accuracy difference in percentage points, signed: "+2.0", "−1.5". */
export function points(x: number, digits = 1): string {
  const s = Math.abs(x * 100).toFixed(digits);
  if (Number(s) === 0) return s;
  return `${x > 0 ? '+' : '−'}${s}`;
}

/** "p = 0.369", with no-break spaces so it never splits across lines. */
export function formatP(p: number): string {
  return p < 0.001 ? 'p\u00a0<\u00a00.001' : `p\u00a0=\u00a0${p.toFixed(3)}`;
}

/** Symmetric plot domain in accuracy units that holds the wider interval. */
export function plotDomain(r: ComparisonResult): number {
  const reach = Math.max(Math.abs(r.ciUnpaired[0]), Math.abs(r.ciUnpaired[1]), Math.abs(r.delta));
  return [0.05, 0.1, 0.2, 0.4, 0.8].find((d) => reach <= d * 0.96) ?? 1;
}

export interface Preset extends Comparison {
  id: string;
  label: string;
}

export const presets: Preset[] = [
  { id: 'noise', label: '250-item noise trap', n: 250, pA: 0.76, pB: 0.78, rho: 0.65 },
  { id: 'paired', label: '600-item paired gain', n: 600, pA: 0.76, pB: 0.79, rho: 0.8 },
  { id: 'large', label: '1,200-item paired gain', n: 1200, pA: 0.685, pB: 0.71, rho: 0.75 },
];
