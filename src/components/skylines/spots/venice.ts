import type { SpotDef } from './types';
import { venice } from '../venice';
import { rialto } from './venice-rialto';
import { sanmarco } from './venice-sanmarco';

export const veniceSpots: SpotDef[] = [
  { id: 'lagoon', name: 'San Marco from the lagoon', draw: venice },
  { id: 'rialto', name: 'Rialto Bridge', draw: rialto },
  { id: 'sanmarco', name: 'Piazza San Marco', draw: sanmarco },
];
