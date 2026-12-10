import { describe, expect, it } from 'vitest';
import { compare, formatP, maxCorrelation, normalCdf, plotDomain, points, presets } from '../stats';

// The simulator from the previous version of the site, kept here so the port
// can be checked against it.
function legacy(n: number, pA: number, pB: number, rho: number) {
  const delta = pB - pA;
  const varA = pA * (1 - pA);
  const varB = pB * (1 - pB);
  const seUnpaired = Math.sqrt((varA + varB) / n);
  const covAB = rho * Math.sqrt(varA * varB);
  const sePaired = Math.sqrt(Math.max(1e-6, (varA + varB - 2 * covAB) / n));
  const pVal = Math.min(0.999, Math.max(0.0001, 2 * (1 - normalCdf(Math.abs(delta) / sePaired))));
  const unitVar = Math.max(0.005, varA + varB - 2 * covAB);
  const reqN = Math.abs(delta) < 0.001 ? 99999 : Math.ceil((7.84 * unitVar) / (delta * delta));
  return { delta, seUnpaired, sePaired, ciLow: delta - 1.96 * sePaired, ciHigh: delta + 1.96 * sePaired, pVal, reqN };
}

describe('normalCdf', () => {
  it('matches standard normal quantiles', () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 6);
    expect(normalCdf(1.96)).toBeCloseTo(0.975, 4);
    expect(normalCdf(-1.96)).toBeCloseTo(0.025, 4);
    expect(normalCdf(2.5758)).toBeCloseTo(0.995, 4);
  });
});

describe('maxCorrelation', () => {
  it('is 1 when the accuracies are equal', () => {
    expect(maxCorrelation(0.5, 0.5)).toBeCloseTo(1, 9);
    expect(maxCorrelation(0.8, 0.8)).toBeCloseTo(1, 9);
  });

  it('follows the Fréchet bound when they differ', () => {
    expect(maxCorrelation(0.76, 0.79)).toBeCloseTo(0.91748, 4);
    expect(maxCorrelation(0.79, 0.76)).toBeCloseTo(0.91748, 4);
  });
});

describe('compare', () => {
  it('holds a 2-point gain on 250 items (the noise trap)', () => {
    const r = compare(presets[0]);
    expect(r.delta).toBeCloseTo(0.02, 9);
    expect(r.sePaired).toBeCloseTo(0.02227, 4);
    expect(r.ciPaired[0]).toBeCloseTo(-0.02365, 4);
    expect(r.ciPaired[1]).toBeCloseTo(0.06365, 4);
    expect(r.p).toBeCloseTo(0.369, 3);
    expect(r.requiredN).toBe(2431);
    expect(r.verdict).toBe('hold');
  });

  it('passes a paired gain that an unpaired test would miss', () => {
    const r = compare(presets[1]);
    expect(r.verdict).toBe('pass');
    expect(r.ciPaired[0]).toBeGreaterThan(0);
    expect(r.ciUnpaired[0]).toBeLessThan(0);
    expect(r.onlyB - r.onlyA).toBeCloseTo(600 * 0.03, 6);
    expect(r.narrowing).toBeCloseTo(0.5518, 3);
  });

  it('fails a significant regression', () => {
    const r = compare({ n: 600, pA: 0.79, pB: 0.76, rho: 0.8 });
    expect(r.delta).toBeLessThan(0);
    expect(r.verdict).toBe('fail');
  });

  it('holds when the models score the same', () => {
    const r = compare({ n: 1000, pA: 0.7, pB: 0.7, rho: 0.5 });
    expect(r.p).toBeCloseTo(1, 6);
    expect(r.requiredN).toBeNull();
    expect(r.verdict).toBe('hold');
  });

  it('caps ρ at the largest correlation the accuracies allow', () => {
    const r = compare({ n: 600, pA: 0.76, pB: 0.79, rho: 0.95 });
    expect(r.rhoCapped).toBe(true);
    expect(r.rho).toBeCloseTo(r.rhoMax, 9);
    // At the cap, every discordant item favours the better model.
    expect(r.onlyA).toBeCloseTo(0, 6);
    expect(r.onlyB).toBeCloseTo(18, 6);
  });

  it('matches the previous site wherever ρ is attainable', () => {
    for (const n of [50, 250, 1000, 2500]) {
      for (const pA of [0.45, 0.6, 0.76, 0.9]) {
        for (const pB of [0.5, 0.7, 0.78, 0.95]) {
          for (const rho of [0, 0.3, 0.65, 0.9]) {
            const r = compare({ n, pA, pB, rho });
            if (r.rhoCapped) continue;
            const old = legacy(n, pA, pB, rho);
            expect(r.sePaired).toBeCloseTo(old.sePaired, 9);
            expect(r.seUnpaired).toBeCloseTo(old.seUnpaired, 9);
            expect(r.ciPaired[0]).toBeCloseTo(old.ciLow, 9);
            expect(r.ciPaired[1]).toBeCloseTo(old.ciHigh, 9);
            if (r.p > 0.0001 && r.p < 0.999) expect(r.p).toBeCloseTo(old.pVal, 9);
            // The old version floored the per-item variance at 0.005.
            if (r.requiredN !== null && r.sePaired ** 2 * n >= 0.005) expect(r.requiredN).toBe(old.reqN);
          }
        }
      }
    }
  });
});

describe('formatting', () => {
  it('signs percentage points with a true minus', () => {
    expect(points(0.02)).toBe('+2.0');
    expect(points(-0.015)).toBe('−1.5');
    expect(points(0.0004)).toBe('0.0');
    expect(points(-0.0004)).toBe('0.0');
  });

  it('formats p-values', () => {
    expect(formatP(0.36918)).toBe('p\u00a0=\u00a00.369');
    expect(formatP(0.00001)).toBe('p\u00a0<\u00a00.001');
  });

  it('picks a plot range that holds the unpaired interval', () => {
    for (const preset of presets) {
      const r = compare(preset);
      const d = plotDomain(r);
      expect(Math.max(Math.abs(r.ciUnpaired[0]), Math.abs(r.ciUnpaired[1]))).toBeLessThanOrEqual(d);
    }
    expect(plotDomain(compare({ n: 50, pA: 0.4, pB: 0.98, rho: 0 }))).toBe(0.8);
  });
});
