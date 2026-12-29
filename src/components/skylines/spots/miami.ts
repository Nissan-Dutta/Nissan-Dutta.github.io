import type { SpotDef } from './types';
import { miami } from '../miami';
import { oceanDrive } from './miami-oceandrive';
import { lifeguard } from './miami-lifeguard';

export const miamiSpots: SpotDef[] = [
  { id: 'beach', name: 'Ocean Drive and the beach', draw: miami },
  { id: 'oceandrive', name: 'Ocean Drive Art Deco', draw: oceanDrive },
  { id: 'lifeguard', name: 'South Beach lifeguard towers', draw: lifeguard },
];
