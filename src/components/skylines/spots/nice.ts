import type { SpotDef } from './types';
import { nice } from '../nice';
import { negresco } from './nice-negresco';
import { castlehill } from './nice-castlehill';

export const niceSpots: SpotDef[] = [
  { id: 'baie', name: 'Baie des Anges', draw: nice },
  { id: 'negresco', name: 'Hotel Negresco on the Promenade', draw: negresco },
  { id: 'castlehill', name: 'Castle Hill and the old town', draw: castlehill },
];
