// ===== world: здания, транспорт, предметы, 19 локаций =====
function lin(id){return `url(#${id})`}
// ---------- детальное панельное здание ----------
function panelBuilding(x,y,w,floors,cols,col,night=0,seed=1,opts={}){
  const fh=78,h=floors*fh+40,top=y-h;
  const wall=night?mix(col,'#262a4a',0.55):col;
  let s=`<g>`;
  s+=R(x,top,w,h,wall,`stroke="${shade(wall,-0.25)}" stroke-width="3"`);
  s+=R(x+w*0.82,top,w*0.18,h,'#000','opacity="0.08"');
  // швы панелей
  for(let f=1;f<floors;f++) s+=`<line x1="${x}" y1="${top+20+f*fh}" x2="${x+w}" y2="${top+20+f*fh}" stroke="${shade(wall,-0.12)}" stroke-width="2"/>`;
  const cw=w/cols;
  for(let f=0;f<floors;f++) for(let c=0;c<cols;c++){
    const wx=x+c*cw+cw*0.22,wy=top+32+f*fh,ww=cw*0.56,wh=fh*0.56;
    const k=rnd(seed*131+f*17+c*7);
    const lit=night&&k>0.45;
    s+=R(wx-3,wy-3,ww+6,wh+6,shade(wall,0.35));
    s+=R(wx,wy,ww,wh,lit?(k>0.8?'#ffd98a':'#ffc46b'):(night?'#2b3456':'url(#glassGrad)'));
    if(lit) s+=R(wx-8,wy-8,ww+16,wh+16,'#ffcf7a','opacity="0.25" filter="url(#blur6)"');
    s+=`<line x1="${wx+ww/2}" y1="${wy}" x2="${wx+ww/2}" y2="${wy+wh}" stroke="${shade(wall,0.35)}" stroke-width="3"/>`;
    if(k<0.35) s+=R(wx+2,wy+2,ww*0.3,wh-4,['#e9a0a0','#a0c4e9','#f0dfa0'][Math.floor(k*9)%3],'opacity="0.8"');
    if(!lit&&!night) s+=`<line x1="${wx+4}" y1="${wy+wh-4}" x2="${wx+ww*0.4}" y2="${wy+4}" stroke="#fff" stroke-width="3" opacity="0.35"/>`;
    if(opts.balcony!==false && c%2===1 && f>0){
      s+=R(wx-10,wy+wh-4,ww+20,22,shade(wall,-0.1),`stroke="${shade(wall,-0.3)}" stroke-width="2"`);
      for(let b=0;b<6;b++) s+=`<line x1="${wx-6+b*(ww+12)/5}" y1="${wy+wh-4}" x2="${wx-6+b*(ww+12)/5}" y2="${wy+wh+18}" stroke="${shade(wall,-0.3)}" stroke-width="2"/>`;
    }
    if(k>0.88&&!night) s+=R(wx+ww+4,wy+wh-24,20,16,'#d8d8d8','stroke="#999" stroke-width="1.5"');
  }
  s+=R(x-6,top-10,w+12,14,shade(wall,-0.3));
  if(opts.door) { const dx=x+w/2-40; s+=R(dx-20,y-150,120,20,shade(wall,-0.35))+R(dx,y-130,80,130,'#5b4636','stroke="#3b2a1e" stroke-width="3"')+C(dx+68,y-66,5,'#e6c46a'); }
  s+=`</g>`;
  return s;
}
function skyline(y,night=0,seed=3,col='#9fb3c8'){
  let s='',x=-400;
  while(x<2400){const w=80+rnd(seed+x)*140,h=120+rnd(seed*2+x)*320;
    const c=night?mix(col,'#1a1d3a',0.7):col;
    s+=R(x,y-h,w,h,c,'opacity="0.85"');
    for(let i=0;i<Math.floor(h/26);i++)for(let j=0;j<Math.floor(w/22);j++) if(rnd(x*7+i*13+j)>(night?0.55:0.75)) s+=R(x+6+j*22,y-h+8+i*26,10,12,night?'#ffd98a':'#dfe9f3',`opacity="${night?0.85:0.5}"`);
    x+=w+6;}
  return s;
}
// ---------- машина (детальная, вид сбоку) ----------
function car(x,y,col='#c0392b',dir=1,opts={}){
  const k=opts.k||1;
  let s=`<g transform="translate(${x},${y}) scale(${dir*k},${k})">`;
  s+=E(0,6,250,18,'#1e1308','opacity="0.28" filter="url(#blur6)"');
  if(opts.night) s+=`<path d="M230,-70 L700,-140 L700,40 Z" fill="#fff6c8" opacity="0.18" filter="url(#blur14)"/>`;
  s+=`<path d="M-240,-30 Q-245,-80 -200,-90 L-120,-100 Q-80,-160 -20,-166 L90,-166 Q140,-162 180,-104 L225,-96 Q250,-90 248,-50 L246,-20 Q240,-6 220,-6 L-226,-6 Q-242,-8 -240,-30Z" fill="${col}" stroke="${shade(col,-0.4)}" stroke-width="4"/>`;
  s+=`<path d="M-236,-60 L244,-64" stroke="${shade(col,0.35)}" stroke-width="6" opacity="0.6"/>`;
  s+=`<path d="M-228,-20 L240,-20" stroke="${shade(col,-0.3)}" stroke-width="3"/>`;
  s+=`<path d="M-104,-100 Q-72,-150 -22,-154 L30,-154 L30,-100Z" fill="url(#carGlass)" stroke="#2a2d36" stroke-width="3"/>`;
  s+=`<path d="M40,-154 L88,-154 Q126,-150 162,-102 L40,-100Z" fill="url(#carGlass)" stroke="#2a2d36" stroke-width="3"/>`;
  s+=`<path d="M-70,-140 L-40,-104 M70,-150 L100,-104" stroke="#fff" stroke-width="5" opacity="0.35"/>`;
  if(opts.passengers) opts.passengers.forEach(([px,pc])=>{s+=C(px,-118,24,'url(#headGrad)')+E(px,-96,26,8,pc)});
  s+=`<line x1="34" y1="-150" x2="34" y2="-24" stroke="${shade(col,-0.4)}" stroke-width="3"/><line x1="-108" y1="-96" x2="-108" y2="-24" stroke="${shade(col,-0.4)}" stroke-width="3"/>`;
  s+=R(-20,-82,30,7,shade(col,-0.45),'rx="3"')+R(100,-82,30,7,shade(col,-0.45),'rx="3"');
  s+=`<path d="M228,-80 L248,-74 L246,-56 L226,-58Z" fill="#fff6c8"/>`+`<path d="M-240,-74 L-226,-76 L-226,-56 L-240,-54Z" fill="#e23b3b"/>`;
  if(opts.night) s+=C(240,-66,26,'#fff6c8','opacity="0.6" filter="url(#blur6)"')+C(-236,-64,20,'#ff3b3b','opacity="0.6" filter="url(#blur6)"');
  [-150,150].forEach(wx=>{
    const sp=(opts.spin||0);
    s+=C(wx,-14,52,'#1c1d22')+C(wx,-14,40,'#2c2e36')+C(wx,-14,30,'url(#rimGrad)');
    for(let i=0;i<5;i++){const a=(i*72+sp)*D2R;s+=`<line x1="${wx}" y1="-14" x2="${wx+Math.cos(a)*26}" y2="${-14+Math.sin(a)*26}" stroke="#7b818c" stroke-width="5"/>`}
    s+=C(wx,-14,8,'#5d636e');
    s+=`<path d="M${wx-64},-20 Q${wx},-86 ${wx+64},-20" fill="none" stroke="${shade(col,-0.45)}" stroke-width="5"/>`;
  });
  s+=`</g>`;
  return s;
}
// ---------- городской автобус ----------
function cityBus(x,y,dir=1,opts={}){
  const k=opts.k||1;
  let s=`<g transform="translate(${x},${y}) scale(${dir*k},${k})">`;
  s+=E(0,8,560,22,'#1e1308','opacity="0.28" filter="url(#blur6)"');
  s+=`<path d="M-540,-30 L-540,-400 Q-540,-430 -510,-430 L470,-430 Q530,-430 540,-370 L548,-40 Q548,-14 520,-14 L-520,-14 Q-540,-14 -540,-30Z" fill="#f2efe6" stroke="#9c988c" stroke-width="5"/>`;
  s+=R(-540,-150,1088,60,'#f28c28')+R(-540,-90,1088,16,'#2f63b8');
  s+=R(-540,-430,1080,26,'#dcd8cd','rx="10"');
  for(let i=0;i<6;i++){const wx=-500+i*150;
    s+=R(wx,-380,132,180,'url(#busGlass)','rx="10" stroke="#5a6472" stroke-width="4"');
    if(rnd(i*5+(opts.seed||0))>0.35){const pc=['#e0663f','#5d9b4b','#8f6ad8','#d9a23a'][i%4];s+=C(wx+60,-262,30,'url(#headGrad)')+`<path d="M${wx+22},-200 Q${wx+60},-246 ${wx+98},-200Z" fill="${pc}"/>`+R(wx+46,-272,10,12,'#fff','rx="5"')+R(wx+64,-272,10,12,'#fff','rx="5"');}
    s+=`<line x1="${wx+10}" y1="-210" x2="${wx+50}" y2="-370" stroke="#fff" stroke-width="5" opacity="0.3"/>`;
  }
  s+=`<path d="M410,-380 L500,-380 Q526,-376 532,-330 L536,-190 L410,-190Z" fill="url(#busGlass)" stroke="#5a6472" stroke-width="4"/>`;
  if(opts.driver) s+=C(470,-262,30,'url(#headGrad)')+R(456,-272,10,12,'#fff','rx="5"')+R(474,-272,10,12,'#fff','rx="5"')+`<path d="M440,-200 Q470,-240 500,-200Z" fill="#2f63b8"/>`;
  s+=R(300,-380,100,350,'#6d7f8f','rx="6"')+R(306,-374,42,336,'url(#busGlass)')+R(352,-374,42,336,'url(#busGlass)');
  s+=R(-480,-424,220,34,'#111','rx="6"')+T(-370,-398,26,'7 · ЦЕНТР','#ffb43a','font-weight="800" text-anchor="middle"');
  s+=`<path d="M540,-110 L552,-110 L552,-70 L540,-70Z" fill="#fff6c8"/>`;
  if(opts.lights) s+=C(560,-90,60,'#fff6c8','opacity="0.5" filter="url(#blur14)"');
  [-330,330].forEach(wx=>{s+=C(wx,-14,64,'#1c1d22')+C(wx,-14,36,'url(#rimGrad)')+C(wx,-14,10,'#5d636e')+`<path d="M${wx-80},-30 Q${wx},-110 ${wx+80},-30" fill="none" stroke="#9c988c" stroke-width="6"/>`});
  s+=`</g>`;
  return s;
}
// ---------- природа и уличные элементы ----------
function tree(x,y,s=1,cold=0,seed=1){
  const g1=mix('#5fa452','#7d8c80',cold),g2=mix('#7cc06a','#8e9a90',cold),g3=mix('#9bd486','#a2aca4',cold);
  return `<g transform="translate(${x},${y}) scale(${s})">${E(0,6,90,14,'#1e1308','opacity="0.15"')}<path d="M-12,0 L-8,-150 L8,-150 L12,0Z" fill="#7a4e2e"/><path d="M0,-110 L-40,-170 M0,-130 L36,-190" stroke="#7a4e2e" stroke-width="10"/>
   ${C(0,-220,96,g1)}${C(-62,-180,62,g1)}${C(66,-176,58,g1)}${C(-30,-262,60,g2)}${C(40,-250,56,g2)}${C(-20,-280,30,g3,'opacity="0.8"')}${C(56,-210,24,g3,'opacity="0.6"')}</g>`;
}
function lamp(x,y,night=0){
  return `<g>${R(x-6,y-360,12,360,'#5d636e')}<path d="M${x},${y-356} q40,-30 90,-8" stroke="#5d636e" stroke-width="10" fill="none"/>${R(x+70,y-372,46,18,'#fff6cf','rx="6"')}${night?C(x+92,y-350,120,'#ffd98a','opacity="0.35" filter="url(#blur24)"')+`<path d="M${x+76},${y-356} L${x+20},${y} L${x+170},${y} L${x+110},${y-356}Z" fill="#ffd98a" opacity="0.10"/>`:''}</g>`;
}
function bench(x,y){return `<g transform="translate(${x},${y})">${R(-90,-60,180,14,'#a56a3a','rx="4"')}${R(-90,-94,180,12,'#a56a3a','rx="4"')}${R(-80,-46,10,46,'#444')}${R(70,-46,10,46,'#444')}</g>`}
function fence(y,col,x0=-500,x1=2500){let s='';for(let x=x0;x<x1;x+=46) s+=`<rect x="${x}" y="${y-60}" width="26" height="62" rx="6" fill="${col}" stroke="${shade(col,-0.2)}" stroke-width="2"/>`;return s+R(x0,y-40,x1-x0,8,shade(col,-0.1))}
function crowdRows(x0,x1,y0,rows,s=0.35,seed=1,cheer=0,t=0){
  let out='';
  const cols=['#e0663f','#5d9b4b','#4a86c9','#d9a23a','#8f6ad8','#c0394b','#1fb5a8','#f39ac0'];
  for(let r=0;r<rows;r++){
    const sc=s*(1+r*0.12),yy=y0+r*60*sc*2.2,step=110*sc;
    for(let x=x0+(r%2)*step/2;x<x1;x+=step){
      const k=rnd(seed+r*91+x),b=cheer?Math.abs(Math.sin(t*8+k*20))*16*sc:0;
      out+=`<g transform="translate(${x},${yy-b}) scale(${sc})"><path d="M-62,40 Q-60,-20 0,-24 Q60,-20 62,40Z" fill="${cols[Math.floor(k*8)]}"/>${C(0,-70,58,'url(#headGrad)')}${R(-28,-84,18,24,'#fff','rx="9"')}${R(10,-84,18,24,'#fff','rx="9"')}${cheer&&k>0.5?`<line x1="40" y1="0" x2="70" y2="-120" stroke="${cols[Math.floor(k*8)]}" stroke-width="22" stroke-linecap="round"/>`:''}</g>`;
    }
  }
  return out;
}
// ---------- общие детали интерьеров ----------
function windowRect(x,y,w,h,night=0,blinds=false){
  let s=R(x-24,y-24,w+48,h+48,night?'#3a4a8a':'#fff8e0',`opacity="${night?0.25:0.7}" filter="url(#blur24)"`);
  s+=R(x,y,w,h,night?'url(#nightWin)':'url(#winGrad)',`stroke="#e7dfd1" stroke-width="12"`);
  if(night){s+=C(x+w*0.75,y+h*0.25,26,'#fff8dc')+C(x+w*0.75,y+h*0.25,60,'#fff8dc','opacity="0.2" filter="url(#blur14)"');for(let i=0;i<14;i++)s+=C(x+rnd(i)*w,y+rnd(i+9)*h*0.6,2,'#fff','opacity="0.8"');s+=skylineIn(x,y+h,w,h*0.45);}
  else {s+=E(x+w*0.3,y+h,w*0.45,h*0.16,'#8cc785')+E(x+w*0.75,y+h,w*0.4,h*0.13,'#79b874');}
  s+=`<line x1="${x+w/2}" y1="${y}" x2="${x+w/2}" y2="${y+h}" stroke="#e7dfd1" stroke-width="8"/>`;
  if(blinds) for(let yy=y+16;yy<y+h*0.45;yy+=22) s+=R(x,yy,w,12,'#fbf7ee','opacity="0.92"');
  return s;
}
function skylineIn(x,y,w,h){let s='';for(let i=0;i<8;i++){const bw=w/8,bh=h*(0.4+rnd(i*3)*0.6);s+=R(x+i*bw,y-bh,bw-3,bh,'#1b1f3a');for(let j=0;j<4;j++)if(rnd(i*7+j)>0.4)s+=R(x+i*bw+6,y-bh+8+j*14,6,6,'#ffd98a');}return s}
function wallpaper(col,stripe){let s=R(-500,-400,2900,1900,col);for(let x=-500;x<2400;x+=60) s+=R(x,-400,22,1900,stripe,'opacity="0.35"');return s}
function floorWood(y,col='#c98e55'){let s=R(-500,y,2900,800,col);for(let i=0;i<18;i++) s+=`<line x1="${-500+i*170}" y1="${y}" x2="${-500+i*170-120}" y2="${y+800}" stroke="${shade(col,-0.2)}" stroke-width="2" opacity="0.5"/>`;return s+R(-500,y-14,2900,16,shade(col,-0.35))}
function sofa(x,y,col='#4a86c9'){return `<g transform="translate(${x},${y})">${E(0,6,330,20,'#1e1308','opacity="0.2" filter="url(#blur6)"')}${R(-320,-250,640,170,col,'rx="40"')}${R(-340,-150,680,150,shade(col,-0.08),'rx="30"')}${R(-380,-200,90,200,shade(col,-0.15),'rx="34"')}${R(290,-200,90,200,shade(col,-0.15),'rx="34"')}${R(-270,-170,250,60,shade(col,0.1),'rx="20"')}${R(20,-170,250,60,shade(col,0.1),'rx="20"')}${R(-150,-230,100,80,'#f2c230','rx="18" transform="rotate(-10 -100 -190)"')}</g>`}
function tvSet(x,y,txt='',on=1,t=0){return `<g transform="translate(${x},${y})">${R(-260,-300,520,300,'#14161e','rx="14"')}${R(-246,-288,492,276,on?'url(#tvGlow)':'#1d2130')}${on?T(0,-130,30,txt,'#fff','font-weight="800" text-anchor="middle"')+R(-246,-60,492,48,'#e23b3b')+T(-230,-28,22,'НОВОСТИ · НОВОСТИ · НОВОСТИ','#fff',`font-weight="700" transform="translate(${-(t*80)%200},0)"`):''}${R(-30,0,60,40,'#2b2d36')}${R(-140,40,280,14,'#2b2d36','rx="6"')}</g>`}
function plant(x,y,s=1){return `<g transform="translate(${x},${y}) scale(${s})">${R(-40,-70,80,70,'#c96f4a','rx="10"')}${[-50,-20,10,40].map((a,i)=>`<ellipse cx="${Math.sin(a*D2R)*60}" cy="${-110-Math.cos(a*D2R)*40}" rx="22" ry="62" fill="${i%2?'#5fa452':'#7cc06a'}" transform="rotate(${a} ${Math.sin(a*D2R)*60} ${-110-Math.cos(a*D2R)*40})"/>`).join('')}</g>`}
function balloons(x,y,t){let s='';const cs=['#ff6b8a','#ffcf6b','#5fd3c6','#8fb6ff','#c38bff'];for(let i=0;i<7;i++){const bx=x+i*70+Math.sin(t*1.5+i)*8,by=y+Math.sin(i*1.7)*40+Math.cos(t*1.2+i)*6;s+=`<line x1="${bx}" y1="${by+40}" x2="${x+200}" y2="${y+300}" stroke="#888" stroke-width="2"/>${E(bx,by,34,42,cs[i%5])}${E(bx-10,by-14,8,12,'#fff','opacity="0.5"')}`}return s}
function garland(x0,x1,y,txt){txt=tr(txt);let s=`<path d="M${x0},${y} Q${(x0+x1)/2},${y+60} ${x1},${y}" stroke="#c9a46a" stroke-width="3" fill="none"/>`;const n=txt.length;for(let i=0;i<n;i++){const u=(i+0.5)/n,px=lerp(x0,x1,u),py=y+60*4*u*(1-u)*0.5+10;s+=`<path d="M${px-26},${py} L${px+26},${py} L${px},${py+56}Z" fill="${['#ff6b8a','#ffcf6b','#5fd3c6','#8fb6ff'][i%4]}"/>`+T(px,py+28,22,txt[i],'#fff','font-weight="900" text-anchor="middle"')}return s}

