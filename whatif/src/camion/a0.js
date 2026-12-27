import * as L from './lieux.js'; import * as L2 from './lieux2.js'; import {horloge} from '../gateau/lieux.js'; import {troupe} from './gens.js'; import {S_,MOOD} from '../gateau/kit.js'; import {CAST} from '../maman.js';
Object.assign(S_,L,L2,{horloge});Object.assign(MOOD,L.MOODC);troupe(CAST);
