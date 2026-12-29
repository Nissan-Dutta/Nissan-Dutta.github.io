// What the simulator shows: plot geometry and wording. Shared by the
// server-rendered first frame and the browser updates, so both always agree.

import { formatP, plotDomain, points, type Comparison, type ComparisonResult, type Verdict } from './stats';

export const PLOT = {
  width: 480,
  height: 124,
  left: 104,
  right: 14,
  unpairedY: 30,
  pairedY: 68,
  axisY: 96,
} as const;

const span = PLOT.width - PLOT.left - PLOT.right;

/** x positions of the five ticks: −d, −d/2, 0, +d/2, +d. They never move; only their labels change. */
export const tickXs = [0, 0.25, 0.5, 0.75, 1].map((f) => PLOT.left + f * span);

export function tickLabels(domain: number): string[] {
  const step = domain / 2;
  const whole = Math.abs(step * 100 - Math.round(step * 100)) < 1e-9;
  return [-domain, -step, 0, step, domain].map((v) => (v === 0 ? '0' : points(v, whole ? 0 : 1)));
}

export interface Bar {
  x1: number;
  x2: number;
  cx: number;
}

export interface Geometry {
  domain: number;
  labels: string[];
  unpaired: Bar;
  paired: Bar;
}

export function geometry(r: ComparisonResult): Geometry {
  const d = plotDomain(r);
  const x = (v: number) => PLOT.left + ((Math.max(-d, Math.min(d, v)) + d) / (2 * d)) * span;
  const bar = ([lo, hi]: [number, number]): Bar => ({ x1: x(lo), x2: x(hi), cx: x(r.delta) });
  return { domain: d, labels: tickLabels(d), unpaired: bar(r.ciUnpaired), paired: bar(r.ciPaired) };
}

/** "−2.4 to +6.4" */
export function range([lo, hi]: [number, number]): string {
  return `${points(lo)} to ${points(hi)}`;
}

export const verdictLabels: Record<Verdict, string> = {
  pass: 'Ship: significant gain',
  fail: 'Block: significant regression',
  hold: 'Hold: within noise',
};

const items = (x: number) => Math.round(x).toLocaleString('en-US');

export function narrative(r: ComparisonResult, n: number): string {
  const ci = range(r.ciPaired);
  const p = formatP(r.p);
  if (r.verdict === 'pass') {
    return `The paired 95% interval, ${ci} points, excludes zero (${p}). Pairing made it ${Math.round(r.narrowing * 100)}% narrower than treating the two runs as independent samples.`;
  }
  if (r.verdict === 'fail') {
    return `The paired 95% interval, ${ci} points, lies entirely below zero (${p}). This is a real regression, and the gate blocks the release.`;
  }
  if (r.requiredN === null) {
    return `The two models score the same, so there is nothing to detect (${p}).`;
  }
  const power =
    r.requiredN > 50_000
      ? 'Detecting a change this small with 80% power would take more than 50,000 items.'
      : `Detecting a change this size with 80% power would take about ${items(r.requiredN)} items.`;
  return `The paired 95% interval, ${ci} points, includes zero (${p}). At n\u00a0=\u00a0${items(n)}, a ${points(r.delta)}-point change cannot be told apart from noise. ${power}`;
}

export function discordance(r: ComparisonResult): string {
  return `Expected disagreements: on about ${items(r.onlyB)} items only the candidate is right; on about ${items(r.onlyA)}, only the baseline.`;
}

const percent = (p: number) => `${(p * 100).toFixed(1)}%`;

/** The section's opening line, for the scenario on the sliders. */
export function lede({ n, pA, pB }: Comparison): string {
  const score = `A new checkpoint scores ${percent(pB)} on ${items(n)} benchmark items`;
  const change =
    percent(pB) === percent(pA)
      ? `${score}, the same as the baseline.`
      : `${score}, ${pB > pA ? 'up' : 'down'} from ${percent(pA)}. ${pB > pA ? 'Improvement' : 'Regression'} or noise?`;
  return `${change} Move the sliders to see what a paired significance test says.`;
}
