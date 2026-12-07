// ===== fx: defs, вставки, перемотка, UI =====
const DEFS=`<defs>
<radialGradient id="headGrad" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stop-color="#2e2e38"/><stop offset="0.55" stop-color="#111116"/><stop offset="1" stop-color="#060608"/></radialGradient>
<radialGradient id="handGrad" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#3a3a46"/><stop offset="0.6" stop-color="#121218"/><stop offset="1" stop-color="#060608"/></radialGradient>
<radialGradient id="glowGold"><stop offset="0" stop-color="#ffd77a" stop-opacity="0.95"/><stop offset="0.45" stop-color="#ffc552" stop-opacity="0.5"/><stop offset="1" stop-color="#ffb43a" stop-opacity="0"/></radialGradient>
<radialGradient id="glowCyan"><stop offset="0" stop-color="#bff3ff" stop-opacity="0.95"/><stop offset="0.45" stop-color="#5fd3f0" stop-opacity="0.5"/><stop offset="1" stop-color="#3dbbe8" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.45" stop-color="#2a1a0c" stop-opacity="0"/><stop offset="0.8" stop-color="#2a1a0c" stop-opacity="0.26"/><stop offset="1" stop-color="#1e1208" stop-opacity="0.55"/></radialGradient>
<radialGradient id="sunGrad"><stop offset="0" stop-color="#fffbe8"/><stop offset="0.25" stop-color="#fff1b8" stop-opacity="0.9"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>
<radialGradient id="rimGrad" cx="0.4" cy="0.35"><stop offset="0" stop-color="#f2f4f7"/><stop offset="1" stop-color="#9aa0aa"/></radialGradient>
<linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4ecdd"/><stop offset="1" stop-color="#e6d9c2"/></linearGradient>
<linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9dcc4"/><stop offset="1" stop-color="#d6c3a2"/></linearGradient>
<linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc0ec"/><stop offset="1" stop-color="#e4f2f4"/></linearGradient>
<linearGradient id="skyCold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e98a6"/><stop offset="1" stop-color="#c9ced3"/></linearGradient>
<linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14123a"/><stop offset="0.6" stop-color="#3a2a6a"/><stop offset="1" stop-color="#7a3a7a"/></linearGradient>
<linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a6a"/><stop offset="0.6" stop-color="#c8607a"/><stop offset="1" stop-color="#ffb86b"/></linearGradient>
<linearGradient id="nightWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1d4a"/><stop offset="1" stop-color="#4a3a7a"/></linearGradient>
<linearGradient id="winGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eaf7fb"/></linearGradient>
<linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe8f6"/><stop offset="0.5" stop-color="#9cc8e2"/><stop offset="1" stop-color="#7fb0d0"/></linearGradient>
<linearGradient id="carGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a6a8a"/><stop offset="1" stop-color="#1e2a3a"/></linearGradient>
<linearGradient id="busGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9cfe6"/><stop offset="1" stop-color="#5a7a94"/></linearGradient>
<linearGradient id="roadGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a7f88"/><stop offset="1" stop-color="#5d626b"/></linearGradient>
<linearGradient id="wetRoad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3d9a" stop-opacity="0.3"/><stop offset="0.5" stop-color="#3dd8ff" stop-opacity="0.3"/><stop offset="1" stop-color="#c38bff" stop-opacity="0.3"/></linearGradient>
<linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fae55"/><stop offset="1" stop-color="#3f8a3e"/></linearGradient>
<linearGradient id="studioGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0f3a"/><stop offset="1" stop-color="#4a1a5a"/></linearGradient>
<linearGradient id="tvGlow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a5aa8"/><stop offset="1" stop-color="#1a2a5a"/></linearGradient>
<linearGradient id="paperGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f1ece0"/></linearGradient>
<linearGradient id="deskTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c98e55"/><stop offset="1" stop-color="#a86c38"/></linearGradient>
<filter id="blur3"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur14" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="blur24" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="24"/></filter>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#1e1208" flood-opacity="0.3"/></filter>
<pattern id="scan" width="4" height="6" patternUnits="userSpaceOnUse"><rect width="4" height="3" fill="#000" opacity="0.25"/></pattern>
</defs>`;

