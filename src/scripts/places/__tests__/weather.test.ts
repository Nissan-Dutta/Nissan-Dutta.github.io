import { describe, expect, it } from 'vitest';
import { buildUrl, parseResponse } from '../weather';

const places = [
  { id: 'a', lat: 50.851, lon: 5.691 },
  { id: 'b', lat: -33.9, lon: 151.2 },
];

describe('buildUrl', () => {
  it('requests every place in one call', () => {
    const url = new URL(buildUrl(places));
    expect(url.origin).toBe('https://api.open-meteo.com');
    expect(url.searchParams.get('latitude')).toBe('50.851,-33.900');
    expect(url.searchParams.get('longitude')).toBe('5.691,151.200');
    expect(url.searchParams.get('current')).toContain('weather_code');
  });
});

describe('parseResponse', () => {
  const entry = (code: number, isDay: number) => ({
    current: { temperature_2m: 10.6, weather_code: code, is_day: isDay, cloud_cover: 100, wind_speed_10m: 20.2 },
  });

  it('maps an array response to places in order', () => {
    const out = parseResponse([entry(3, 0), entry(61, 1)], places);
    expect(out.a).toEqual({ temperature: 10.6, code: 3, isDay: false, cloudCover: 100, windSpeed: 20.2 });
    expect(out.b.code).toBe(61);
    expect(out.b.isDay).toBe(true);
  });

  it('accepts a single-object response', () => {
    const out = parseResponse(entry(0, 1), places.slice(0, 1));
    expect(out.a.code).toBe(0);
  });

  it('skips entries without current data and nulls bad values', () => {
    const out = parseResponse([{ error: true }, { current: { temperature_2m: 'x', weather_code: null } }], places);
    expect(out.a).toBeUndefined();
    expect(out.b).toEqual({ temperature: null, code: null, isDay: null, cloudCover: null, windSpeed: null });
  });

  it('survives junk input', () => {
    expect(parseResponse(null, places)).toEqual({});
    expect(parseResponse('oops', places)).toEqual({});
  });
});
