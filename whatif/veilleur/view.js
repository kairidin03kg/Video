// node view.js module width ss out expr : one picture
const{open,grab}=require('./page');(async()=>{const[,,m,w,ss,...r]=process.argv;const t=Date.now(),x=await open(m,+w,+ss);console.log('load',Date.now()-t);for(let i=0;i<r.length;i+=2){const t=Date.now();await x.p.evaluate(r[i+1]);await grab(x.p,r[i]);console.log(r[i],Date.now()-t)}await x.close()})();