function sparkle(x,y,r,op,rot=0,col='#fff6c8'){if(op<=0)return '';return `<path transform="translate(${x},${y}) rotate(${rot}) scale(${r/20})" d="M0,-20 Q2,-2 20,0 Q2,2 0,20 Q-2,2 -20,0 Q-2,-2 0,-20Z" fill="${col}" opacity="${op}"/>`}
function ring(x,y,p,maxR=260,col='#bff3ff'){if(p<=0||p>=1)return '';return `<circle cx="${x}" cy="${y}" r="${lerp(maxR*0.3,maxR,eo(p))}" fill="none" stroke="${col}" stroke-width="${lerp(8,1.5,p)}" opacity="${(1-p)*0.9}"/>`}
function statPlate(x,y,label,val,a,max,s=1,col='#5fd3f0',suffix=''){
  if(a<=0)return '';const sc=s*(0.85+0.15*back(a)),op=clamp(a*2),w=300,h=66,pct=clamp(val/max);
  return `<g transform="translate(${x},${y}) scale(${sc})" opacity="${op}" filter="url(#soft)"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="14" fill="#151827" fill-opacity="0.88" stroke="${col}" stroke-opacity="0.8" stroke-width="2.5"/>
  ${T(-w/2+18,-4,17,label,'#cfd3e6','font-weight="800" letter-spacing="2.5"')}<rect x="${-w/2+18}" y="12" width="160" height="8" rx="4" fill="#2c3149"/><rect x="${-w/2+18}" y="12" width="${160*pct}" height="8" rx="4" fill="${col}"/>
  ${T(w/2-18,16,36,Math.round(val)+suffix,'#fff','font-weight="900" text-anchor="end"')}</g>`;
}
function bigHand(x,y,ang,sleeve='#1fb5a8',r=58){return `<g transform="translate(${x},${y}) rotate(${ang})"><line x1="0" y1="0" x2="1100" y2="0" stroke="${shade(sleeve,-0.35)}" stroke-width="${r*1.85}" stroke-linecap="round" transform="translate(${r},0)"/><line x1="0" y1="0" x2="1100" y2="0" stroke="${sleeve}" stroke-width="${r*1.7}" stroke-linecap="round" transform="translate(${r},0)"/>${C(0,0,r,'url(#handGrad)')}${C(-r*0.3,-r*0.35,r*0.22,'#fff','opacity="0.22"')}</g>`}
function bigRemote(x,y,rot,press=0,glow=1,broken=0,t=0){
  let s=`<g transform="translate(${x},${y}) rotate(${rot})">`;
  s+=R(-130,-330,260,660,'#000','rx="60" opacity="0.3" filter="url(#blur14)" transform="translate(16,20)"');
  s+=R(-130,-330,260,660,'#2a2d3a','rx="60" stroke="#14161e" stroke-width="8"')+R(-110,-310,220,620,'#33374a','rx="50"');
  s+=`<line x1="-90" y1="-290" x2="-60" y2="280" stroke="#fff" stroke-width="6" opacity="0.08"/>`;
  const bc=broken?'#4a2a2a':'#ff3d3d';
  if(!broken&&glow) s+=C(0,-120,170+Math.sin(t*6)*12,'#ff3d3d',`opacity="${0.35*glow}" filter="url(#blur24)"`);
  s+=C(0,-120,104,'#1b1d27')+C(0,-120+press*10,92,bc)+C(-26,-150+press*10,26,'#fff',`opacity="${broken?0.05:0.35}"`);
  s+=T(0,-108+press*10,34,'ОТМЕНА','#fff',`font-weight="900" text-anchor="middle" opacity="${broken?0.3:1}"`);
  s+=T(0,0,30,'◀◀ 10 СЕК','#9aa3c0','font-weight="800" text-anchor="middle"');
  for(let i=0;i<3;i++) s+=R(-70,60+i*60,140,30,'#4a4f66','rx="15"');
  if(broken) s+=`<path d="M-40,-260 L10,-160 L-20,-90 L40,20 L0,120 L50,250" stroke="#cfd3e6" stroke-width="5" fill="none"/><path d="M10,-160 L80,-200 M40,20 L-60,60" stroke="#cfd3e6" stroke-width="4" fill="none"/>`;
  return s+`</g>`;
}
function phoneScreen(x,y,inner,rot=-4){return `<g transform="translate(${x},${y}) rotate(${rot})">${R(-230,-420,460,840,'#000','rx="60" opacity="0.35" filter="url(#blur14)" transform="translate(20,24)"')}${R(-230,-420,460,840,'#14161e','rx="60"')}${R(-206,-396,412,792,'#f4f6fb','rx="44"')}${R(-60,-386,120,26,'#14161e','rx="13"')}${inner}</g>`}
function money(n,t){return n.toLocaleString('ru-RU').replace(/,/g,' ')}

