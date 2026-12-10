// Maps WMO weather interpretation codes (as returned by Open-Meteo's
// `weather_code`) to what the hero scene should draw.
// Reference: https://open-meteo.com/en/docs (section "WMO Weather interpretation codes").

export type Precip = 'none' | 'drizzle' | 'rain' | 'snow';
export type Icon = 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'thunder';

export interface WeatherLook {
  /** Human-readable label, e.g. "Light snow". */
  label: string;
  icon: Icon;
  precip: Precip;
  /** 0 = none, 1 = light, 2 = moderate, 3 = heavy. */
  intensity: 0 | 1 | 2 | 3;
  /** Share of sky covered by cloud, 0–1. */
  clouds: number;
  fog: boolean;
  thunder: boolean;
}

const look = (
  label: string,
  icon: Icon,
  precip: Precip,
  intensity: WeatherLook['intensity'],
  clouds: number,
  extra: Partial<Pick<WeatherLook, 'fog' | 'thunder'>> = {},
): WeatherLook => ({ label, icon, precip, intensity, clouds, fog: false, thunder: false, ...extra });

const TABLE: Record<number, WeatherLook> = {
  0: look('Clear sky', 'clear', 'none', 0, 0.02),
  1: look('Mainly clear', 'clear', 'none', 0, 0.2),
  2: look('Partly cloudy', 'partly', 'none', 0, 0.5),
  3: look('Overcast', 'cloudy', 'none', 0, 0.95),
  45: look('Fog', 'fog', 'none', 0, 0.8, { fog: true }),
  48: look('Freezing fog', 'fog', 'none', 0, 0.8, { fog: true }),
  51: look('Light drizzle', 'drizzle', 'drizzle', 1, 0.85),
  53: look('Drizzle', 'drizzle', 'drizzle', 2, 0.9),
  55: look('Dense drizzle', 'drizzle', 'drizzle', 3, 0.95),
  56: look('Light freezing drizzle', 'drizzle', 'drizzle', 1, 0.9),
  57: look('Freezing drizzle', 'drizzle', 'drizzle', 3, 0.95),
  61: look('Light rain', 'rain', 'rain', 1, 0.85),
  63: look('Rain', 'rain', 'rain', 2, 0.95),
  65: look('Heavy rain', 'rain', 'rain', 3, 1),
  66: look('Light freezing rain', 'rain', 'rain', 1, 0.9),
  67: look('Freezing rain', 'rain', 'rain', 3, 1),
  71: look('Light snow', 'snow', 'snow', 1, 0.85),
  73: look('Snow', 'snow', 'snow', 2, 0.95),
  75: look('Heavy snow', 'snow', 'snow', 3, 1),
  77: look('Snow grains', 'snow', 'snow', 1, 0.9),
  80: look('Light showers', 'rain', 'rain', 1, 0.7),
  81: look('Showers', 'rain', 'rain', 2, 0.8),
  82: look('Violent showers', 'rain', 'rain', 3, 0.95),
  85: look('Light snow showers', 'snow', 'snow', 1, 0.75),
  86: look('Heavy snow showers', 'snow', 'snow', 3, 0.9),
  95: look('Thunderstorm', 'thunder', 'rain', 2, 1, { thunder: true }),
  96: look('Thunderstorm with hail', 'thunder', 'rain', 3, 1, { thunder: true }),
  99: look('Thunderstorm with heavy hail', 'thunder', 'rain', 3, 1, { thunder: true }),
};

/**
 * Describe a WMO code. `cloudCover` (0–100, from the API) refines how cloudy
 * the sky looks; it never removes clouds that precipitation needs.
 */
export function describeWeather(code: number | null | undefined, cloudCover?: number | null): WeatherLook {
  const base = code != null && TABLE[code] ? TABLE[code] : null;
  if (!base) {
    // Unknown or missing code: draw a neutral, lightly cloudy sky.
    return look('Weather unavailable', 'partly', 'none', 0, clamp01((cloudCover ?? 30) / 100));
  }
  if (cloudCover == null || Number.isNaN(cloudCover)) return { ...base };
  const measured = clamp01(cloudCover / 100);
  const clouds = base.precip !== 'none' || base.fog ? Math.max(measured, 0.6) : measured;
  return { ...base, clouds };
}

export function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}
