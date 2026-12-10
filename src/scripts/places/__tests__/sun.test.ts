import { describe, expect, it } from 'vitest';
import { moonPhase, phaseFor, sunPosition } from '../sun';

const MAASTRICHT = { lat: 50.851, lon: 5.691 };
const VENICE = { lat: 45.438, lon: 12.336 };
const SF = { lat: 37.775, lon: -122.419 };

function maxElevation(day: Date, lat: number, lon: number) {
  let best = { elevation: -90, at: day };
  for (let m = 0; m < 24 * 60; m += 1) {
    const at = new Date(day.getTime() + m * 60_000);
    const { elevation } = sunPosition(at, lat, lon);
    if (elevation > best.elevation) best = { elevation, at };
  }
  return best;
}

describe('sunPosition', () => {
  it('peaks near 90 − lat + 23.44° at the June solstice in Maastricht', () => {
    const { elevation, at } = maxElevation(new Date(Date.UTC(2026, 5, 21)), MAASTRICHT.lat, MAASTRICHT.lon);
    expect(elevation).toBeCloseTo(90 - MAASTRICHT.lat + 23.44, 0);
    // Solar noon ≈ 12:00 − 4 min × longitude ≈ 11:39 UTC
    expect(at.getUTCHours()).toBe(11);
    expect(at.getUTCMinutes()).toBeGreaterThanOrEqual(30);
    expect(at.getUTCMinutes()).toBeLessThanOrEqual(48);
  });

  it('peaks near 90 − lat at the March equinox in Venice', () => {
    const { elevation } = maxElevation(new Date(Date.UTC(2026, 2, 20)), VENICE.lat, VENICE.lon);
    expect(Math.abs(elevation - (90 - VENICE.lat))).toBeLessThan(0.8);
  });

  it('puts the sun below the horizon at local midnight', () => {
    expect(sunPosition(new Date(Date.UTC(2026, 11, 10, 23, 0)), MAASTRICHT.lat, MAASTRICHT.lon).elevation).toBeLessThan(-50);
    expect(sunPosition(new Date(Date.UTC(2026, 11, 10, 8, 0)), SF.lat, SF.lon).elevation).toBeLessThan(-40);
  });

  it('reports a negative hour angle in the morning and positive in the afternoon', () => {
    expect(sunPosition(new Date(Date.UTC(2026, 11, 10, 9, 0)), MAASTRICHT.lat, MAASTRICHT.lon).hourAngle).toBeLessThan(0);
    expect(sunPosition(new Date(Date.UTC(2026, 11, 10, 14, 0)), MAASTRICHT.lat, MAASTRICHT.lon).hourAngle).toBeGreaterThan(0);
  });

  it('puts the morning sun in the east and the evening sun in the west', () => {
    const morning = sunPosition(new Date(Date.UTC(2026, 5, 21, 6, 0)), MAASTRICHT.lat, MAASTRICHT.lon).azimuth;
    const evening = sunPosition(new Date(Date.UTC(2026, 5, 21, 18, 0)), MAASTRICHT.lat, MAASTRICHT.lon).azimuth;
    expect(morning).toBeGreaterThan(45);
    expect(morning).toBeLessThan(135);
    expect(evening).toBeGreaterThan(225);
    expect(evening).toBeLessThan(315);
  });
});

describe('phaseFor', () => {
  const at = (h: number, m: number, place = MAASTRICHT) =>
    phaseFor(sunPosition(new Date(Date.UTC(2026, 11, 10, h, m)), place.lat, place.lon));

  it('classifies a December day in Maastricht', () => {
    expect(at(2, 0)).toBe('night');
    expect(at(7, 15)).toBe('dawn'); // sunrise ≈ 07:35 UTC
    expect(at(11, 30)).toBe('day');
    expect(at(15, 45)).toBe('dusk'); // sunset ≈ 15:28 UTC
    expect(at(19, 0)).toBe('night');
  });

  it('uses the band edges', () => {
    expect(phaseFor({ elevation: -8.1, hourAngle: -100 })).toBe('night');
    expect(phaseFor({ elevation: -7.9, hourAngle: -100 })).toBe('dawn');
    expect(phaseFor({ elevation: 5.9, hourAngle: 100 })).toBe('dusk');
    expect(phaseFor({ elevation: 6, hourAngle: 100 })).toBe('day');
  });
});

describe('moonPhase', () => {
  it('is ~0 at a known new moon (2024-04-08 eclipse)', () => {
    const p = moonPhase(new Date(Date.UTC(2024, 3, 8, 18, 21)));
    expect(Math.min(p, 1 - p)).toBeLessThan(0.03);
  });

  it('is ~0.5 half a synodic month later', () => {
    const p = moonPhase(new Date(Date.UTC(2024, 3, 8, 18, 21) + 14.765 * 86_400_000));
    expect(Math.abs(p - 0.5)).toBeLessThan(0.03);
  });

  it('stays within [0, 1)', () => {
    for (const t of [0, 1e12, -1e12, Date.UTC(2026, 11, 10)]) {
      const p = moonPhase(new Date(t));
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(1);
    }
  });
});