// ---------- ВСТАВКИ ----------
const INSERTS={
  remote(lt,d,T0,line){let s=R(-500,-400,2900,1900,'#2b2440')+C(960,540,700,'#5a3a8a','opacity="0.5" filter="url(#blur24)"');
    s+=bigHand(1180,820,30)+bigRemote(960,560,-8+Math.sin(lt*2)*1.5,0,1,0,T0);
    return {svg:s,cam:[960,560,lerp(1.0,1.12,eo(lt/d))]};},
  remote_press(lt,d,T0,line){const p=clamp(lt/0.25);let s=R(-500,-400,2900,1900,'#2b2440');
    s+=bigRemote(960,600,-6,p,1,0,T0)+bigHand(960+40,560-130+p*20,-70,'#1fb5a8',70);
    if(lt>0.22){const k=clamp((lt-0.22)/0.4);s+=ring(960,480,k,700,'#bff3ff')+R(-500,-400,2900,1900,'#bff3ff',`opacity="${(1-k)*0.55}"`);}
    return {svg:s,cam:[960,500,1.15+p*0.12]};},
  remote_crack(lt,d,T0){let s=R(-500,-400,2900,1900,'#3a3550');const k=clamp(lt/1.2);
    s+=bigHand(1180,820,30)+bigRemote(960,560,-8,0,1-k,k>0.2?1:0,T0);
    for(let i=0;i<8;i++){const a=clamp((lt-0.2-i*0.06)/0.5);s+=sparkle(960+Math.cos(i*0.8)*220,440+Math.sin(i*1.3)*200,26,Math.sin(a*Math.PI),i*40,'#ff8a8a')}
    return {svg:s,cam:[960,500,lerp(1.15,1.25,eo(lt/d))]};},
  cake_fall(lt,d,T0){let s=wallpaper('#e9dcc8','#dccdb4')+R(-500,700,2900,800,'#c08a58')+R(-500,686,2900,16,'#8a5a36');
    const k=clamp(lt/0.9);
    s+=`<g transform="translate(${960+k*120},${420+k*k*420}) rotate(${k*70})">${holdItem('cake',80,120,{},1)}</g>`;
    s+=`<g transform="translate(${820-lt*60},860)">${E(0,0,140,70,'#f09a3e')}${C(110,-60,62,'#f09a3e')}<path d="M80,-110 L90,-160 L120,-118Z M140,-110 L150,-158 L168,-104Z" fill="#f09a3e"/>${C(96,-66,8,'#222')}${C(128,-66,8,'#222')}<path d="M-130,10 Q-220,-40 -200,-120" stroke="#f09a3e" stroke-width="24" fill="none" stroke-linecap="round"/>${T(60,-150,60,'!','#e23b3b','font-weight="900"')}</g>`;
    s+=`<g transform="translate(1250,620)">${R(-40,0,30,260,'#2b2d4a','rx="14"')}${R(10,0,30,260,'#2b2d4a','rx="14"')}<path d="M-50,250 Q-50,220 -10,220 L-10,270 L-60,270Z" fill="#f6f5f1"/></g>`;
    return {svg:s,cam:[960,560,lerp(1.05,1.15,eo(lt/d))],shake:lt>0.6?6:0};},
  money(lt,d,T0,line){const big=/Сто|hundred/i.test(line.text);const tgt=big?100000000:3000000;const v=Math.round(tgt*eo(clamp(lt/1.1)));
    let s=R(-500,-400,2900,1900,'#1a3a2a')+C(960,540,700,'#3dff7a','opacity="0.18" filter="url(#blur24)"');
    for(let i=0;i<14;i++){const a=(T0*40+i*26)%360;s+=`<g transform="translate(${300+rnd(i)*1320},${((lt*300+rnd(i+5)*1200)%1300)-150}) rotate(${a})">${R(-70,-34,140,68,'#c9d9b6','rx="5" stroke="#7f9a6c" stroke-width="3"')}${T(0,10,26,'₽','#5d7a4a','font-weight="900" text-anchor="middle"')}</g>`}
    const inner=`${R(-206,-396,412,140,'#1fb5a8','rx="44"')}${T(0,-300,30,'МОЙ БАНК','#fff','font-weight="800" text-anchor="middle"')}${T(0,-150,26,'Баланс','#6b7186','text-anchor="middle"')}${T(0,-60,big?52:62,cur(v),'#14161e','font-weight="900" text-anchor="middle"')}${R(-160,40,320,70,'#3dbb6a','rx="35"')}${T(0,86,26,'+ ПОПОЛНЕНИЕ','#fff','font-weight="800" text-anchor="middle"')}`;
    s+=phoneScreen(960,560,inner);
    return {svg:s,cam:[960,500,lerp(1.1,1.25,eo(lt/d))]};},
  wanted(lt,d){let s=R(-500,-400,2900,1900,'#b58a5a')+R(-500,-400,2900,1900,'#c9a26e','opacity="0.6"');
    s+=`<g transform="translate(960,560) rotate(-3)">${R(-380,-470,760,940,'#000','opacity="0.25" filter="url(#blur14)" transform="translate(14,18)"')}${R(-380,-470,760,940,'#f4efe2')}${T(0,-370,84,'РАЗЫСКИВАЕТСЯ','#c0392b','font-weight="900" text-anchor="middle"')}
      ${R(-300,-320,600,460,'#7a8088')}${R(-300,-320,600,460,'url(#scan)')}${C(0,-120,120,'#1b1d27')}<path d="M-180,140 Q-170,-10 0,-20 Q170,-10 180,140Z" fill="#2a3a3a"/>${R(-130,-160,90,60,'#fff','rx="30" opacity="0.85"')}${R(40,-160,90,60,'#fff','rx="30" opacity="0.85"')}${T(0,-170,180,'?','#fff','font-weight="900" text-anchor="middle" opacity="0.25"')}
      ${T(-280,-290,24,'CAM 04 · 23:41','#fff','font-weight="700"')}${C(250,-296,10,'#e23b3b')}
      ${T(0,230,40,'МАЛЬЧИК, КОТОРЫЙ','#14161e','font-weight="900" text-anchor="middle"')}${T(0,290,40,'ЗНАЕТ БУДУЩЕЕ','#14161e','font-weight="900" text-anchor="middle"')}${T(0,380,30,'ВСЕ, КТО ВИДЕЛ — ЗВОНИТЕ 02','#6b7186','font-weight="700" text-anchor="middle"')}</g>`;
    s+=C(560,120,18,'#c0392b')+C(1360,120,18,'#c0392b');
    return {svg:s,cam:[960,lerp(420,600,eo(lt/d)),lerp(1.25,1.05,eo(lt/d))]};},
  phone_msg(lt,d,T0,line){const txt=line.param||'';const n=Math.min(6,Math.floor(lt*4)+1);
    let s=R(-500,-400,2900,1900,'#2a1d4a')+C(960,540,700,'#ff3d9a','opacity="0.25" filter="url(#blur24)"');
    let inner=`${R(-206,-396,412,120,'#ff3d6a','rx="44"')}${T(0,-320,28,'ОТМЕНА.ТВ','#fff','font-weight="900" text-anchor="middle"')}`;
    for(let i=0;i<n;i++) inner+=`<g transform="translate(0,${-220+i*100})">${R(-180,-40,360,84,'#fff','rx="18" stroke="#e0e4ee" stroke-width="2"')}${C(-130,2,26,['#e0663f','#5d9b4b','#4a86c9','#d9a23a','#8f6ad8','#c0394b'][i])}${T(-90,-6,22,['❤ нравится','💬 «как ты это сделал??»','❤ нравится','🔁 репост','💬 «легенда»','❤ нравится'][i],'#14161e','font-weight="700"')}${R(-90,12,180,10,'#e0e4ee','rx="5"')}</g>`;
    inner+=`${R(-190,300,380,74,'#14161e','rx="37"')}${T(0,348,28,txt,'#fff','font-weight="900" text-anchor="middle"')}`;
    s+=phoneScreen(960,560,inner,3);
    return {svg:s,cam:[960,560,lerp(1.05,1.2,eo(lt/d))]};},
  tv_news(lt,d,T0,line){let s=wallpaper('#e9dcc8','#dccdb4')+R(-500,760,2900,800,'#c08a58');
    s+=`<g transform="translate(960,700) scale(1.9)">${tvSet(0,0,'',1,T0)}</g>`;
    s+=`<g transform="translate(960,240)">${R(-460,-40,920,170,'#14102a','rx="10"')}${T(0,30,40,'МИЛЛИОН ВОПРОСОВ','#ffcf3d','font-weight="900" text-anchor="middle"')}${T(0,90,26,line.param||'','#fff','font-weight="700" text-anchor="middle"')}</g>`;
    return {svg:s,cam:[960,420,lerp(1.15,1.3,eo(lt/d))]};},
  quiz_score(lt,d,T0,line){let s=R(-500,-400,2900,1900,'url(#studioGrad)');const k=eo(clamp(lt/1.0));
    s+=R(260,200,1400,620,'#14102a','rx="30" stroke="#ffcf3d" stroke-width="10"')+T(960,380,56,'ПОСЛЕДНИЙ ВОПРОС','#c38bff','font-weight="900" text-anchor="middle"');
    s+=T(960,580,150,cur(3000000*k),'#ffcf3d','font-weight="900" text-anchor="middle"');
    for(let i=0;i<40;i++){const x=rnd(i)*1920,y=((lt*500*(0.6+rnd(i+3)))+rnd(i+7)*1100)%1200-60;s+=R(x,y,16,26,['#ff3d9a','#3dd8ff','#ffcf3d','#7aff7a'][i%4],`transform="rotate(${lt*200+i*30} ${x} ${y})"`)}
    return {svg:s,cam:[960,520,lerp(1.0,1.12,eo(lt/d))]};},
  notebook(lt,d,T0,line){let s=R(-500,-400,2900,1900,'url(#deskTop)');
    for(let i=0;i<18;i++){const y=-200+i*80;s+=`<path d="M-400,${y} Q600,${y+20*rnd(i)} 2320,${y+8}" stroke="#9b6131" stroke-width="3" fill="none" opacity="0.3"/>`}
    const lines=(line.param||'').split(/\s(?=\d+\.\s)|\s(?==)/).filter(Boolean);
    s+=`<g transform="translate(960,560) rotate(-3)">${R(-460,-440,920,880,'#000','opacity="0.2" filter="url(#blur14)" transform="translate(14,18)"')}${R(-460,-440,920,880,'url(#paperGrad)','rx="10"')}${Array.from({length:14},(_,i)=>`<line x1="-420" y1="${-360+i*56}" x2="420" y2="${-360+i*56}" stroke="#a8c4e6" stroke-width="2"/>`).join('')}<line x1="-340" y1="-440" x2="-340" y2="440" stroke="#e8a0a0" stroke-width="3"/>`;
    const total=lines.join(' ').length;let shown=Math.floor(total*clamp(lt/(d*0.7)));let yy=-250;
    lines.forEach((l,i)=>{const part=l.slice(0,Math.max(0,shown));shown-=l.length+1;const big=lines.length===1;const fs=Math.min(big?120:58,Math.floor(1300/Math.max(1,l.length)));s+=T(-310,yy,fs,part,'#1f3a8a',`font-family="'DejaVu Sans'" font-style="italic" font-weight="700"`);yy+=big?0:120;});
    s+=`</g>`;
    s+=bigHand(1250+Math.sin(T0*14)*10,560+Math.cos(T0*11)*6,25,'#1fb5a8',54)+`<g transform="translate(${1250+Math.sin(T0*14)*10},${560+Math.cos(T0*11)*6}) rotate(-30)">${R(-8,-200,22,200,'#2f63b8')}<path d="M-8,0 L3,28 L14,0Z" fill="#ddd"/></g>`;
    return {svg:s,cam:[880,500,lerp(1.05,1.15,eo(lt/d))]};},
};

