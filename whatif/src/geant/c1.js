import * as L from './lieux.js'; import * as L2 from './lieux2.js'; import {troupe,petits} from './gens.js'; import {S_,MOOD} from '../gateau/kit.js'; import {CAST} from '../maman.js';
Object.assign(S_,L,L2);Object.assign(MOOD,L.MOODG,L2.MOODG2);troupe(CAST);petits(CAST);
await import('./a.js');await import('./b.js');