// ---------- ЛОКАЦИИ ----------
// каждая: draw(t,st) -> svg; slots: [x,y,s]; fg(t) -> svg переднего плана (размыт)
const LOC={};
LOC.street_day={ground:880,slots:[[620,880,1.05],[1000,880,1.05],[1340,880,1.05],[1640,880,1.0]],
  draw(t,st={}){const cold=st.cold||0;let s=R(-500,-400,2900,1900,lin('skyGrad'));
    if(cold) s+=R(-500,-400,2900,1900,lin('skyCold'),`opacity="${cold}"`);
    s+=C(1600,120,220,lin('sunGrad'),`opacity="${1-cold}"`);
    s+=cloud(300+t*10,150,1,'#fff',0.85*(1-cold))+cloud(1200+t*6,90,0.7,'#fff',0.7*(1-cold));
    s+=skyline(560,0,5,mix('#b7c8da','#9aa0a8',cold));
    s+=panelBuilding(-420,720,620,8,7,mix('#e8d9c2','#b9b6b0',cold),0,3,{door:true});
    s+=panelBuilding(1540,720,640,8,7,mix('#d9e4ea','#b5b9bd',cold),0,7,{door:true});
    s+=panelBuilding(380,640,440,5,5,mix('#f0c9b4','#b8b2ae',cold),0,11);
    s+=tree(300,730,1.1,cold,1)+tree(1420,730,1.2,cold,2)+tree(860,690,0.8,cold,3);
    s+=R(-500,700,2900,60,mix('#9cc985','#8e9a90',cold));
    s+=fence(760,mix('#f4efe4','#b8bbbf',cold));
    s+=R(-500,760,2900,150,mix('#ddd5c4','#a8a9a9',cold));
    for(let x=-500;x<2400;x+=180) s+=`<line x1="${x}" y1="760" x2="${x-40}" y2="910" stroke="#c4baa6" stroke-width="3" opacity="0.6"/>`;
    s+=bench(200,860)+lamp(1260,900,0);
    s+=R(-500,900,2900,18,mix('#c7bca8','#909293',cold))+R(-500,918,2900,600,lin('roadGrad'));
    for(let x=-500;x<2400;x+=260) s+=R(x,1010,140,12,'#f2f2ea','rx="6" opacity="0.85"');
    s+=car(1780,1000,mix('#3b7dd8','#6d7480',cold*0.6),-1,{k:0.9})+car(-60,1000,mix('#e0b23a','#8a8a80',cold*0.6),1,{k:0.9});
    if(st.newcar) s+=car(1180,1050,'#d22f3c',-1,{k:1.15,passengers:st.newcarDriver?[[60,'#6b4b36']]:null});
    if(cold) s+=R(-500,-400,2900,1900,'#5d6b85',`opacity="${cold*0.16}"`);
    return s;},
  fg(){return `<g filter="url(#blur14)">${C(-60,1100,200,'#5fa452')}${C(120,1150,160,'#7cc06a')}</g>`}};
