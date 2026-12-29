import { describe, expect, it } from 'vitest';
import { presets } from '../stats';
import { lede } from '../view';

describe('simulator lede', () => {
  it('describes the first scenario', () => {
    expect(lede(presets[0])).toBe(
      'A new checkpoint scores 78.0% on 250 benchmark items, up from 76.0%. Improvement or noise? Move the sliders to see what a paired significance test says.',
    );
  });

  it('follows the chosen scenario', () => {
    expect(lede(presets[2])).toContain('71.0% on 1,200 benchmark items, up from 68.5%');
  });

  it('words a drop and a tie', () => {
    expect(lede({ n: 500, pA: 0.8, pB: 0.75, rho: 0.5 })).toContain('down from 80.0%. Regression or noise?');
    expect(lede({ n: 500, pA: 0.8, pB: 0.8, rho: 0.5 })).toContain('the same as the baseline');
  });
});
