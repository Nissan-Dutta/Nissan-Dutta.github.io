import type { SpotDef } from './types';
import { maastricht } from '../maastricht';
import { vrijthof } from './maastricht-vrijthof';
import { university } from './maastricht-university';
import { bonnefanten } from './maastricht-bonnefanten';

export const maastrichtSpots: SpotDef[] = [
  { id: 'maas', name: 'The Maas and Sint Servaasbrug', draw: maastricht },
  { id: 'vrijthof', name: 'Vrijthof', draw: vrijthof },
  { id: 'university', name: 'Maastricht University', draw: university },
  { id: 'bonnefanten', name: 'Bonnefanten on the Maas', draw: bonnefanten },
];