function cloud(x,y,k,col,op){return `<g transform="translate(${x},${y}) scale(${k})" opacity="${op}">${E(0,0,130,46,col)}${E(-64,-22,64,48,col)}${E(44,-36,74,58,col)}${E(100,-6,50,36,col)}</g>`}
LOC.crosswalk={ground:860,slots:[[520,860,1.0],[820,860,1.0],[1120,860,0.75],[1400,860,1.0]],
  draw(t,st={}){let s=R(-500,-400,2900,1900,lin('skyGrad'))+C(1550,110,200,lin('sunGrad'))+cloud(500+t*8,130,0.9,'#fff',0.8);
    s+=skyline(600,0,9,'#c2d1df');
    s+=R(-500,560,2900,200,'#8cc985');
    for(let i=0;i<9;i++) s+=tree(-300+i*300+rnd(i)*80,640+rnd(i+3)*40,0.8+rnd(i)*0.4,0,i);
    s+=fence(760,'#3b4a3a');
    s+=R(-500,760,2900,100,'#ddd5c4')+R(-500,860,2900,16,'#c7bca8');
    s+=R(-500,876,2900,700,lin('roadGrad'));
    for(let i=0;i<9;i++) s+=R(1500+i*0,880+i*0,0,0,'#fff');
    for(let i=0;i<10;i++) s+=`<path d="M${1380+i*56},880 L${1420+i*56},880 L${1500+i*70},1200 L${1450+i*70},1200Z" fill="#f4f4ee" opacity="0.9"/>`;
    s+=`<g transform="translate(1300,860)">${R(-8,-380,16,380,'#4a4f5a')}${R(-36,-470,72,170,'#2b2d36','rx="12"')}${C(0,-440,22,st.red?'#ff3d3d':'#4a1d1d')}${C(0,-384,22,st.red?'#1d3a24':'#3dff7a')}</g>`;
    if(st.bus) s+=cityBus(st.busX,1010,-1,{k:0.95,lights:1,driver:1,seed:2});
    else s+=car(1700,1060,'#5d9b4b',-1,{k:0.9})+car(200,1180,'#8f6ad8',1,{k:1});
    return s;},
  fg(){return `<g filter="url(#blur14)">${C(-80,1120,220,'#5fa452')}</g>`}};
