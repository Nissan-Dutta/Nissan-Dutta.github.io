import { describe, expect, it } from 'vitest';
import { describeWeather } from '../wmo';

describe('describeWeather', () => {
  it.each([
    [0, 'clear', 'none', 'Clear sky'],
    [1, 'clear', 'none', 'Mainly clear'],
    [2, 'partly', 'none', 'Partly cloudy'],
    [3, 'cloudy', 'none', 'Overcast'],
    [45, 'fog', 'none', 'Fog'],
    [48, 'fog', 'none', 'Freezing fog'],
    [51, 'drizzle', 'drizzle', 'Light drizzle'],
    [55, 'drizzle', 'drizzle', 'Dense drizzle'],
    [57, 'drizzle', 'drizzle', 'Freezing drizzle'],
    [61, 'rain', 'rain', 'Light rain'],
    [65, 'rain', 'rain', 'Heavy rain'],
    [67, 'rain', 'rain', 'Freezing rain'],
    [71, 'snow', 'snow', 'Light snow'],
    [75, 'snow', 'snow', 'Heavy snow'],
    [77, 'snow', 'snow', 'Snow grains'],
    [80, 'rain', 'rain', 'Light showers'],
    [82, 'rain', 'rain', 'Violent showers'],
    [85, 'snow', 'snow', 'Light snow showers'],
    [86, 'snow', 'snow', 'Heavy snow showers'],
    [95, 'thunder', 'rain', 'Thunderstorm'],
    [99, 'thunder', 'rain', 'Thunderstorm with heavy hail'],
  ])('code %i → %s / %s', (code, icon, precip, label) => {
    const w = describeWeather(code);
    expect(w.icon).toBe(icon);
    expect(w.precip).toBe(precip);
    expect(w.label).toBe(label);
  });

  it('marks fog and thunder', () => {
    expect(describeWeather(45).fog).toBe(true);
    expect(describeWeather(3).fog).toBe(false);
    expect(describeWeather(96).thunder).toBe(true);
    expect(describeWeather(63).thunder).toBe(false);
  });

  it('grades intensity within a group', () => {
    expect(describeWeather(61).intensity).toBe(1);
    expect(describeWeather(63).intensity).toBe(2);
    expect(describeWeather(65).intensity).toBe(3);
    expect(describeWeather(0).intensity).toBe(0);
  });

  it('uses measured cloud cover for dry skies', () => {
    expect(describeWeather(2, 20).clouds).toBeCloseTo(0.2);
    expect(describeWeather(0, 0).clouds).toBe(0);
  });

  it('keeps enough cloud for precipitation even if cover reads low', () => {
    expect(describeWeather(63, 10).clouds).toBeGreaterThanOrEqual(0.6);
  });

  it('falls back gracefully for unknown or missing codes', () => {
    for (const code of [4, 100, -1, null, undefined]) {
      const w = describeWeather(code as number | null | undefined);
      expect(w.label).toBe('Weather unavailable');
      expect(w.precip).toBe('none');
    }
  });

  it('returns copies, not shared table entries', () => {
    const a = describeWeather(0);
    a.label = 'mutated';
    expect(describeWeather(0).label).toBe('Clear sky');
  });
});
