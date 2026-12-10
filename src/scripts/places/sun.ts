// Low-precision solar and lunar positions (good to well under a degree), so the
// hero can show dawn, day, dusk and night for any city without a network call.
// Formulas: Astronomical Almanac low-precision solar coordinates.

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export type Phase = 'night' | 'dawn' | 'day' | 'dusk';

export interface SunPosition {
  /** Degrees above the horizon (negative below). */
  elevation: number;
  /** Degrees clockwise from north. */
  azimuth: number;
  /** Local hour angle in degrees, −180..180 (negative before solar noon). */
  hourAngle: number;
}

function daysSinceJ2000(date: Date): number {
  return date.getTime() / 86_400_000 + 2440587.5 - 2451545.0;
}

export function sunPosition(date: Date, lat: number, lon: number): SunPosition {
  const d = daysSinceJ2000(date);
  const g = (357.529 + 0.98560028 * d) * RAD; // mean anomaly
  const q = 280.459 + 0.98564736 * d; // mean longitude (deg)
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD; // ecliptic longitude
  const e = (23.439 - 0.00000036 * d) * RAD; // obliquity of the ecliptic

  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));

  const gmstHours = 18.697374558 + 24.06570982441908 * d;
  const lstDeg = (((gmstHours * 15 + lon) % 360) + 360) % 360;
  let ha = lstDeg - ra * DEG;
  ha = ((((ha + 180) % 360) + 360) % 360) - 180;

  const phi = lat * RAD;
  const H = ha * RAD;
  const sinEl = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H);
  const elevation = Math.asin(sinEl) * DEG;
  const azimuth =
    (Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(H)) * DEG + 360) % 360;

  return { elevation, azimuth, hourAngle: ha };
}

/**
 * Twilight bands: the sky counts as dawn or dusk while the sun is between
 * 8° below and 6° above the horizon, night below that, day above.
 */
export function phaseFor(sun: Pick<SunPosition, 'elevation' | 'hourAngle'>): Phase {
  if (sun.elevation < -8) return 'night';
  if (sun.elevation < 6) return sun.hourAngle < 0 ? 'dawn' : 'dusk';
  return 'day';
}

/** Fraction of the synodic month: 0 = new moon, 0.5 = full moon. */
export function moonPhase(date: Date): number {
  const synodic = 29.530588853;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14); // 2000-01-06 18:14 UTC
  const days = (date.getTime() - knownNewMoon) / 86_400_000;
  return (((days / synodic) % 1) + 1) % 1;
}