// ---------- перемотка: кадр предыдущей сцены назад + VHS ----------
function rewindOverlay(lt,d,mem){
  const k=lt/d;let s=R(-10,-10,1940,1100,'#3dbbe8','opacity="0.16"')+R(0,0,1920,1080,'url(#scan)');
  for(let i=0;i<5;i++){const y=((lt*1600+i*260)%1180)-50;s+=R(0,y,1920,10+rnd(i)*24,'#fff',`opacity="${0.12+rnd(i)*0.2}"`)}
  s+=`<g transform="translate(130,120)">${T(0,0,72,'◀◀','#fff','font-weight="900" opacity="0.95"')}${T(130,0,60,'−10 СЕК','#fff','font-weight="900"')}</g>`;
  s+=R(1650,90,24,64,'#ff3d3d','opacity="'+(Math.floor(lt*6)%2?1:0.2)+'"')+T(1700,140,44,'REC','#fff','font-weight="900"');
  s+=statPlate(1580,980,'ПАМЯТЬ',mem,clamp(lt/0.2),100,1.25,'#ff6b6b','%');
  s+=T(1580,900,34,'−1 воспоминание','#ffb3b3',`font-weight="900" text-anchor="middle" opacity="${clamp((lt-0.15)*4)}"`);
  return s;
}
function subscribeCard(lt){
  if(lt<0)return '';const a=back(clamp(lt/0.45)),clicked=lt>1.6,cur=eo(clamp((lt-0.6)/0.7));
  const cx=lerp(1900,1700,cur),cy=lerp(420,168,cur);
  let s=`<g transform="translate(1440,150) scale(${a*1.35})" filter="url(#soft)"><rect x="-300" y="-56" width="600" height="112" rx="56" fill="#151827" fill-opacity="0.92"/>${C(-244,0,40,'#ff3d3d')}${T(-244,16,44,'◀◀','#fff','font-weight="900" text-anchor="middle" font-size="30"')}${T(-190,-6,32,'Что если?','#fff','font-weight="800"')}${T(-190,28,20,'истории каждый день','#aab0c8')}${R(80,-30,200,60,clicked?'#3a3f55':'#ff3d3d','rx="30"')}${T(180,9,22,clicked?'ВЫ ПОДПИСАНЫ':'ПОДПИСАТЬСЯ','#fff','font-weight="800" text-anchor="middle"')}</g>`;
  if(lt>0.5) s+=`<g transform="translate(${cx},${cy}) scale(${clicked&&lt<1.75?0.85:1})"><path d="M0,0 L0,46 L12,34 L22,56 L30,52 L20,31 L37,31 Z" fill="#fff" stroke="#111" stroke-width="3"/></g>`;
  return s;
}
