// The markup of every spot, grouped by place, plus a short content hash so the
// files can be cached forever and still change when a drawing changes.
import { createHash } from 'node:crypto';
import { places } from '../../../data/places';
import { spotsByPlace } from './index';

/** Spot markup for one place, keyed by spot id, as JSON. */
export function spotPayload(placeId: string): string {
  const spots = spotsByPlace[placeId] ?? [];
  return JSON.stringify(Object.fromEntries(spots.map((s) => [s.id, s.draw()])));
}

/** One hash over every place's payload (drawings are deterministic, so it only changes with them). */
export const spotsVersion: string = createHash('sha256')
  .update(places.map((p) => spotPayload(p.id)).join('|'))
  .digest('hex')
  .slice(0, 12);
