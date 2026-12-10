// Places shown in the home-page hero. Each one gets a drawn skyline, its real
// local time and its live weather.
//
// To add a place: add an entry below. Use `skyline: 'generic'` unless a custom
// drawing exists in src/components/skylines/. `note` is optional; it appears
// under the place name on the postcard.

export type SkylineId =
  | 'maastricht'
  | 'salzburg'
  | 'venice'
  | 'nice'
  | 'split'
  | 'washington'
  | 'miami'
  | 'sanfrancisco'
  | 'generic';

export interface Place {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  /** IANA time zone, used for the local clock even when weather is unavailable. */
  tz: string;
  skyline: SkylineId;
  note?: string;
}

export const places: Place[] = [
  {
    id: 'maastricht',
    name: 'Maastricht',
    country: 'Netherlands',
    lat: 50.851,
    lon: 5.691,
    tz: 'Europe/Amsterdam',
    skyline: 'maastricht',
    note: 'UWC Maastricht · IB Diploma',
  },
  { id: 'salzburg', name: 'Salzburg', country: 'Austria', lat: 47.8, lon: 13.044, tz: 'Europe/Vienna', skyline: 'salzburg' },
  { id: 'venice', name: 'Venice', country: 'Italy', lat: 45.438, lon: 12.336, tz: 'Europe/Rome', skyline: 'venice' },
  { id: 'nice', name: 'Nice', country: 'France', lat: 43.703, lon: 7.266, tz: 'Europe/Paris', skyline: 'nice' },
  { id: 'split', name: 'Split', country: 'Croatia', lat: 43.508, lon: 16.44, tz: 'Europe/Zagreb', skyline: 'split' },
  {
    id: 'washington',
    name: 'Washington, D.C.',
    country: 'United States',
    lat: 38.907,
    lon: -77.037,
    tz: 'America/New_York',
    skyline: 'washington',
  },
  { id: 'miami', name: 'Miami', country: 'United States', lat: 25.762, lon: -80.192, tz: 'America/New_York', skyline: 'miami' },
  {
    id: 'sanfrancisco',
    name: 'San Francisco',
    country: 'United States',
    lat: 37.775,
    lon: -122.419,
    tz: 'America/Los_Angeles',
    skyline: 'sanfrancisco',
  },
];
