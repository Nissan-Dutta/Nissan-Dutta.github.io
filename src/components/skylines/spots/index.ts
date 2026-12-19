// Famous spots for each place. The home page shows them as the background of
// the whole page: one spot at a time, changing as the visitor scrolls.
import type { SpotDef } from './types';
import { maastrichtSpots } from './maastricht';
import { salzburgSpots } from './salzburg';
import { veniceSpots } from './venice';
import { niceSpots } from './nice';
import { splitSpots } from './split';
import { washingtonSpots } from './washington';
import { miamiSpots } from './miami';
import { sanfranciscoSpots } from './sanfrancisco';

export type { SpotDef } from './types';

export const spotsByPlace: Record<string, SpotDef[]> = {
  maastricht: maastrichtSpots,
  salzburg: salzburgSpots,
  venice: veniceSpots,
  nice: niceSpots,
  split: splitSpots,
  washington: washingtonSpots,
  miami: miamiSpots,
  sanfrancisco: sanfranciscoSpots,
};
