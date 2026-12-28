import * as W from './world.js'; import * as G from './geo.js'; import {U,THREE} from './engine.js';
let film={};try{film=await import({arc:'./arc.js',maman:'./maman.js',punch:'./punch.js',fight:'./fight.js',dino:'./maman.js',cata:'./maman.js',jumeau:'./maman.js',gateau:'./maman.js',geant:'./maman.js',camion:'./maman.js',chien:'./maman.js',meteore:'./maman.js'}[new URLSearchParams(location.search).get('film')]||'./film.js');if(film.chapter)await film.chapter()}catch(e){console.log('film: '+e.stack)}
const q=new URLSearchParams(location.search),w=+q.get('w')||1920,h=Math.round(w*9/16);const o=document.getElementById('o');o.width=w;o.height=h;const ctx=o.getContext('2d',{willReadFrequently:false});
const t0=performance.now();const w0=(film.build||W.build)(w,h);console.log('build',(performance.now()-t0|0)+'ms');
Object.assign(window,{W,G,U,THREE,world:w0,ctx,film,shot:(q=.93)=>o.toDataURL('image/jpeg',q),ready:true});