LOC.city_day={ground:880,slots:[[600,880,1.0],[960,880,1.0],[1300,880,1.0],[1600,880,0.95]],
  draw(t,st={}){let s=R(-500,-400,2900,1900,lin('skyGrad'));
    s+=skyline(500,0,13,'#b2c4d6');
    const shops=[['АПТЕКА','#3aa76d'],['КОФЕ','#8a5a36'],['ЦВЕТЫ','#e05a8a'],['ПРОДУКТЫ','#2f63b8'],['ОБУВЬ','#d9a23a']];
    for(let i=0;i<5;i++){const bx=-420+i*560;s+=panelBuilding(bx,760,540,7,6,['#e8d9c2','#cfdbe6','#f0d2c0','#dfe6cf','#e6d4ea'][i],0,20+i,{balcony:i%2===0});
      s+=R(bx+40,610,460,150,'#2b2f3f')+R(bx+50,620,440,130,'url(#glassGrad)')+R(bx+30,570,480,50,shops[i][1],'rx="6"')+T(bx+270,606,34,shops[i][0],'#fff','font-weight="900" text-anchor="middle"');
      for(let a=0;a<8;a++) s+=`<path d="M${bx+30+a*60},620 l60,0 l-10,40 l-40,0z" fill="${a%2?'#fff':shops[i][1]}"/>`;}
    s+=R(-500,760,2900,140,'#d6cebd')+R(-500,900,2900,18,'#c2b8a4')+R(-500,918,2900,600,lin('roadGrad'));
    for(let x=-500;x<2400;x+=260) s+=R(x,1010,140,12,'#f2f2ea','rx="6"');
    s+=lamp(200,900)+lamp(1700,900)+tree(1150,880,0.9,0,4);
    const cx=((t*260)%3200)-600; s+=car(cx,1080,'#3b7dd8',1,{spin:t*400})+car(2400-((t*200)%3200),1180,'#e0b23a',-1,{spin:t*400,k:1.05});
    return s;},
  fg(){return ''}};
