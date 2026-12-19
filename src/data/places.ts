// Places the home page can show behind its sections: each one has its real
// local time, its live weather and a few drawn famous spots
// (src/components/skylines/spots/, registered in spots/index.ts).
//
// To add a place: add an entry below and a spots file for it.

export interface Place {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  /** IANA time zone, used for the local clock even when weather is unavailable. */
  tz: string;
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
    note: 'UWC Maastricht · IB Diploma',
  },
  { id: 'salzburg', name: 'Salzburg', country: 'Austria', lat: 47.8, lon: 13.044, tz: 'Europe/Vienna' },
  { id: 'venice', name: 'Venice', country: 'Italy', lat: 45.438, lon: 12.336, tz: 'Europe/Rome' },
  { id: 'nice', name: 'Nice', country: 'France', lat: 43.703, lon: 7.266, tz: 'Europe/Paris' },
  { id: 'split', name: 'Split', country: 'Croatia', lat: 43.508, lon: 16.44, tz: 'Europe/Zagreb' },
  {
    id: 'washington',
    name: 'Washington, D.C.',
    country: 'United States',
    lat: 38.907,
    lon: -77.037,
    tz: 'America/New_York',
  },
  { id: 'miami', name: 'Miami', country: 'United States', lat: 25.762, lon: -80.192, tz: 'America/New_York' },
  {
    id: 'sanfrancisco',
    name: 'San Francisco',
    country: 'United States',
    lat: 37.775,
    lon: -122.419,
    tz: 'America/Los_Angeles',
  },
];
