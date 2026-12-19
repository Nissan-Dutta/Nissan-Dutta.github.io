import type { SpotDef } from './types';
import { washington } from '../washington';
import { lincoln } from './washington-lincoln';
import { capitol } from './washington-capitol';

export const washingtonSpots: SpotDef[] = [
  { id: 'mall', name: 'The National Mall', draw: washington },
  { id: 'lincoln', name: 'Lincoln Memorial', draw: lincoln },
  { id: 'capitol', name: 'U.S. Capitol', draw: capitol },
];
