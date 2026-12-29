import type { SpotDef } from './types';
import { split } from '../split';
import { peristyle } from './split-peristyle';
import { marjan } from './split-marjan';

export const splitSpots: SpotDef[] = [
  { id: 'harbour', name: 'Diocletian’s Palace from the harbour', draw: split },
  { id: 'peristyle', name: 'The Peristyle', draw: peristyle },
  { id: 'marjan', name: 'Marjan and the Riva', draw: marjan },
];