LOC.city_night={ground:880,slots:[[640,880,1.0],[1000,880,1.0],[1360,880,1.0]],
  draw(t,st={}){let s=R(-500,-400,2900,1900,'url(#nightSky)');for(let i=0;i<40;i++) s+=C(rnd(i)*2400-200,rnd(i+50)*300-100,2,'#fff','opacity="0.7"');
    s+=skyline(620,1,17,'#3a3f7a');
    const neon=['#ff3d9a','#3dd8ff','#c38bff','#ffcf3d'];
    for(let i=0;i<5;i++){const bx=-420+i*560;s+=panelBuilding(bx,780,540,8,6,['#5a4a8a','#3a5a8a','#6a3a6a','#3a4a6a','#5a3a5a'][i],1,40+i,{});
      const nc=neon[i%4];s+=R(bx+60,600,420,70,'#111','rx="10"')+R(bx+70,608,400,54,'none',`rx="10" stroke="${nc}" stroke-width="5"`)+T(bx+270,648,36,['БАР','КИНО','24 ЧАСА','ШАУРМА','КАРАОКЕ'][i],nc,'font-weight="900" text-anchor="middle"')+R(bx+40,580,460,110,nc,'opacity="0.18" filter="url(#blur24)"');}
    s+=R(-500,780,2900,120,'#3a3550')+R(-500,900,2900,600,'#24263a');
    for(let x=-500;x<2400;x+=260) s+=R(x,1010,140,12,'#c9c2e0','rx="6" opacity="0.6"');
    s+=R(-500,920,2900,400,'url(#wetRoad)','opacity="0.6"');
    s+=lamp(300,900,1)+lamp(1600,900,1);
    s+=car(((t*300)%3000)-500,1100,'#e0e0e0',1,{night:1,spin:t*500});
    return s;},
  fg(){return ''}};
LOC.school_hall={ground:900,slots:[[620,900,1.08],[980,900,1.08],[1320,900,1.08],[1600,880,1.0]],
  draw(t){return hallwayBG()},fg(){return ''}};
LOC.classroom={ground:1000,slots:[[700,1000,1.0],[1300,1000,1.05],[300,780,0.95]],
  draw(t){return classroomBG()},fg(){return `<g filter="url(#blur14)">${R(-200,960,700,80,'#c98e55','rx="10"')}${R(-200,1040,700,200,'#a86c38')}</g>`}};
LOC.hero_room_night={ground:900,slots:[[760,900,1.1],[1180,900,1.05]],
  draw(t){let s=wallpaper('#3c3f6e','#4a4e86')+floorWood(860,'#5a4a5a');
    s+=windowRect(1240,170,460,400,1);
    s+=R(-100,620,700,240,'#6b4b6e','rx="20"')+R(-110,580,140,280,'#4a3550','rx="16"')+R(30,600,520,80,'#e6e0f0','rx="30"')+R(80,660,500,200,'#8f6ad8','rx="20"');
    s+=R(1700,520,360,24,'#8a5a36')+R(1720,544,20,320,'#6a4226')+R(2000,544,20,320,'#6a4226');
    s+=`<g transform="translate(1860,520)">${R(-6,-120,12,120,'#333')}<path d="M-50,-120 L50,-120 L30,-170 L-30,-170Z" fill="#ffcf6b"/>${C(0,-90,200,'#ffd98a','opacity="0.35" filter="url(#blur24)"')}</g>`;
    s+=R(700,180,220,300,'#2b2f45','rx="6"')+R(712,192,196,276,'#e05a8a','opacity="0.6"')+T(810,350,60,'★','#fff','text-anchor="middle"');
    s+=R(380,250,180,180,'#2b2f45')+C(470,340,60,'#ffcf6b','opacity="0.5"');
    s+=R(-500,-400,2900,1900,'#1a1d4a','opacity="0.18"');
    return s;},
  fg(){return `<g filter="url(#blur14)">${R(1600,880,600,260,'#4a3550','rx="20"')}</g>`}};
LOC.home_kitchen={ground:900,slots:[[600,900,1.05],[980,900,1.05],[1340,900,1.05]],
  draw(t){let s=wallpaper('#f1e6d2','#e8d9be')+floorWood(880,'#d2a878');
    s+=R(-500,330,2900,22,'#ffffff','opacity="0.6"');
    for(let i=0;i<9;i++){const x=-300+i*230;s+=R(x,120,210,200,'#5fb3a8','rx="8" stroke="#3d8a80" stroke-width="4"')+R(x+90,250,30,8,'#e6e0d0','rx="4"');}
    s+=R(-500,560,2900,40,'#e8e0d0')+R(-500,600,2900,280,'#5fb3a8')+R(-500,600,2900,10,'#3d8a80');
    for(let i=0;i<9;i++) s+=R(-300+i*230,620,200,240,'none','stroke="#3d8a80" stroke-width="4" rx="6"');
    s+=windowRect(780,170,380,300,0,true);
    s+=R(1500,180,300,700,'#eceff2','rx="20" stroke="#b9bec6" stroke-width="5"')+R(1520,420,10,80,'#b9bec6')+R(1500,400,300,6,'#b9bec6');
    s+=`<g transform="translate(400,560)">${E(0,-40,60,46,'#e05a3a')}${R(-10,-96,20,14,'#333')}</g>`;
    s+=`<g transform="translate(980,960)">${R(-380,-60,760,30,'#c98e55','rx="8"')}${R(-360,-30,20,200,'#8a5a36')}${R(340,-30,20,200,'#8a5a36')}</g>`;
    return s;},
  fg(){return `<g filter="url(#blur14)">${R(1700,860,500,300,'#c98e55','rx="12"')}</g>`}};
