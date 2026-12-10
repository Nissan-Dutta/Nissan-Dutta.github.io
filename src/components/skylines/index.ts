import { places, type SkylineId } from '../../data/places';
import { maastricht } from './maastricht';
import { salzburg } from './salzburg';
import { venice } from './venice';
import { nice } from './nice';
import { split } from './split';
import { washington } from './washington';
import { miami } from './miami';
import { sanfrancisco } from './sanfrancisco';
import { generic } from './generic';

const drawings: Record<SkylineId, () => string> = {
  maastricht,
  salzburg,
  venice,
  nice,
  split,
  washington,
  miami,
  sanfrancisco,
  generic,
};

/** Inner SVG markup for a place's skyline (paths only; the caller supplies the <svg>). */
export function skylineMarkup(id: SkylineId): string {
  return (drawings[id] ?? generic)();
}

/**
 * Markup for every place after the first, keyed by place id, as JSON. The first
 * skyline is part of the page; the hero fetches the rest once the page is idle.
 */
export function skylinePayload(): string {
  return JSON.stringify(Object.fromEntries(places.slice(1).map((p) => [p.id, skylineMarkup(p.skyline)])));
}
