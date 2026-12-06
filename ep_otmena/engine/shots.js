// ===== shots: автоматический монтаж и рендер кадра =====
let TL=null,SHOTS=[];
function hashStr(s){let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))%100003;return h}
const STRONG=new Set(['shock','scared','cry','smug','angry','love']);

function plan(tl){
  TL=tl;SHOTS=[];LANG=tl.lang||'ru';
  const L=tl.lines;let lastScene=null,lastLoc=null,ctr=0,press=0;
  for(let i=0;i<L.length;i++){
    const line=L[i],t0=line.start,t1=i+1<L.length?L[i+1].start:tl.total;
    if(line.insert==='remote_press'){
      press++;const mem=Math.max(4,100-press*3);
      const pd=line.text?Math.min(0.6,(t1-t0)*0.45):0.32;
      if(line.flags.includes('rewind')&&lastScene){SHOTS.push({kind:'insert',ins:'remote_press',t0,t1:t0+pd,line});SHOTS.push({kind:'rewind',t0:t0+pd,t1,src:lastScene,mem});}
      else SHOTS.push({kind:'insert',ins:'remote_press',t0,t1,line});
      continue;
    }
    if(line.insert){SHOTS.push({kind:'insert',ins:line.insert,t0,t1,line});continue;}
    const dur=t1-t0,locChanged=line.loc!==lastLoc;lastLoc=line.loc;
    const parts=dur>6.4?3:(dur>3.3?2:1);
    for(let p=0;p<parts;p++){
      const a=t0+dur*p/parts,b=t0+dur*(p+1)/parts;
      const fr=chooseFraming(line,p,locChanged,ctr++);
      const sh={kind:'scene',t0:a,t1:b,line,fr,move:chooseMove(line,ctr,p),part:p,entry:locChanged&&p===0&&fr.type==='wide'&&!!line.chars.hero};
      SHOTS.push(sh);lastScene=sh;
    }
  }
  return SHOTS.length;
}
function ids(line){return Object.keys(line.chars).filter(k=>k!=='bus')}
function chooseFraming(line,p,locChanged,ctr){
  const id=ids(line);
  if(line.acts.includes('car')&&line.loc==='city_night') return {type:p%2?'carclose':'carint'};
  if(locChanged&&p===0&&!line.speaker) return {type:'wide'};
  if(line.acts.some(a=>['jump','kick','bus_brake','shelf','walk_away'].includes(a))) return {type:'wide'};
  if(id.length===0) return {type:'wide'};
  if(line.speaker){
    const others=id.filter(k=>k!==line.speaker);
    if(p===0) return others.length&&ctr%2===0?{type:'ots',target:line.speaker,listener:others[0]}:{type:'close',target:line.speaker};
    return others.length?{type:'close',target:others[0]}:{type:'medium'};
  }
  const hero=id.includes('hero')?'hero':id[0];
  if(p>0&&STRONG.has(line.chars[hero])) return {type:'close',target:hero};
  if(line.flags.includes('punch')&&id.length<=2) return {type:'close',target:hero};
  if(id.length===1) return [{type:'medium'},{type:'close',target:id[0]},{type:'medium'},{type:'wide'}][(ctr+p)%4];
  const cyc=[{type:'medium'},{type:'close',target:hero},{type:'wide'},{type:'medium'},{type:'close',target:id.find(k=>k!==hero)||hero}];
  return cyc[(ctr+p)%cyc.length];
}
function chooseMove(line,ctr,p){
  const f=line.flags,emo=Object.values(line.chars);
  const m={type:['push','panR','pull','push','panL','rise'][(ctr*7+p*3)%6],punch:f.includes('punch')&&p===0,hand:f.includes('fast')||emo.includes('scared'),dutch:emo.includes('angry')||emo.includes('scared')?((ctr%2)?3:-3):0};
  return m;
}
// ---------- расстановка ----------
function placeChars(locName,list){
  const loc=LOC[locName];const slots=loc.slots.slice();const pos={};
  const center=slots.reduce((b,s,i)=>Math.abs(s[0]-960)<Math.abs(slots[b][0]-960)?i:b,0);
  const order=slots.map((s,i)=>i).sort((a,b)=>Math.abs(slots[a][0]-slots[center][0])-Math.abs(slots[b][0]-slots[center][0]));
  let rest=list.slice();
  if(list.length===1){pos[list[0]]=slots[center];return pos}
  if(rest.includes('hero')){const hi=list.length===2?Math.min(center+1,slots.length-1):center;pos.hero=slots[hi];rest=rest.filter(k=>k!=='hero');order.splice(order.indexOf(hi),1);}
  rest.forEach((k,i)=>{const si=order[i%order.length];pos[k]=slots[si]||slots[0];});
  // если двое — плотнее друг к другу
  if(list.length===2){const [a,b]=list;const mid=(pos[a][0]+pos[b][0])/2;const gap=Math.sign(pos[b][0]-pos[a][0])||1;pos[a]=[mid-gap*190,pos[a][1],pos[a][2]];pos[b]=[mid+gap*190,pos[b][1],pos[b][2]];}
  return pos;
}
function headPos(id,p){const s=p[2]*(CAST[id]?CAST[id].s:1);return [p[0],p[1]-392*s,s]}