LOC.home_living={ground:900,slots:[[700,900,1.05],[1080,900,1.05],[1420,900,1.0]],
  draw(t,st={}){let s=wallpaper('#e9dcc8','#dccdb4')+floorWood(860,'#c08a58');
    s+=E(960,960,700,70,'#b6534a','opacity="0.85"');
    s+=windowRect(140,170,420,420,0);s+=R(100,150,60,560,'#d9707f','rx="20"')+R(540,150,60,560,'#d9707f','rx="20"');
    s+=sofa(1000,860,'#4a86c9');
    s+=`<g transform="translate(1680,860)">${tvSet(0,-120,st.tvText||'',1,t)}${R(-300,-120,600,120,'#8a5a36','rx="8"')}</g>`;
    s+=plant(1980,860,1.2)+R(1300,200,240,170,'#8a5a36','rx="6"')+R(1314,214,212,142,'#a9d5ee');
    if(st.balloons) s+=balloons(300,260,t)+garland(500,1500,120,'С ДНЁМ РОЖДЕНИЯ');
    return s;},
  fg(){return `<g filter="url(#blur14)">${plant(-60,1150,2)}</g>`}};
LOC.party={...LOC.home_living,draw(t,st={}){let s=LOC.home_living.draw(t,{...st,balloons:1,tvText:'С ПРАЗДНИКОМ'});[[1520,820,0.62,'npc2'],[1700,830,0.66,'npc3'],[330,820,0.62,'npc1'],[180,830,0.6,'npc2']].forEach(([x,y,k,id],i)=>{s+=`<g filter="url(#blur3)">`+char({...CAST[id],hoodie:['#e0663f','#5d9b4b','#4a86c9','#d9a23a'][i],x,y,s:k,eyes:'happy',mouth:'grin',blink:blinkAt(t,i+90),armL:[30+Math.sin(t*2+i)*6,30],armR:[40,60],bob:Math.sin(t*2+i)*2})+`</g>`});return s}};
LOC.canteen={ground:920,slots:[[560,920,1.0],[960,920,1.0],[1360,920,1.0]],
  draw(t){let s=wallpaper('#eef0e6','#e2e6d6')+floorWood(880,'#c9c0b0');
    s+=windowRect(-200,160,500,360)+windowRect(1700,160,500,360);
    s+=R(400,520,1100,40,'#d0d4da')+R(400,560,1100,320,'#9aa3ad')+R(400,560,1100,12,'#7b8490');
    for(let i=0;i<6;i++) s+=R(440+i*175,480,150,50,['#f2c230','#e0663f','#5d9b4b','#e0b23a','#c0394b','#f2f2ea'][i],'rx="6"');
    s+=R(400,180,1100,60,'#2f63b8','rx="8"')+T(950,224,40,'СТОЛОВАЯ','#fff','font-weight="900" text-anchor="middle"');
    return s;},fg(){return `<g filter="url(#blur14)">${R(-200,980,900,60,'#d9a066','rx="8"')}</g>`}};
LOC.stadium={ground:930,slots:[[560,930,1.0],[960,930,1.0],[1360,930,1.0]],
  draw(t,st={}){let s=R(-500,-400,2900,1900,'url(#skyGrad)');
    s+=R(-500,40,2900,560,'#3a3f55')+crowdRows(-460,2400,120,6,0.3,11,st.cheer||1,t);
    s+=R(-500,560,2900,40,'#2f63b8')+T(960,592,30,'ГОРОДСКОЙ КУБОК · ГОРОДСКОЙ КУБОК','#fff','font-weight="900" text-anchor="middle"');
    [100,1820].forEach(x=>s+=`${R(x-8,-300,16,360,'#555')}${R(x-80,-360,160,80,'#dfe3ea','rx="8"')}${C(x,-320,160,'#fff8dc','opacity="0.35" filter="url(#blur24)"')}`);
    s+=R(-500,600,2900,1000,'url(#grassGrad)');
    for(let i=0;i<12;i++) s+=R(-500+i*240,600,120,1000,'#fff','opacity="0.05"');
    s+=`<path d="M560,860 L1360,860 L1400,640 L520,640Z" fill="none" stroke="#fff" stroke-width="6" opacity="0.8"/>`;
    s+=`<g transform="translate(960,640)">${R(-420,-300,840,300,'none','stroke="#fff" stroke-width="14"')}${Array.from({length:20},(_,i)=>`<line x1="${-420+i*44}" y1="-300" x2="${-420+i*44}" y2="0" stroke="#fff" stroke-width="2" opacity="0.5"/>`).join('')}${Array.from({length:7},(_,i)=>`<line x1="-420" y1="${-300+i*44}" x2="420" y2="${-300+i*44}" stroke="#fff" stroke-width="2" opacity="0.5"/>`).join('')}</g>`;
    return s;},fg(){return ''}};
LOC.tv_studio={ground:930,slots:[[640,930,1.0],[1280,930,1.05]],
  draw(t){let s=R(-500,-400,2900,1900,'url(#studioGrad)');
    for(let i=0;i<7;i++){const x=-200+i*380,a=Math.sin(t*0.8+i)*12;s+=`<path d="M${x},-100 L${x-160+a*8},1000 L${x+160+a*8},1000Z" fill="${i%2?'#ff3d9a':'#3dd8ff'}" opacity="0.10"/>`;}
    s+=R(560,120,800,420,'#14102a','rx="20" stroke="#c38bff" stroke-width="8"')+T(960,280,64,'МИЛЛИОН','#ffcf3d','font-weight="900" text-anchor="middle"')+T(960,370,64,'ВОПРОСОВ','#fff','font-weight="900" text-anchor="middle"');
    for(let i=0;i<14;i++) s+=C(580+i*57,520,10,i%2?'#ff3d9a':'#3dd8ff');
    s+=crowdRows(-480,500,560,3,0.28,21,0,t)+crowdRows(1420,2400,560,3,0.28,22,0,t);
    s+=`<path d="M300,930 L1620,930 L1500,760 L420,760Z" fill="#2a1d4a"/>`;
    [640,1280].forEach(x=>s+=R(x-90,720,180,210,'#3a2a6a','rx="10" stroke="#c38bff" stroke-width="5"')+R(x-90,700,180,30,'#c38bff','rx="8"'));
    return s;},fg(){return ''}};
