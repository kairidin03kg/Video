// ===== core: утилиты, персонажи, предметы в руках =====
const clamp=(t,a=0,b=1)=>Math.min(Math.max(t,a),b);
const lerp=(a,b,t)=>a+(b-a)*t;
const eo=t=>1-Math.pow(1-clamp(t),3);
const eio=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const back=t=>{t=clamp(t);const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const D2R=Math.PI/180;
function hex2rgb(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))}
function shade(h,a){const c=hex2rgb(h);const m=a<0?0:255;const k=Math.abs(a);return '#'+c.map(v=>Math.round(v+(m-v)*k).toString(16).padStart(2,'0')).join('')}
function mix(h1,h2,k){const a=hex2rgb(h1),b=hex2rgb(h2);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('')}
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function blinkAt(t,seed){const per=2.4+rnd(seed)*1.8;const ph=(t+rnd(seed+3)*per)%per;return ph<0.12?Math.sin(ph/0.12*Math.PI):0}
function R(x,y,w,h,f,ex=''){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex}/>`}
function C(x,y,r,f,ex=''){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ex}/>`}
function E(x,y,rx,ry,f,ex=''){return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${ex}/>`}
function T(x,y,s,txt,f,ex=''){return `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" ${ex}>${tr(txt)}</text>`}
// ---- локализация надписей в кадре: язык берётся из timeline.json (lang) ----
let LANG='ru';
const EN={'+ ПОПОЛНЕНИЕ':'+ ADD MONEY','24 ЧАСА':'24/7','7 · ЦЕНТР':'7 · DOWNTOWN','АПТЕКА':'PHARMACY','БАР':'BAR','Баланс':'Balance',
 'ВОПРОСОВ':'QUESTIONS','ВСЕ, КТО ВИДЕЛ — ЗВОНИТЕ 02':'IF YOU SEE HIM — CALL 911','ВЫ ПОДПИСАНЫ':'SUBSCRIBED','ГОРОДСКОЙ КУБОК · ГОРОДСКОЙ КУБОК':'CITY CUP · CITY CUP · CITY CUP',
 'ЗНАЕТ БУДУЩЕЕ':'KNOWS THE FUTURE','КАРАОКЕ':'KARAOKE','КИНО':'CINEMA','КОФЕ':'COFFEE','МАЛЬЧИК, КОТОРЫЙ':'THE BOY WHO','МИЛЛИОН ВОПРОСОВ':'MILLION QUESTIONS',
 'МИЛЛИОН':'MILLION','МОЙ БАНК':'MY BANK','НОВОСТИ · НОВОСТИ · НОВОСТИ':'BREAKING NEWS · BREAKING NEWS','ОБУВЬ':'SHOES','ОТМЕНА':'UNDO','ОТМЕНА.ТВ':'UNDO.TV',
 'ПАМЯТЬ':'MEMORY','ПОДПИСАТЬСЯ':'SUBSCRIBE','ПОСЛЕДНИЙ ВОПРОС':'FINAL QUESTION','ПРОДУКТЫ':'GROCERY','РАЗЫСКИВАЕТСЯ':'WANTED','С ДНЁМ РОЖДЕНИЯ':'HAPPY BIRTHDAY',
 'С ПРАЗДНИКОМ':'CONGRATS!','СТОЛОВАЯ':'CAFETERIA','ТЫ В ЭФИРЕ':'YOU ARE ON AIR','ЦВЕТЫ':'FLOWERS','Что если?':'What if?','ШАУРМА':'TACOS',
 'истории каждый день':'a new story every day','₽':'$','−1 воспоминание':'−1 memory','−10 СЕК':'−10 SEC','◀◀ 10 СЕК':'◀◀ 10 SEC',
 '❤ нравится':'❤ liked','💬 «как ты это сделал??»':'💬 "how did you do that??"','💬 «легенда»':'💬 "legend"','🔁 репост':'🔁 shared'};
function tr(s){return LANG==='en'&&typeof s==='string'&&EN[s]!==undefined?EN[s]:s}
function cur(v){v=Math.round(v);return LANG==='en'?'$'+v.toLocaleString('en-US'):money(v)+' ₽'}

// ---------- роли (внешность) ----------
const CAST={
  hero:{hoodie:'#1fb5a8',pants:'#262d4a',acc:'phones',outfit:'hoodie',s:1},
  mom:{hoodie:'#d9707f',pants:'#3a3446',hair:'long',hairColor:'#6b4226',outfit:'cardigan',s:1.06},
  sonya:{hoodie:'#f39ac0',pants:'#5b4a8a',hair:'pigtails',hairColor:'#8a5230',outfit:'hoodie',s:0.72},
  lyoha:{hoodie:'#ee7a3a',pants:'#2b3550',hair:'curly',hairColor:'#2b1d14',acc:'glasses',outfit:'hoodie',s:1},
  gosha:{hoodie:'#3d4a5c',pants:'#1d2230',hair:'cap',hairColor:'#c0394b',outfit:'hoodie',s:1.13},
  vika:{hoodie:'#8f6ad8',pants:'#2c2f45',hair:'ponytail',hairColor:'#3a2418',outfit:'hoodie',s:0.98},
  teacher:{hoodie:'#2f63b8',pants:'#2f63b8',hair:'bald',acc:'mustache_whistle',outfit:'track',s:1.1},
  host:{hoodie:'#2b2f45',pants:'#20232f',hair:'slick',hairColor:'#161616',acc:'bowtie',outfit:'suit',s:1.05},
  cop:{hoodie:'#3b4f6b',pants:'#2b3a52',hair:'policecap',hairColor:'#2b3a52',outfit:'uniform',s:1.1,acc:'mustache'},
  driver:{hoodie:'#6b4b36',pants:'#2b2b33',hair:'flatcap',hairColor:'#3a3a3a',acc:'mustache',outfit:'jacket',s:1.08},
  granny:{hoodie:'#9b6fae',pants:'#4a3b55',hair:'scarf',hairColor:'#e07a5f',outfit:'cardigan',s:0.92},
  boss:{hoodie:'#1d1f2b',pants:'#171923',hair:'slick',hairColor:'#9a9aa2',acc:'tie',outfit:'suit',s:1.1},
  cook:{hoodie:'#f1f1ee',pants:'#7a7f8c',hair:'chef',hairColor:'#ffffff',outfit:'uniform',s:1.05},
  robber:{hoodie:'#24262e',pants:'#1a1b22',hair:'balaclava',hairColor:'#1a1b22',outfit:'hoodie',s:1.08},
  npc1:{hoodie:'#5d9b4b',pants:'#2c3a55',hair:'beanie',hairColor:'#c0394b',outfit:'hoodie',s:1},
  npc2:{hoodie:'#d9a23a',pants:'#2c2f45',hair:'long',hairColor:'#5a3a22',outfit:'hoodie',s:0.96},
  npc3:{hoodie:'#4a86c9',pants:'#232a40',hair:'curly',hairColor:'#2b1d14',outfit:'hoodie',s:1.02},
};

// эмоция -> лицо
const FACE={
  neutral:{eyes:'normal',mouth:'small',brow:0},
  happy:{eyes:'happy',mouth:'grin',brow:-4},
  grin:{eyes:'normal',mouth:'grin',brow:-6},
  shock:{eyes:'wide',mouth:'o',brow:-16},
  sad:{eyes:'normal',mouth:'sad',brow:14,look:[0,0.6]},
  angry:{eyes:'normal',mouth:'flat',brow:20},
  smug:{eyes:'half',mouth:'smirk',brow:-10},
  think:{eyes:'normal',mouth:'wavy',brow:8,look:[0.7,-0.8]},
  sleepy:{eyes:'sleepy',mouth:'flat',brow:6},
  cry:{eyes:'normal',mouth:'sad',brow:16,tears:1,look:[0,0.4]},
  scared:{eyes:'wide',mouth:'wavy',brow:-14,shake:1},
  love:{eyes:'happy',mouth:'smile',brow:-6,blushK:1.6},
};

// ---------- персонаж ----------
const ARM_L1=90,ARM_L2=84;
// IK двухзвенной руки: цель кисти (hx,hy) в локальных координатах персонажа -> [плечо, локоть] в градусах
function ik(side,hx,hy,turn=0,pref=[0.75,0.6]){
  const sx=side*56*(1-0.22*Math.abs(turn))+turn*10,sy=-298,L1=ARM_L1,L2=ARM_L2;
  const u=side*(hx-sx),v=hy-sy;let d=Math.hypot(u,v);d=clamp(d,24,L1+L2-0.5);
  const phi=Math.atan2(u,v),al=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1));
  const tu=Math.sin(phi)*d,tv=Math.cos(phi)*d;
  let best=null,bs=-9;
  for(const a0 of [phi+al,phi-al]){const eu=Math.sin(a0)*L1,ev=Math.cos(a0)*L1;const sc=eu/L1*pref[0]+ev/L1*pref[1];if(sc>bs){bs=sc;best=[a0,Math.atan2(tu-eu,tv-ev)]}}
  return [best[0]/D2R,(best[1]-best[0])/D2R];
}
// значки эмоций у головы (координаты головы)
function emoFX(fx,t,turn){
  const p=k=>0.5+0.5*Math.sin(t*k);let s='';
  if(fx==='sweat'){const y=-40+((t*40)%30);s+=`<path d="M${70-turn*10},${y-26} Q${86-turn*10},${y} ${70-turn*10},${y+8} Q${54-turn*10},${y} ${70-turn*10},${y-26}Z" fill="#8fd3ff" stroke="#fff" stroke-width="3"/>`;}
  if(fx==='anger'){const k=1+0.15*p(14);s+=`<g transform="translate(58,-62) scale(${k})" stroke="#ff3b3b" stroke-width="7" stroke-linecap="round" fill="none"><path d="M-14,-4 Q-4,-4 -4,-14 M4,-14 Q4,-4 14,-4 M14,4 Q4,4 4,14 M-4,14 Q-4,4 -14,4"/></g>`;}
  if(fx==='hearts'){for(let i=0;i<3;i++){const ph=(t*0.8+i/3)%1;const x=-60+i*55+Math.sin(t*3+i)*8,y=-90-ph*90;s+=`<path transform="translate(${x},${y}) scale(${0.9+0.3*(1-ph)})" d="M0,8 C-18,-6 -10,-22 0,-12 C10,-22 18,-6 0,8Z" fill="#ff5f8f" opacity="${1-ph}"/>`;}}
  if(fx==='sparkle'){for(let i=0;i<3;i++){const ph=(t*1.2+i/3)%1,x=[-84,86,70][i],y=[-70,-50,40][i],r=8+16*Math.sin(ph*Math.PI);s+=`<path transform="translate(${x},${y}) scale(${r/20})" d="M0,-20 Q2,-2 20,0 Q2,2 0,20 Q-2,2 -20,0 Q-2,-2 0,-20Z" fill="#fff3b0"/>`;}}
  if(fx==='question'){const b=Math.sin(t*4)*6;s+=`<text x="${62}" y="${-80+b}" font-size="64" font-weight="900" fill="#fff" stroke="#14161e" stroke-width="7" paint-order="stroke" transform="rotate(14 62 -80)">?</text>`;}
  if(fx==='shock'){for(let i=0;i<7;i++){const a=(-160+i*23)*D2R,r1=96+p(18)*6;s+=`<line x1="${Math.cos(a)*r1}" y1="${Math.sin(a)*r1}" x2="${Math.cos(a)*(r1+30)}" y2="${Math.sin(a)*(r1+30)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;}}
  if(fx==='gloom'){for(let i=0;i<5;i++)s+=`<line x1="${-40+i*20}" y1="-66" x2="${-40+i*20}" y2="${-20-((i*13)%20)}" stroke="#6b7dff" stroke-width="5" opacity="0.55" stroke-linecap="round"/>`;}
  if(fx==='dots'){for(let i=0;i<3;i++)s+=C(70+i*24,-92,7,'#fff',`opacity="${(Math.floor(t*3)%4)>i?1:0.25}" stroke="#14161e" stroke-width="3"`);}
  return s;
}
function char(o){
  const d={x:960,y:900,s:1,hoodie:'#1fb5a8',pants:'#262d4a',shoe:'#f6f5f1',hair:null,hairColor:'#4a3020',acc:null,outfit:'hoodie',
    look:[0,0],blink:0,eyes:'normal',mouth:'smile',brow:0,armL:[12,8],armR:[12,8],legL:0,legR:0,lean:0,glow:0,glowT:0,glowCol:'cyan',
    bob:0,seated:false,hold:null,holdL:null,flip:1,cheek:true,headTilt:0,tears:0,talk:0,blushK:1,shadow:true,turn:0,sq:0,fx:null,fxT:0,rim:1};
  o={...d,...o};
  const R0=70,hipY=-190,neckY=-322,hcy=-392;
  const tr=`translate(${o.x},${o.y+o.bob}) scale(${o.s*o.flip*(1-o.sq*0.55)},${o.s*(1+o.sq)}) rotate(${o.lean})`;
  let g=`<g transform="${tr}">`;
  if(!o.seated&&o.shadow) g+=`<ellipse cx="0" cy="6" rx="104" ry="17" fill="#1e1308" opacity="0.32" filter="url(#blur6)"/><ellipse cx="0" cy="4" rx="70" ry="9" fill="#120b05" opacity="0.28" filter="url(#blur3)"/>`;
  if(o.glow>0){
    const pr=1+0.06*Math.sin(o.glowT*5);
    g+=`<circle cx="0" cy="${hcy}" r="${160*pr}" fill="url(#${o.glowCol==='gold'?'glowGold':'glowCyan'})" opacity="${o.glow}"/>`;
  }
  const pOut=shade(o.pants,-0.42), hOut=shade(o.hoodie,-0.4);
  if(!o.seated){
    [[-26,o.legL],[26,o.legR]].forEach(([lx,a])=>{
      const L=176,ex=lx+Math.sin(a*D2R)*L,ey=hipY+Math.cos(a*D2R)*L;
      g+=`<line x1="${lx}" y1="${hipY}" x2="${ex}" y2="${ey}" stroke="${pOut}" stroke-width="40" stroke-linecap="round"/>
          <line x1="${lx}" y1="${hipY}" x2="${ex}" y2="${ey}" stroke="${o.pants}" stroke-width="35" stroke-linecap="round"/>
          <line x1="${lx+8}" y1="${hipY+10}" x2="${ex+8}" y2="${ey-6}" stroke="#fff" stroke-opacity="0.07" stroke-width="8" stroke-linecap="round"/>
          <path d="M${ex-26},${ey+14} Q${ex-26},${ey-12} ${ex+2},${ey-12} Q${ex+34},${ey-8} ${ex+36},${ey+10} L${ex+36},${ey+16} L${ex-26},${ey+16} Z" fill="${o.shoe}" stroke="#9b9a96" stroke-width="3"/>
          <rect x="${ex-26}" y="${ey+10}" width="62" height="7" rx="3" fill="#d9d6ce"/>`;
    });
  }
  const arm=(side,ang)=>{
    const sx=side*56*(1-0.22*Math.abs(o.turn))+o.turn*10,sy=neckY+24,L1=ARM_L1,L2=ARM_L2;
    const ex=sx+side*Math.sin(ang[0]*D2R)*L1,ey=sy+Math.cos(ang[0]*D2R)*L1;
    const a2=ang[0]+ang[1];
    const hx=ex+side*Math.sin(a2*D2R)*L2,hy=ey+Math.cos(a2*D2R)*L2;
    let s=`<polyline points="${sx},${sy} ${ex},${ey} ${hx},${hy}" fill="none" stroke="${hOut}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
           <polyline points="${sx},${sy} ${ex},${ey} ${hx},${hy}" fill="none" stroke="${o.hoodie}" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(o.outfit==='track') s+=`<polyline points="${sx},${sy} ${ex},${ey} ${hx},${hy}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(${side*9},0)"/>`;
    const handX=hx+side*Math.sin(a2*D2R)*10,handY=hy+Math.cos(a2*D2R)*10;
    const item=side===1?o.hold:o.holdL;
    if(item) s+=holdItem(item,handX,handY,o,side);
    s+=`<circle cx="${handX}" cy="${handY}" r="19" fill="url(#handGrad)"/><circle cx="${handX-6}" cy="${handY-7}" r="5" fill="#fff" opacity="0.25"/>`;
    return s;
  };
  g+=arm(-1,o.armL);
  // торс
  const body=`M-60,${neckY+2} Q-66,${neckY-4} -48,${neckY-8} L48,${neckY-8} Q66,${neckY-4} 60,${neckY+2} L66,${hipY+14} Q66,${hipY+26} 52,${hipY+26} L-52,${hipY+26} Q-66,${hipY+26} -66,${hipY+14} Z`;
  g+=`<path d="${body}" fill="${o.hoodie}" stroke="${hOut}" stroke-width="3.5"/>`;
  g+=`<path d="M30,${neckY+4} L58,${neckY+4} L62,${hipY+20} L40,${hipY+20}Z" fill="#000" opacity="0.08"/>`;
  g+=`<g transform="translate(${o.turn*16},0)">`;
  if(o.outfit==='hoodie'){
    g+=`<path d="M-40,${hipY-34} L40,${hipY-34} L46,${hipY+4} L-46,${hipY+4} Z" fill="${shade(o.hoodie,-0.1)}" stroke="${shade(o.hoodie,-0.25)}" stroke-width="2"/>
        <rect x="-66" y="${hipY+12}" width="132" height="14" rx="6" fill="${shade(o.hoodie,-0.12)}"/>
        <path d="M-14,${neckY+6} L-17,${neckY+52} M14,${neckY+6} L17,${neckY+52}" stroke="#f3f1ea" stroke-width="4" stroke-linecap="round"/>
        <circle cx="-17" cy="${neckY+54}" r="4" fill="#f3f1ea"/><circle cx="17" cy="${neckY+54}" r="4" fill="#f3f1ea"/>
        <ellipse cx="0" cy="${neckY-2}" rx="56" ry="15" fill="${shade(o.hoodie,-0.2)}"/>`;
  } else if(o.outfit==='suit'){
    g+=`<path d="M-22,${neckY-6} L0,${neckY+60} L22,${neckY-6}Z" fill="#f4f4f6"/>
        <path d="M-48,${neckY-8} L-20,${neckY-6} L0,${neckY+70} L-30,${neckY+40}Z M48,${neckY-8} L20,${neckY-6} L0,${neckY+70} L30,${neckY+40}Z" fill="${shade(o.hoodie,-0.25)}"/>
        <circle cx="0" cy="${neckY+92}" r="4" fill="${shade(o.hoodie,0.3)}"/><circle cx="0" cy="${neckY+116}" r="4" fill="${shade(o.hoodie,0.3)}"/>`;
  } else if(o.outfit==='cardigan'){
    g+=`<path d="M-4,${neckY-6} L-4,${hipY+26} M4,${neckY-6} L4,${hipY+26}" stroke="${shade(o.hoodie,-0.3)}" stroke-width="3"/>
        <path d="M-20,${neckY-8} L0,${neckY+30} L20,${neckY-8}Z" fill="#f3e9da"/>
        ${[0,1,2].map(i=>C(-12,neckY+50+i*34,4,shade(o.hoodie,0.35))).join('')}
        <rect x="-66" y="${hipY+12}" width="132" height="14" rx="6" fill="${shade(o.hoodie,-0.12)}"/>`;
  } else if(o.outfit==='uniform'){
    g+=`<path d="M-24,${neckY-8} L0,${neckY+16} L24,${neckY-8}Z" fill="${shade(o.hoodie,0.3)}"/>
        ${[0,1,2,3].map(i=>C(0,neckY+30+i*30,4.5,'#e6c46a')).join('')}
        <rect x="-50" y="${neckY+26}" width="28" height="22" rx="3" fill="${shade(o.hoodie,-0.15)}"/><rect x="22" y="${neckY+26}" width="28" height="22" rx="3" fill="${shade(o.hoodie,-0.15)}"/>
        <rect x="-66" y="${hipY+4}" width="132" height="14" fill="#1d1f27"/><rect x="-10" y="${hipY+4}" width="20" height="14" fill="#e6c46a"/>`;
  } else if(o.outfit==='track'){
    g+=`<path d="M0,${neckY-6} L0,${hipY+26}" stroke="#e8e8e8" stroke-width="4"/><path d="M-60,${neckY+2} L-66,${hipY+14} M60,${neckY+2} L66,${hipY+14}" stroke="#fff" stroke-width="5"/>
        <rect x="-50" y="${neckY-12}" width="100" height="16" rx="8" fill="${shade(o.hoodie,-0.2)}"/>`;
  } else if(o.outfit==='jacket'){
    g+=`<path d="M-26,${neckY-8} L0,${neckY+40} L26,${neckY-8}Z" fill="#e9e4da"/><path d="M0,${neckY+40} L0,${hipY+26}" stroke="${shade(o.hoodie,-0.35)}" stroke-width="4"/>
        <path d="M-56,${neckY-6} L-30,${neckY-10} L-14,${neckY+30}Z M56,${neckY-6} L30,${neckY-10} L14,${neckY+30}Z" fill="${shade(o.hoodie,-0.2)}"/>`;
  }
  if(o.acc==='tie'||o.acc==='bowtie'){
    g+= o.acc==='tie'?`<path d="M-7,${neckY+4} L7,${neckY+4} L10,${neckY+60} L0,${neckY+74} L-10,${neckY+60}Z" fill="#c0392b"/>`
                     :`<path d="M-20,${neckY+2} L0,${neckY+10} L20,${neckY+2} L20,${neckY+20} L0,${neckY+12} L-20,${neckY+20}Z" fill="#e23b6a"/>`;
  }
  if(o.acc==='mustache_whistle') g+=`<line x1="0" y1="${neckY-6}" x2="10" y2="${neckY+60}" stroke="#ddd" stroke-width="2"/><rect x="2" y="${neckY+58}" width="22" height="12" rx="5" fill="#c9ccd3"/>`;
  if(o.acc==='phones'){
    g+=`<path d="M-52,${neckY-6} Q0,${neckY+40} 52,${neckY-6}" fill="none" stroke="#2b2f3f" stroke-width="9" stroke-linecap="round"/>
        <rect x="-74" y="${neckY-34}" width="30" height="44" rx="12" fill="#ff8a3d" stroke="#c45f1d" stroke-width="3" transform="rotate(-14 -59 ${neckY-12})"/>
        <rect x="44" y="${neckY-34}" width="30" height="44" rx="12" fill="#ff8a3d" stroke="#c45f1d" stroke-width="3" transform="rotate(14 59 ${neckY-12})"/>`;
  }
  g+=`</g>`;
  // голова
  g+=`<g transform="translate(0,${hcy}) rotate(${o.headTilt})">`;
  if(o.hair==='long'||o.hair==='ponytail'||o.hair==='pigtails') g+=hairBack(o);
  g+=`<circle r="${R0}" fill="url(#headGrad)"/><circle r="${R0-1.5}" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="3"/>
      <ellipse cx="-30" cy="-38" rx="22" ry="11" transform="rotate(-32 -30 -38)" fill="#fff" opacity="0.38" filter="url(#blur3)"/>`;
  g+=hair(o);
  if(o.rim) g+=`<path d="M${-o.turn*20-52},-48 A70,70 0 0 0 ${-o.turn*20-40},58" fill="none" stroke="#ffd9a8" stroke-opacity="0.35" stroke-width="6" stroke-linecap="round"/>`;
  g+=`<g transform="translate(${o.turn*24},0) scale(${1-0.14*Math.abs(o.turn)},1)">`;
  const lx=o.look[0],ly=o.look[1];
  [-1,1].forEach(sd=>{
    const ex=sd*27+lx*4,ey=-6+ly*3;
    if(o.eyes==='happy'){
      g+=`<path d="M${ex-15},${ey+6} Q${ex},${ey-16} ${ex+15},${ey+6}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
    } else {
      const big=o.eyes==='wide'?1.2:1, lid=o.eyes==='sleepy'?0.45:(o.eyes==='half'?0.62:1);
      const h=52*big*Math.max(0.08,(1-o.blink))*lid, w=32*big;
      const yoff=(1-lid)*20;
      g+=`<rect x="${ex-w/2}" y="${ey-h/2+yoff}" width="${w}" height="${h}" rx="${Math.min(w/2,h/2)}" fill="#fff"/>`;
      if(h>12){
        const pr=o.eyes==='wide'?8.5:11;
        const px=ex+lx*7,py=ey+ly*9+yoff*0.8;
        g+=`<circle cx="${px}" cy="${py}" r="${pr}" fill="#101320"/><circle cx="${px-4}" cy="${py-5}" r="3.8" fill="#fff"/>`;
      }
    }
    const ba=o.brow*sd;
    g+=`<line x1="${ex-12}" y1="${ey-40}" x2="${ex+12}" y2="${ey-40}" stroke="#e9eaf2" stroke-width="5.5" stroke-linecap="round" transform="rotate(${ba} ${ex} ${ey-40})"/>`;
  });
  if(o.acc==='glasses') g+=`<g fill="none" stroke="#e9eaf2" stroke-width="4"><rect x="-48" y="-36" width="42" height="56" rx="14"/><rect x="6" y="-36" width="42" height="56" rx="14"/><line x1="-6" y1="-10" x2="6" y2="-10"/></g>`;
  if(o.cheek) g+=`<ellipse cx="-46" cy="24" rx="${14*o.blushK}" ry="${8*o.blushK}" fill="#ff7c8c" opacity="0.5" filter="url(#blur3)"/><ellipse cx="46" cy="24" rx="${14*o.blushK}" ry="${8*o.blushK}" fill="#ff7c8c" opacity="0.5" filter="url(#blur3)"/>`;
  if(o.tears>0) g+=`<path d="M-27,22 q-4,${18*o.tears} 0,${30*o.tears}" stroke="#8fd3ff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M27,22 q4,${18*o.tears} 0,${30*o.tears}" stroke="#8fd3ff" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if(o.acc==='mustache'||o.acc==='mustache_whistle') g+=`<path d="M-26,30 Q-12,18 0,26 Q12,18 26,30 Q12,34 0,30 Q-12,34 -26,30Z" fill="#d8d8de"/>`;
  g+= o.talk>0.12 ? talkMouth(o.talk) : mouth(o.mouth);
  g+=`</g>`;
  if(o.fx) g+=emoFX(o.fx,o.fxT,o.turn);
  if(o.hair==='balaclava') g+=`<path d="M-70,0 A70,70 0 0 1 70,0 L70,-20 L-70,-20Z" fill="none"/>`;
  g+=`</g></g>`;
  let f=`<g transform="${tr}">`+arm(1,o.armR)+`</g>`;
  return g+f;
}
function talkMouth(k){const ry=6+16*k;return `<path d="M-17,30 Q0,${30+ry*2} 17,30 Z" fill="#5b1d2a" stroke="#fff" stroke-width="3"/><ellipse cx="0" cy="${30+ry*1.3}" rx="${7+k*3}" ry="${ry*0.35}" fill="#ff6f86"/>`}
function mouth(m){
  switch(m){
    case 'grin': return `<path d="M-22,26 Q0,54 22,26 Z" fill="#fff" stroke="#e7e2e2" stroke-width="2"/><path d="M-11,40 Q0,50 11,40 Q0,36 -11,40Z" fill="#ff6f86"/>`;
    case 'o': return `<ellipse cx="0" cy="38" rx="10" ry="13" fill="#5b1d2a" stroke="#fff" stroke-width="3"/>`;
    case 'flat': return `<line x1="-12" y1="36" x2="12" y2="36" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    case 'sad': return `<path d="M-14,42 Q0,30 14,42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    case 'wavy': return `<path d="M-15,38 q5,-6 10,0 q5,6 10,0 q5,-6 10,0" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`;
    case 'smirk': return `<path d="M-14,36 Q4,44 18,28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    case 'smile': return `<path d="M-15,32 Q0,46 15,32" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    default: return `<path d="M-10,34 Q0,40 10,34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
  }
}
function hairBack(o){
  const c=o.hairColor,cs=shade(c,-0.3);
  if(o.hair==='long') return `<path d="M-74,50 Q-86,-80 0,-80 Q86,-80 74,50 Q60,70 40,56 L40,0 L-40,0 L-40,56 Q-60,70 -74,50Z" fill="${c}" stroke="${cs}" stroke-width="2.5"/>`;
  if(o.hair==='ponytail') return `<path d="M50,-50 Q120,-40 100,40 Q96,70 80,80 Q90,20 60,-10Z" fill="${c}" stroke="${cs}" stroke-width="2.5"/>`;
  if(o.hair==='pigtails') return `<circle cx="-78" cy="-20" r="24" fill="${c}" stroke="${cs}" stroke-width="2.5"/><circle cx="78" cy="-20" r="24" fill="${c}" stroke="${cs}" stroke-width="2.5"/>`;
  return '';
}
function hair(o){
  const c=o.hairColor,cs=shade(c,-0.3);
  switch(o.hair){
    case 'curly':{let s='';[[-58,-28],[-50,-48],[-36,-62],[-18,-70],[0,-73],[18,-70],[36,-62],[50,-48],[58,-28]].forEach(([x,y],i)=>{s+=`<circle cx="${x}" cy="${y}" r="${17+(i%2)*3}" fill="${c}" stroke="${cs}" stroke-width="2"/>`});return s;}
    case 'long': case 'ponytail': case 'pigtails':
      return `<path d="M-70,-6 Q-70,-78 0,-78 Q70,-78 70,-6 Q50,-50 6,-44 Q-40,-50 -70,-6Z" fill="${c}" stroke="${cs}" stroke-width="2.5"/>`;
    case 'cap': return `<path d="M-66,-22 Q-64,-80 0,-80 Q64,-80 66,-22 Z" fill="${c}" stroke="${cs}" stroke-width="2.5"/><path d="M-40,-28 Q-90,-30 -104,-16 Q-80,-12 -40,-18Z" fill="${shade(c,-0.15)}"/><circle cx="0" cy="-78" r="5" fill="${shade(c,0.3)}"/>`;
    case 'beanie': return `<path d="M-66,-20 Q-62,-82 0,-82 Q62,-82 66,-20 Z" fill="${c}" stroke="${cs}" stroke-width="2.5"/><rect x="-68" y="-30" width="136" height="18" rx="8" fill="${shade(c,-0.12)}"/><circle cx="0" cy="-86" r="13" fill="${shade(c,0.2)}"/>`;
    case 'slick': return `<path d="M-68,-14 Q-70,-80 10,-80 Q70,-74 68,-14 Q40,-60 -20,-56 Q-50,-50 -68,-14Z" fill="${c}" stroke="${cs}" stroke-width="2.5"/>`;
    case 'policecap': return `<path d="M-74,-30 Q-70,-96 0,-98 Q70,-96 74,-30Z" fill="${c}" stroke="${cs}" stroke-width="3"/><rect x="-76" y="-36" width="152" height="16" rx="6" fill="#1b1f2a"/><path d="M-60,-22 Q0,-4 60,-22 L66,-14 Q0,6 -66,-14Z" fill="#111"/><circle cx="0" cy="-60" r="12" fill="#e6c46a"/>`;
    case 'flatcap': return `<path d="M-68,-22 Q-60,-84 10,-82 Q68,-74 70,-26Z" fill="${c}" stroke="${cs}" stroke-width="2.5"/><path d="M-70,-26 Q-20,-14 66,-28 L74,-20 Q-10,-2 -74,-18Z" fill="${shade(c,-0.2)}"/>`;
    case 'scarf': return `<path d="M-76,20 Q-84,-90 0,-90 Q84,-90 76,20 Q70,-50 0,-56 Q-70,-50 -76,20Z" fill="${c}" stroke="${cs}" stroke-width="2.5"/>${[0,1,2,3,4].map(i=>C(-50+i*25,-66+Math.abs(i-2)*6,4,'#fff3c4')).join('')}`;
    case 'chef': return `<rect x="-50" y="-96" width="100" height="40" fill="#fff" stroke="#ccc" stroke-width="2"/><circle cx="-30" cy="-104" r="26" fill="#fff"/><circle cx="0" cy="-114" r="30" fill="#fff"/><circle cx="30" cy="-104" r="26" fill="#fff"/>`;
    case 'balaclava': return `<path d="M-72,10 Q-80,-84 0,-84 Q80,-84 72,10 Q74,60 0,74 Q-74,60 -72,10Z" fill="#202229" opacity="0.92"/><rect x="-54" y="-38" width="108" height="50" rx="24" fill="#0b0d16"/>`;
    case 'bald': return `<ellipse cx="0" cy="-60" rx="36" ry="10" fill="#fff" opacity="0.18"/>`;
  }
  return '';
}
function holdItem(k,x,y,o,side){
  switch(k){
    case 'remote': return `<g transform="translate(${x-14},${y-74})"><rect x="0" y="0" width="34" height="96" rx="12" fill="#2a2d3a" stroke="#14161e" stroke-width="3"/><circle cx="17" cy="24" r="12" fill="#ff3d3d"/><circle cx="17" cy="24" r="20" fill="#ff3d3d" opacity="0.35" filter="url(#blur6)"/><rect x="8" y="48" width="18" height="6" rx="3" fill="#555b70"/><rect x="8" y="60" width="18" height="6" rx="3" fill="#555b70"/></g>`;
    case 'remote_broken': return `<g transform="translate(${x-14},${y-74})"><rect x="0" y="0" width="34" height="96" rx="12" fill="#2a2d3a"/><circle cx="17" cy="24" r="12" fill="#5a3030"/><path d="M4,10 L20,40 L10,60 L28,90" stroke="#9aa" stroke-width="2" fill="none"/></g>`;
    case 'notebook': return `<g transform="translate(${x-40},${y-80}) rotate(-8)"><rect width="78" height="100" rx="6" fill="#f2c230" stroke="#b58c12" stroke-width="3"/><rect x="8" y="10" width="60" height="80" fill="#fffdf2"/>${[0,1,2,3,4].map(i=>`<line x1="14" y1="${22+i*14}" x2="${50+rnd(i)*12}" y2="${22+i*14}" stroke="#7a84a8" stroke-width="3"/>`).join('')}</g>`;
    case 'phone': return `<g transform="translate(${x-24},${y-80}) rotate(-6)"><rect width="50" height="92" rx="9" fill="#1b1d27"/><rect x="4" y="6" width="42" height="80" rx="5" fill="#7fc3ee"/><rect x="8" y="14" width="34" height="8" rx="3" fill="#fff" opacity="0.7"/></g>`;
    case 'cake': return `<g transform="translate(${x-80},${y-120})"><ellipse cx="80" cy="112" rx="96" ry="14" fill="#e9e6df"/><rect x="10" y="40" width="140" height="70" rx="12" fill="#f7d7e2" stroke="#d99ab0" stroke-width="3"/><path d="M10,58 q17,16 35,0 q17,16 35,0 q17,16 35,0 q17,16 35,0" fill="#fff"/>${[30,60,90,120].map((cx,i)=>`<rect x="${cx}" y="16" width="8" height="26" fill="${['#5fd3c6','#ffcf6b','#ff8aa0','#8fb6ff'][i]}"/><ellipse cx="${cx+4}" cy="10" rx="6" ry="10" fill="#ffd35a"/><circle cx="${cx+4}" cy="10" r="18" fill="#ffd35a" opacity="0.35" filter="url(#blur6)"/>`).join('')}</g>`;
    case 'icecream': return `<g transform="translate(${x-14},${y-62})"><path d="M0,30 L14,70 L28,30Z" fill="#e2a15c" stroke="#a9692e" stroke-width="2"/><circle cx="14" cy="22" r="17" fill="#ffc8d6" stroke="#e08ea4" stroke-width="2"/></g>`;
    case 'coffee': return `<g transform="translate(${x-14},${y-34})"><rect width="34" height="42" rx="5" fill="#fafafa" stroke="#bbb" stroke-width="2"/><rect y="12" width="34" height="13" fill="#d97b4a"/></g>`;
    case 'mic': return `<g transform="translate(${x-6},${y-70})"><rect width="12" height="56" rx="5" fill="#2b2b33"/><circle cx="6" cy="0" r="14" fill="#9aa0aa"/></g>`;
    case 'money': return `<g transform="translate(${x-40},${y-50}) rotate(-10)">${[0,1,2].map(i=>`<rect x="${i*4}" y="${-i*6}" width="80" height="40" rx="4" fill="#c9d9b6" stroke="#7f9a6c" stroke-width="2"/>`).join('')}<text x="48" y="12" font-size="14" font-weight="800" fill="#4f6b3d">1000</text></g>`;
    case 'ball': return C(x,y-30,30,'#fff','stroke="#333" stroke-width="3"')+`<path d="M${x-10},${y-44} l12,-6 l10,8 l-4,12 l-12,0z" fill="#333"/>`;
    case 'balloon': return `<line x1="${x}" y1="${y}" x2="${x+10}" y2="${y-160}" stroke="#666" stroke-width="2"/><ellipse cx="${x+10}" cy="${y-200}" rx="34" ry="42" fill="#ff6b8a"/><ellipse cx="${x}" cy="${y-214}" rx="8" ry="12" fill="#fff" opacity="0.5"/>`;
    case 'tray': return `<g transform="translate(${x-70},${y-24})"><rect width="140" height="16" rx="5" fill="#d9a23a"/><circle cx="40" cy="-8" r="22" fill="#8a5a36"/><rect x="74" y="-14" width="40" height="14" rx="5" fill="#f2f2ea"/></g>`;
    case 'bag': return `<g transform="translate(${x-30},${y-10})"><rect width="60" height="70" rx="8" fill="#f4f1ea" stroke="#c9c2b0" stroke-width="3"/>${[0,1].map(i=>`<rect x="${8+i*24}" y="-24" width="18" height="34" rx="6" fill="#5d9b4b"/>`).join('')}</g>`;
  }
  return '';
}
