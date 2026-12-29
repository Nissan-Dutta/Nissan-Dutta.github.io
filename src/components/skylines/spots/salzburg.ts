import type { SpotDef } from './types';
import { salzburg } from '../salzburg';
import { mirabell } from './salzburg-mirabell';
import { cathedral } from './salzburg-cathedral';
import { getreidegasse } from './salzburg-getreidegasse';

export const salzburgSpots: SpotDef[] = [
  { id: 'fortress', name: 'Hohensalzburg over the Salzach', draw: salzburg },
  { id: 'mirabell', name: 'Mirabell Gardens', draw: mirabell },
  { id: 'cathedral', name: 'Salzburg Cathedral', draw: cathedral },
  { id: 'getreidegasse', name: 'Getreidegasse and Mozart’s birthplace', draw: getreidegasse },
];
