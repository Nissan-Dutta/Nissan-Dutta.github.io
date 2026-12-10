// Live weather for every place in one Open-Meteo request (free, no API key,
// CORS-enabled). Cached in localStorage for 15 minutes so repeat visits and
// page changes don't refetch. Only the fixed city coordinates are sent: the
// visitor's own location is never used.

export interface CurrentWeather {
  temperature: number | null;
  code: number | null;
  isDay: boolean | null;
  cloudCover: number | null;
  windSpeed: number | null;
}

export interface Coordinates {
  id: string;
  lat: number;
  lon: number;
}

const ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const CACHE_KEY = 'nd-weather-v1';
const TTL_MS = 15 * 60 * 1000;
const TIMEOUT_MS = 6000;

export function buildUrl(places: Coordinates[]): string {
  const params = new URLSearchParams({
    latitude: places.map((p) => p.lat.toFixed(3)).join(','),
    longitude: places.map((p) => p.lon.toFixed(3)).join(','),
    current: 'temperature_2m,weather_code,is_day,cloud_cover,wind_speed_10m',
  });
  return `${ENDPOINT}?${params}`;
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Turn the API response (an array for several places, an object for one) into a map by place id. */
export function parseResponse(json: unknown, places: Coordinates[]): Record<string, CurrentWeather> {
  const list = Array.isArray(json) ? json : [json];
  const out: Record<string, CurrentWeather> = {};
  places.forEach((place, i) => {
    const current = (list[i] as { current?: Record<string, unknown> } | undefined)?.current;
    if (!current) return;
    const isDay = num(current.is_day);
    out[place.id] = {
      temperature: num(current.temperature_2m),
      code: num(current.weather_code),
      isDay: isDay == null ? null : isDay === 1,
      cloudCover: num(current.cloud_cover),
      windSpeed: num(current.wind_speed_10m),
    };
  });
  return out;
}

function readCache(key: string): Record<string, CurrentWeather> | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as { key: string; at: number; data: Record<string, CurrentWeather> };
    if (cached.key !== key || Date.now() - cached.at > TTL_MS) return null;
    return cached.data;
  } catch {
    return null;
  }
}

function writeCache(key: string, data: Record<string, CurrentWeather>): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ key, at: Date.now(), data }));
  } catch {
    /* storage full or blocked: skip caching */
  }
}

/** Resolves to weather by place id, or to an empty object if the service can't be reached. */
export async function fetchWeather(places: Coordinates[]): Promise<Record<string, CurrentWeather>> {
  const url = buildUrl(places);
  const cached = readCache(url);
  if (cached) return cached;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!res.ok) return {};
    const data = parseResponse(await res.json(), places);
    if (Object.keys(data).length) writeCache(url, data);
    return data;
  } catch {
    return {};
  } finally {
    clearTimeout(timer);
  }
}
