// a cold stone with red wool round it
import * as K from './k.js';
export const PIERRE=(p,R=K.euler(.4,.6),s=.135,n='pl')=>{K.PR(n,K.S_.rocheF,p,R,s,2);K.PR(n+'t',K.S_.tour_l,p,R,s,2)};
