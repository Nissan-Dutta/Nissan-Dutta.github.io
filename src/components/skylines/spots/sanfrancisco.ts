import type { SpotDef } from './types';
import { sanfrancisco } from '../sanfrancisco';
import { paintedLadies } from './sanfrancisco-paintedladies';
import { cableCarCalifornia } from './sanfrancisco-cablecar';

export const sanfranciscoSpots: SpotDef[] = [
  { id: 'goldengate', name: 'Golden Gate Bridge', draw: sanfrancisco },
  { id: 'paintedladies', name: 'The Painted Ladies', draw: paintedLadies },
  { id: 'cablecar', name: 'Cable car on California Street', draw: cableCarCalifornia },
];
