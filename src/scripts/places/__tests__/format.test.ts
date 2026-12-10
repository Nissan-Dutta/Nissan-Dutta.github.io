import { describe, expect, it } from 'vitest';
import { localTime, temperatureLabel, toFahrenheit } from '../format';

describe('localTime', () => {
  const t = new Date(Date.UTC(2026, 11, 10, 16, 51));
  it('formats 24-hour local time per zone', () => {
    expect(localTime(t, 'Europe/Amsterdam')).toBe('17:51');
    expect(localTime(t, 'America/New_York')).toBe('11:51');
    expect(localTime(t, 'America/Los_Angeles')).toBe('08:51');
  });
  it('returns an empty string for an invalid zone', () => {
    expect(localTime(t, 'Not/AZone')).toBe('');
  });
});

describe('temperatureLabel', () => {
  it('rounds and shows both units', () => {
    expect(temperatureLabel(10.6)).toBe('11°C / 51°F');
    expect(temperatureLabel(-12.2)).toBe('-12°C / 10°F');
  });
  it('never prints negative zero', () => {
    expect(temperatureLabel(-0.3)).toBe('0°C / 31°F');
  });
  it('is empty for missing data', () => {
    expect(temperatureLabel(null)).toBe('');
    expect(temperatureLabel(undefined)).toBe('');
    expect(temperatureLabel(Number.NaN)).toBe('');
  });
  it('converts exactly', () => {
    expect(toFahrenheit(100)).toBe(212);
    expect(toFahrenheit(-40)).toBe(-40);
  });
});