LOC.office={ground:920,slots:[[640,920,1.08],[1260,920,1.05]],
  draw(t){let s=R(-500,-400,2900,1900,'#1e2034');
    s+=R(-300,60,2500,760,'url(#duskSky)')+skyline(820,1,31,'#3a3f6a');
    for(let x=-300;x<2300;x+=320) s+=R(x,60,18,760,'#14151f');
    s+=R(-500,820,2900,800,'#2a2a3a')+R(-500,820,2900,10,'#3a3a4e');
    s+=`<g transform="translate(1260,900)">${R(-300,-160,600,30,'#3b2a1e','rx="6"')}${R(-280,-130,560,130,'#2b1e16')}${R(-200,-200,120,40,'#c9a46a')}</g>`;
    s+=R(-500,-400,2900,1900,'#ffb86b','opacity="0.06"');
    return s;},fg(){return ''}};
LOC.store={ground:920,slots:[[560,920,1.0],[960,920,1.05],[1360,920,1.05]],
  draw(t){let s=R(-500,-400,2900,1900,'#eef0f2')+floorWood(880,'#d9d6cf');
    for(let k=0;k<4;k++){const x=-400+k*620;s+=R(x,220,560,640,'#b9c0c9','rx="8"');for(let r=0;r<5;r++){s+=R(x+10,320+r*110,540,14,'#8a929c');for(let p=0;p<11;p++){const c=['#e0663f','#5d9b4b','#f2c230','#4a86c9','#c0394b','#f39ac0'][Math.floor(rnd(k*99+r*13+p)*6)];s+=R(x+18+p*49,320+r*110-70+rnd(p+r)*16,40,70-rnd(p+r)*16,c,'rx="5"')}}}
    for(let i=0;i<6;i++) s+=R(-200+i*400,80,260,20,'#fff','rx="8"')+R(-200+i*400,80,260,20,'#fff','opacity="0.5" filter="url(#blur6)"');
    s+=R(1500,700,560,200,'#4a5060','rx="10"')+R(1560,620,160,90,'#2b2d36','rx="8"')+R(1580,636,120,40,'#3dff7a','opacity="0.6"');
    return s;},fg(){return ''}};
LOC.police={ground:920,slots:[[620,920,1.1],[1240,920,1.05]],
  draw(t){let s=wallpaper('#c9d3dc','#bcc7d1')+floorWood(880,'#8a8f98');
    s+=windowRect(1480,160,460,380,0,true);
    s+=R(200,170,900,520,'#b58a5a','rx="10"')+R(220,190,860,480,'#c9a26e');
    for(let i=0;i<9;i++){const px=260+(i%3)*270,py=220+Math.floor(i/3)*150;s+=R(px,py,150,110,'#fff','transform="rotate('+(rnd(i)*10-5)+' '+(px+75)+' '+(py+55)+')"')+C(px+75,py+50,26,'url(#headGrad)');}
    s+=`<path d="M335,275 L605,425 L875,275 L605,575" stroke="#c0392b" stroke-width="4" fill="none"/>`;
    s+=R(1100,760,600,40,'#5b4636','rx="6"')+R(1120,800,20,100,'#3b2a1e')+R(1660,800,20,100,'#3b2a1e');
    s+=R(-500,-400,2900,1900,'#3a5a8a','opacity="0.08"');
    return s;},fg(){return ''}};
LOC.cafe={ground:920,slots:[[700,920,1.0],[1220,920,1.0]],
  draw(t){let s=wallpaper('#f3dcc2','#ead0b2')+floorWood(880,'#a8724a');
    s+=windowRect(300,160,1300,420,0);
    s+=car(800,560,'#3b7dd8',1,{k:0.5})+R(300,500,1300,80,'#ddd5c4','opacity="0.5"');
    [500,960,1420].forEach(x=>s+=`<line x1="${x}" y1="-100" x2="${x}" y2="120" stroke="#333" stroke-width="3"/>`+`<path d="M${x-50},120 L${x+50},120 L${x+30},80 L${x-30},80Z" fill="#2f5d4a"/>`+C(x,140,90,'#ffd98a','opacity="0.4" filter="url(#blur14)"'));
    s+=`<g transform="translate(960,900)">${R(-260,-150,520,26,'#f4efe4','rx="8"')}${R(-14,-124,28,124,'#555')}${R(-160,-190,70,40,'#fff','rx="6"')}${R(80,-200,50,50,'#e05a8a','rx="8"')}</g>`;
    return s;},fg(){return `<g filter="url(#blur14)">${R(-300,700,400,500,'#c0394b','rx="40"')}${R(1820,700,400,500,'#c0394b','rx="40"')}</g>`}};
LOC.village={ground:900,slots:[[620,900,1.0],[1000,900,0.92],[1360,900,1.0]],
  draw(t){let s=R(-500,-400,2900,1900,lin('skyGrad'))+C(300,130,200,lin('sunGrad'))+cloud(1200+t*6,140,1,'#fff',0.8);
    s+=`<path d="M-500,640 Q300,500 900,620 Q1500,520 2400,620 L2400,760 L-500,760Z" fill="#8cc985"/>`;
    for(let i=0;i<6;i++) s+=`<g transform="translate(${-300+i*480},700)">${R(-6,-260,12,260,'#f4f1ea')}${[0,1,2,3].map(k=>`<line x1="-6" y1="${-60-k*50}" x2="6" y2="${-64-k*50}" stroke="#333" stroke-width="3"/>`).join('')}${C(0,-280,80,'#9bd486')}${C(-40,-250,50,'#88c977')}</g>`;
    // изба
    s+=`<g transform="translate(1250,820)">${R(-320,-300,640,300,'#b5793e')}${Array.from({length:12},(_,i)=>`<line x1="-320" y1="${-300+i*25}" x2="320" y2="${-300+i*25}" stroke="#8a5a2e" stroke-width="3"/>`).join('')}
      <path d="M-370,-290 L0,-500 L370,-290Z" fill="#2f9a8a" stroke="#1f6a60" stroke-width="5"/>${Array.from({length:8},(_,i)=>`<line x1="${-330+i*90}" y1="-300" x2="0" y2="-494" stroke="#1f6a60" stroke-width="2" opacity="0.4"/>`).join('')}
      ${[-180,140].map(x=>`${R(x-60,-230,120,130,'#a9d5ee','stroke="#fff" stroke-width="10"')}<path d="M${x-80},-240 L${x},-280 L${x+80},-240Z" fill="#fff"/>${R(x-80,-96,160,16,'#fff')}`).join('')}${R(220,-560,40,120,'#8a5a36')}</g>`;
    s+=fence(860,'#c9a46a')+R(-500,860,2900,700,'#9cc985');
    return s;},fg(){return `<g filter="url(#blur14)">${C(-60,1120,200,'#5fa452')}</g>`}};
