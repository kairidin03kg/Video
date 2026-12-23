// node render.js outdir width passes : every frame, split over 3 browsers
const{open,save}=require('./page'),fs=require('fs');(async()=>{const[,,o,w='1920',p='2',from='0']=process.argv;fs.mkdirSync(o,{recursive:true});const N=3;let next=+from,n=1e9;const t=Date.now();
await Promise.all([...Array(N)].map(async()=>{const x=await open(+w);n=await x.p.evaluate('film.frames');fs.writeFileSync(o+'/timeline.json',await x.p.evaluate('JSON.stringify({frames:film.frames,voice:film.voice,events:film.events,shots:film.shots.map(s=>({name:s.name,t0:s.t0,t1:s.t1,size:s.size}))})'));
 while(next<n){const i=next++;save(`${o}/${String(i).padStart(4,'0')}.jpg`,await x.p.evaluate(`(film.frame(world,ctx,${i},${p}),shot(.96))`))}await x.close()}));console.log(n,'frames',(Date.now()-t)/1000|0,'s')})();