// ---------- поза персонажа ----------
function poseChar(id,emo,line,lt,dur,T,p,sp,acts){
  const base=CAST[id]||CAST.npc1,face=FACE[emo]||FACE.neutral,seed=hashStr(id);
  const o={...base,x:p[0],y:p[1],s:p[2]*base.s,eyes:face.eyes,mouth:face.mouth,brow:face.brow,look:(face.look||[0,0]).slice(),tears:face.tears||0,blushK:face.blushK||1};
  o.blink=blinkAt(T,seed);o.bob=Math.sin(T*2+seed)*2.5;
  const sw=Math.sin(T*1.4+seed)*4;o.armL=[10+sw,8];o.armR=[10-sw,8];
  switch(emo){
    case 'happy':case 'grin':o.armL=[28+sw,24];o.armR=[28-sw,24];break;
    case 'shock':o.armL=[150,30];o.armR=[150,30];o.bob=-Math.abs(Math.sin(lt*10))*4*(1-clamp(lt));break;
    case 'scared':o.armL=[22,125];o.armR=[22,125];o.x+=Math.sin(T*40)*2.5;break;
    case 'angry':o.armL=[18,70];o.armR=[18,70];o.lean=Math.sin(T*3)*1.5;break;
    case 'smug':o.armL=[22,110];o.armR=[38,112];break;
    case 'think':o.armR=[44,150];o.armL=[10,90];break;
    case 'cry':o.armL=[34,150];o.armR=[34,150];o.headTilt=6;break;
    case 'love':o.armL=[26,112];o.armR=[26,112];o.headTilt=-6;break;
    case 'sad':o.armL=[4,4];o.armR=[4,4];o.headTilt=7;break;
  }
  if(sp&&sp.id===id){
    const f=Math.floor((T-sp.line.start)*30);const env=sp.line.env||[];o.talk=env[f]||0;
    if(['neutral','happy','grin','smug'].includes(emo)){o.armR=[40+18*Math.sin(T*3.1),40+22*Math.sin(T*2.3)];}
  } else if(sp&&sp.pos){o.look=[Math.sign(sp.pos[0]-o.x)*0.8,o.look[1]];}
  else if(id!=='hero'&&line.chars.hero&&p.heroX!==undefined){o.look=[Math.sign(p.heroX-o.x)*0.6,o.look[1]];}
  // действия
  const has=a=>acts.includes(a);
  if(id==='hero'){
    if(has('remote')){o.hold='remote';o.armR=[62,88];o.glow=0.55;o.glowT=T;}
    if(has('remote_broken')){o.hold='remote_broken';o.armR=[62,88];}
    if(has('phone')){o.hold='phone';o.armR=[52,108];o.look=[0.6,0.6];}
    if(has('cake')){o.hold='cake';o.armR=[28,78];o.armL=[28,78];}
    if(has('tray')){o.hold='tray';o.armR=[60,40];}
    if(has('pocket')){o.armR=[2,-10];o.look=[0.5,0.8];}
    if(has('dodge')){o.lean=-14*eo(lt/0.3);o.x-=70*eo(lt/0.3);}
    if(has('jump')){const k=eo(clamp(lt/0.35));o.lean=-55*k;o.y-=120*Math.sin(clamp(lt/0.6)*Math.PI);o.x-=220*k;o.armL=[160,10];o.armR=[160,10];o.legL=30;o.legR=-20;}
    if(has('catch')){o.armL=[165,8];o.armR=[165,8];o.hold='ball';}
    if(has('shelf')){o.armR=[90,10];o.lean=-8;}
  }
  if(has('notebook')&&(id===(sp&&sp.id)||id==='lyoha')){o.hold='notebook';o.armR=[46,80];}
  if(has('icecream')&&id==='sonya'){o.hold='icecream';o.armR=[60,70];}
  if(has('icecream_drop')&&id==='sonya'){o.armR=[90,20];o.mouth='o';}
  if(has('money')&&id==='boss'){o.hold='money';o.armR=[60,60];}
  if(has('coffee')&&id==='mom') o.hold='coffee';
  if((has('run')||has('walk'))&&(id==='hero'||(!line.chars.hero&&id===ids(line)[0])||id==='sonya')){
    const ph=T*(has('run')?11:7),a=has('run')?30:18;o.legL=Math.sin(ph)*a;o.legR=-Math.sin(ph)*a;o.armL=[-Math.sin(ph)*a+8,30];o.armR=[Math.sin(ph)*a+8,30];o.bob=-Math.abs(Math.sin(ph))*8;o.x+=(lt-dur/2)*(has('run')?320:140);
  }
  if(has('walk_away')&&id==='lyoha'){const ph=T*7;o.legL=Math.sin(ph)*18;o.legR=-Math.sin(ph)*18;o.x+=lt*260;o.flip=-1;}
  if(has('kick')&&id==='npc1'){o.legR=lerp(-30,70,eo(clamp(lt/0.3)));o.armL=[40,10];}
  if(has('fall')&&(id==='gosha'||id==='robber')){const k=eo(clamp(lt/0.5));o.lean=75*k;o.y+=40*k;o.eyes='wide';o.mouth='o';}
  if(has('hug')&&id==='mom'){o.armL=[80,40];o.armR=[80,40];}
  return o;
}
// ---------- состояние локации от действий ----------
function locState(line,lt,T){
  const st={},a=line.acts;
  if(a.includes('newcar')){st.newcar=1;st.newcarDriver=!!line.chars.driver;}
  if(a.includes('balloons')) st.balloons=1;
  if(a.includes('tv')) st.tvText='ТЫ В ЭФИРЕ';
  if(line.chars.bus||a.includes('bus_brake')){st.bus=1;st.busX=a.includes('bus_brake')?lerp(2600,1500,eo(clamp(lt/0.8))):lerp(2200,-700,lt/1.8);}
  if(line.loc==='crosswalk'&&(a.includes('ball')||a.includes('run'))) st.red=1;
  return st;
}
function props(line,lt,T,pos){
  let s='';const a=line.acts;
  if(a.includes('ball')&&line.loc==='crosswalk') s+=holdItem('ball',lerp(900,1400,eo(clamp(lt/1.6))),880,{},1);
  if(a.includes('shelf')){for(let i=0;i<12;i++){const k=clamp((lt-0.1-i*0.03)/0.6);s+=`<g transform="translate(${1100+i*30+k*(i-6)*30},${700+k*k*200}) rotate(${k*200*(i%2?1:-1)})">${R(-18,-26,36,52,['#e0663f','#5d9b4b','#f2c230'][i%3],'rx="6"')}</g>`}}
  if(a.includes('confetti')||(a.includes('crowd')&&line.loc==='city_day')){for(let i=0;i<50;i++){const x=rnd(i)*2200-140,y=((lt*400*(0.6+rnd(i+3)))+rnd(i+7)*1100)%1200-100;s+=R(x,y,14,22,['#ff3d9a','#3dd8ff','#ffcf3d','#7aff7a'][i%4],`transform="rotate(${T*200+i*30} ${x} ${y})"`)}}
  if(a.includes('crowd')&&line.loc==='city_day') s+=crowdRows(200,1800,980,1,0.5,77,1,T);
  if(a.includes('icecream_drop')){const p=pos.sonya;if(p){const k=clamp(lt/0.5);s+=k<1?C(p[0]+60,p[1]-260+k*k*250,18,'#ffc8d6'):E(p[0]+60,p[1],34,10,'#ffc8d6');}}
  if(a.includes('bus_brake')) for(let i=0;i<8;i++) s+=`<line x1="${1700+i*20}" y1="${930+i*12}" x2="${2400}" y2="${930+i*12}" stroke="#fff" stroke-width="4" opacity="0.5"/>`;
  return s;
}
// ---------- рендер сцены ----------
function renderScene(sh,T){
  const line=sh.line,loc=LOC[line.loc]||LOC.street_day,lt=T-sh.t0,dur=sh.t1-sh.t0;
  if(sh.fr.type==='carint'||sh.fr.type==='carclose') return renderCar(sh,T,lt,dur);
  const st=locState(line,lt,T);let s=loc.draw(T,st);s+=extras(line.loc,T);
  const list=ids(line);const pos=placeChars(line.loc,list);
  const heroX=pos.hero?pos.hero[0]:undefined;
  const sp=line.speaker?{id:line.speaker,line,pos:pos[line.speaker]}:null;
  const fr=sh.fr;
  const drawn=list.filter(k=>!(fr.type==='ots'&&k===fr.listener));
  const chars=drawn.map(k=>{const p=pos[k].slice();p.heroX=heroX;p.entry=sh.entry;const oth=list.filter(j=>j!==k);p.focusX=k==='hero'?(oth.length?oth.reduce((a,j)=>a+pos[j][0],0)/oth.length:undefined):heroX;return poseChar(k,line.chars[k],line,lt,dur,T,p,sp,line.acts)}).sort((a,b)=>a.y-b.y);
  s+=chars.map(o=>char(o)).join('');
  s+=props(line,lt,T,pos);
  s+=fgTable(line.loc,sh.fr,pos,drawn);
  s+=loc.fg(T);
  s+=lightFX(line.loc,T);
  // камера
  let cx=960,cy=540,sc=1.0;
  if(fr.type==='wide'){cx=960;cy=540;sc=1.02;}
  else if(fr.type==='medium'){const xs=list.map(k=>pos[k][0]);const mn=Math.min(...xs),mx=Math.max(...xs);const hp=list.map(k=>headPos(k,pos[k]));cx=(mn+mx)/2;sc=clamp(1650/((mx-mn)+620),1.4,2.0);cy=Math.min(...hp.map(h=>h[1]))+215/sc+10;}
  else if(fr.type==='close'||fr.type==='ots'){const k=fr.target in pos?fr.target:list[0];const h=headPos(k,pos[k]);sc=(fr.type==='ots'?1.95:2.6)/h[2]*1.0;cx=h[0]+(fr.type==='ots'?(fr.listener&&pos[fr.listener]&&pos[fr.listener][0]<h[0]?-120:120):0);cy=h[1]+150/sc;}
  const mv=sh.move,k=lt/dur;
  let msc=1,dx=0,dy=0;
  if(mv.type==='push') msc=lerp(1,1.07,eo(k));else if(mv.type==='pull') msc=lerp(1.07,1,eo(k));
  else if(mv.type==='panL') dx=lerp(50,-50,eio(k));else if(mv.type==='panR') dx=lerp(-50,50,eio(k));else if(mv.type==='rise') dy=lerp(30,-30,eio(k));
  if(mv.punch) msc*=lerp(1.0,1.13,eo(clamp(lt/0.14)));
  msc*=1+0.03*(1-eo(clamp(lt/0.3)));
  let S=sc*msc;let X=cx+dx/S,Y=cy+dy/S;
  X=clamp(X,-480+960/S,2400-960/S);Y=clamp(Y,-380+540/S,1500-540/S);
  let shx=0,shy=0;if(mv.hand){shx=Math.sin(T*9.1)*5+Math.sin(T*23)*2;shy=Math.cos(T*7.3)*4+Math.sin(T*19)*2;}
  let over='';
  if(fr.type==='ots'&&pos[fr.listener]){const left=pos[fr.listener][0]<pos[fr.target][0];const ox=left?230:1690,col=(CAST[fr.listener]||CAST.npc1).hoodie;
    over+=`<g filter="url(#blur14)"><path d="M${ox-360},1100 Q${ox-330},820 ${ox},800 Q${ox+330},820 ${ox+360},1100Z" fill="${col}"/>${C(ox,600,250,'url(#headGrad)')}</g>`;}
  return {inner:s,cam:[X,Y,S],rot:mv.dutch*eo(k),shake:[shx,shy],over};
}
function renderCar(sh,T,lt,dur){
  const line=sh.line;let s=R(-500,-400,2900,1900,'#14102a');
  for(let i=0;i<36;i++){const x=((i*173-T*900)%2600+2600)%2600-400,y=200+rnd(i)*500;s+=C(x,y,20+rnd(i+1)*40,['#ff3d9a','#3dd8ff','#ffcf3d','#c38bff','#fff'][i%5],'opacity="0.55" filter="url(#blur14)"')}
  for(let i=0;i<6;i++){const x=((i*420-T*1500)%2800+2800)%2800-400;s+=R(x,120,180,700,'#2a2050','opacity="0.6"')}
  s+=`<path d="M-500,-400 L2400,-400 L2400,140 Q960,90 -500,140Z" fill="#1b1b24"/><path d="M-500,820 Q960,760 2400,820 L2400,1500 L-500,1500Z" fill="#1b1b24"/>`;
  s+=R(860,100,60,760,'#1b1b24');
  const sweep=((T*0.7)%2)*2400-600;s+=R(sweep,0,300,1080,'#ff3d9a','opacity="0.10" filter="url(#blur24)"');s+=C(1320,700,420,'#ff6bd0','opacity="0.18" filter="url(#blur24)"')+C(520,700,380,'#3dd8ff','opacity="0.15" filter="url(#blur24)"');
  const sp=line.speaker?{id:line.speaker,line}:null;
  const lst=[['driver',[520,1180,1.25]],['hero',[1320,1180,1.3]]];
  lst.forEach(([id,p])=>{if(line.chars[id]||id==='driver'||id==='hero'){const emo=line.chars[id]||'neutral';const o=poseChar(id,emo,line,lt,dur,T,p,sp,[]);o.seated=true;o.glow=0;s+=char(o)}});
  s+=R(-500,880,2900,600,'#2b1d24')+R(-500,880,2900,20,'#3b2a30');
  s+=R(-500,-400,2900,1900,'#6a3aaa','opacity="0.12"');
  const close=sh.fr.type==='carclose';const tgt=line.speaker==='driver'?520:1320;
  const S=close?1.9:1.4;const X=close?tgt:930,Y=close?660:690;
  return {inner:s,cam:[X,Y,S*lerp(1,1.05,lt/dur)],rot:0,shake:[Math.sin(T*13)*2,Math.sin(T*17)*2],over:''};
}
// ---------- кадр ----------
function findShot(T){let lo=0,hi=SHOTS.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(SHOTS[m].t0<=T)lo=m;else hi=m-1}return SHOTS[lo]}
function compose(r){
  const [X,Y,S]=r.cam,[sx,sy]=r.shake||[0,0];
  return `<g transform="translate(${960+sx},${540+sy}) rotate(${r.rot||0}) scale(${S}) translate(${-X},${-Y})">${r.inner}</g>${r.over||''}`;
}
function renderFrame(T){
  const sh=findShot(T);let out='';
  if(sh.kind==='scene') out=compose(renderScene(sh,T));
  else if(sh.kind==='insert'){const f=INSERTS[sh.ins]||INSERTS.remote;const lt=T-sh.t0,d=sh.t1-sh.t0;const r=f(lt,d,T,sh.line);const sk=r.shake||0;out=compose({inner:r.svg,cam:r.cam,rot:0,shake:[Math.sin(T*40)*sk,Math.cos(T*33)*sk]});}
  else if(sh.kind==='rewind'){const src=sh.src,lt=T-sh.t0,d=sh.t1-sh.t0;const Tb=Math.max(src.t0,src.t1-0.01-lt*4);out=compose(renderScene(src,Tb))+rewindOverlay(lt,d,sh.mem);}
  const L=TL.lines;for(const ln of L){if(ln.flags.includes('subscribe')&&T>=ln.start&&T<ln.start+ln.dur+1.2){out+=subscribeCard(T-ln.start-0.3);}}
  document.getElementById('stage').innerHTML=out;
  return SHOTS.indexOf(sh);
}