LOC.rooftop_night={ground:900,slots:[[760,900,1.1],[1200,900,1.05]],
  draw(t){let s=R(-500,-400,2900,1900,'url(#nightSky)');for(let i=0;i<60;i++) s+=C(rnd(i)*2400-200,rnd(i+50)*500-100,2,'#fff','opacity="0.7"');
    s+=C(1500,160,60,'#fff8dc')+C(1500,160,160,'#fff8dc','opacity="0.15" filter="url(#blur24)"');
    s+=skyline(760,1,51,'#2a2f5a');
    s+=R(-500,760,2900,800,'#3a3550')+R(-500,760,2900,16,'#4a4560');
    s+=`<g transform="translate(300,760)">${R(-4,-240,8,240,'#666')}<line x1="-80" y1="-200" x2="80" y2="-200" stroke="#666" stroke-width="6"/><line x1="-60" y1="-160" x2="60" y2="-160" stroke="#666" stroke-width="6"/></g>`;
    s+=R(1500,620,260,140,'#4a4a5e','rx="6"');
    return s;},fg(){return ''}};

// ---------- коридор и класс (из теста, детализированы) ----------
const VP=[960,500];
function P(X,Y,z){return [VP[0]+X/z,VP[1]+Y/z]}
function poly(pts,fill,extra=''){return `<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" ${extra}/>`}
function hallwayBG(){
  const WX=1100,FY=620,CY=-560,ZF=5.6;let s=R(-500,-400,2900,1900,'#efe5d3');
  s+=poly([P(-WX,CY,0.4),P(WX,CY,0.4),P(WX,CY,ZF),P(-WX,CY,ZF)],'#f7f3ea');
  for(let z=1.4;z<5.4;z+=0.9) s+=poly([P(-180,CY,z),P(180,CY,z),P(180,CY,z+0.35),P(-180,CY,z+0.35)],'#fff');
  s+=poly([P(-WX,FY,0.4),P(WX,FY,0.4),P(WX,FY,ZF),P(-WX,FY,ZF)],'url(#floorGrad)');
  for(let z=1.2;z<5.6;z+=0.55){const a=P(-WX,FY,z),b=P(WX,FY,z);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#cdb894" stroke-width="${2/z+0.5}" opacity="0.6"/>`}
  s+=poly([P(-260,FY,0.4),P(260,FY,0.4),P(260,FY,ZF),P(-260,FY,ZF)],'#fff','opacity="0.2"');
  [-1,1].forEach(sd=>{const X=sd*WX;
    s+=poly([P(X,CY,0.4),P(X,CY,ZF),P(X,FY,ZF),P(X,FY,0.4)],'url(#wallGrad)');
    s+=poly([P(X,-200,0.4),P(X,-200,ZF),P(X,-170,ZF),P(X,-170,0.4)],'#f2c230');
    s+=poly([P(X,-170,0.4),P(X,-170,ZF),P(X,-140,ZF),P(X,-140,0.4)],'#2f63b8');
    s+=poly([P(X,560,0.4),P(X,560,ZF),P(X,FY,ZF),P(X,FY,0.4)],'#2f63b8');
    const segs=sd<0?[[0.45,5.3]]:[[0.45,2.3],[3.4,5.3]];
    segs.forEach(([z0,z1])=>{for(let z=z0;z<z1-0.01;z+=0.32){const za=z,zb=Math.min(z+0.3,z1);
      s+=poly([P(X,-100,za),P(X,-100,zb),P(X,550,zb),P(X,550,za)],'#3a6fc4',`stroke="#22488c" stroke-width="${3/za}"`);
      for(let v=0;v<3;v++){const yy=-60+v*22;const a=P(X,yy,za+0.06),b=P(X,yy,zb-0.06);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#22488c" stroke-width="${4/za}" stroke-linecap="round"/>`}
      const hd=P(X,240,(za+zb)/2);s+=R(hd[0]-3/za,hd[1],6/za,60/za,'#dfe6f2');}});
    if(sd>0){s+=poly([P(X,-60,2.5),P(X,-60,3.25),P(X,330,3.25),P(X,330,2.5)],'#c9965e','stroke="#8c6236" stroke-width="3"');
      [['#f7e27c',2.6,0],['#f5a6c0',2.85,40],['#a8dcef',3.05,-10],['#fff',2.7,180],['#f7e27c',2.95,170]].forEach(([c,z,y])=>s+=poly([P(X,y,z),P(X,y,z+0.12),P(X,y+120,z+0.12),P(X,y+120,z)],c));}
  });
  const a=P(-WX,CY,ZF),b=P(WX,FY,ZF);s+=R(a[0],a[1],b[0]-a[0],b[1]-a[1],'#efe2cd');
  const w1=P(-520,-300,ZF),w2=P(520,300,ZF);
  s+=R(w1[0]-30,w1[1]-30,w2[0]-w1[0]+60,w2[1]-w1[1]+60,'#fff8e2','opacity="0.8" filter="url(#blur14)"')+R(w1[0],w1[1],w2[0]-w1[0],w2[1]-w1[1],'url(#winGrad)','stroke="#d9d3c6" stroke-width="4"');
  const c=P(-WX+2,-330,1.5);s+=`<g transform="translate(${c[0]+70},${c[1]})"><ellipse rx="34" ry="46" fill="#fff" stroke="#3b3b45" stroke-width="5"/><line x2="0" y2="-30" stroke="#333" stroke-width="4" transform="rotate(200)"/></g>`;
  return s;
}
function classroomBG(){
  let s=R(-500,-400,2900,1900,'url(#wallGrad)')+floorWood(760,'#d9a066');
  s+=R(-500,738,2900,24,'#2f63b8')+R(-500,300,2900,12,'#f2c230');
  s+=R(560,200,820,330,'#8a6a46','rx="6"')+R(574,214,792,302,'#2f5a4a');
  [[620,270,300],[620,310,420],[620,350,240],[980,270,260],[980,310,330]].forEach(([x,y,w])=>s+=`<line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" stroke="#e8f0e8" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`);
  s+=T(1100,470,40,'sin 30° = ?','#f4f0c8','font-weight="700" opacity="0.9"');
  s+=`<g transform="translate(970,140)">${C(0,0,40,'#fff','stroke="#3b3b45" stroke-width="6"')}<line x2="0" y2="-28" stroke="#333" stroke-width="5" transform="rotate(130)"/></g>`;
  s+=windowRect(1510,170,340,430,0,true);
  s+=`<g transform="translate(260,262)">${R(0,0,250,500,'#b8804a','stroke="#7d5129" stroke-width="5"')}${R(50,60,150,130,'#d7ecf5')}${C(224,270,9,'#e6c46a')}</g>`;
  s+=`<g transform="translate(980,980)">${R(-170,-30,340,26,'#d9a066','rx="6"')}${R(-160,-4,320,110,'#c0874f')}</g>`;
  return s;
}
