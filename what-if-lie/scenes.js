let TL,Ls={};
const st=i=>Ls[i].s,en=i=>Ls[i].e;
const talk=(t,...ids)=>{for(const i of ids){const l=Ls[i];if(t>=l.s&&t<l.e){const k=(t-l.s)*30,a=Math.floor(k);return lerp(l.env[a]||0,l.env[a+1]||0,k-a)}}return 0};
const blink=(t,k=0)=>((t+k*1.3)%3.1)<.12?.05:1;
// ---------- фоны ----------
function sky(top='#1f8bff',mid='#7fd0ff',bot='#fff0c4'){c.fillStyle=lg(0,0,0,H,top,mid,bot);c.fillRect(-600,-600,W+1200,H+1200)}
function tree(x,y,s,col='#3fae4c'){at(x,y,s,0,()=>{sh(P('M-20 0 Q-10 -100 -16 -190 L18 -190 Q14 -90 26 0Z'),'#8a5530',{d:9});sh(P('M-120 -170 Q-170 -250 -100 -290 Q-100 -380 0 -370 Q90 -390 110 -300 Q180 -250 120 -175 Q0 -130 -120 -170Z'),col,{d:24});for(let i=0;i<7;i++)c.fillStyle='#ff5d5d',c.fill(circ(-80+rnd(i+x)*170,-340+rnd(i+4+x)*150,8))})}
function house(x,y,s,col,roof,o={}){at(x,y,s,0,()=>{
  sh(poly([[150,-250],[230,-290],[230,-26],[150,0]]),col,{d:0});c.fillStyle='rgba(50,10,80,.36)';c.fill(poly([[150,-250],[230,-290],[230,-26],[150,0]]));
  sh(box(-150,-250,300,250),col,{d:14});
  sh(poly([[0,-400],[80,-430],[262,-282],[182,-238]]),roof,{d:0});c.fillStyle='rgba(50,10,80,.33)';c.fill(poly([[0,-400],[80,-430],[262,-282],[182,-238]]));
  sh(poly([[-185,-238],[0,-402],[185,-238]]),roof,{d:15});
  for(const wx of[-85,75]){sh(box(wx-38,-200,76,80,6),'#ffe98a',{d:8});ln(P(`M${wx} -200 v80 M${wx-38} -160 h76`),5);sh(box(wx-46,-122,92,14,4),'#fff',{d:4,lw:5})}
  sh(box(-34,-100,68,100,[30,30,0,0]),o.door||'#c2452f',{d:9});c.fillStyle='#ffd34d';c.fill(circ(18,-48,6))})}
function townBack(){for(let i=0;i<9;i++){const x=-300+i*310;at(x,760,.62+rnd(i)*.2,0,()=>house(0,0,1,['#ffb39c','#ffe08a','#a9dcc8','#c7b7f2'][i%4],['#c44536','#3f7cc4','#8a4fa8'][i%3]))}}
function ground(col1='#7ed05a',col2='#3d9a48',y=750){c.fillStyle=lg(0,y,0,H,col1,col2);c.fillRect(-900,y,W+1800,1400);ln(P(`M-900 ${y} H2900`),6);for(let i=0;i<60;i++){const x=-600+rnd(i)*3100,yy=y+20+rnd(i+70)*420;ln(P(`M${x} ${yy} q-4 -14 -9 -20 M${x} ${yy} q2 -16 1 -24 M${x} ${yy} q6 -12 12 -16`),4,'rgba(20,90,50,.55)')}}
function street(t){sky();cam0.f(()=>{sh(circ(1560,190,85),'#ffe14d',{d:12});for(let i=0;i<5;i++)cloud(((i*520+t*16)%2700)-300,130+rnd(i)*190,.7+rnd(i+2)*.5)},.25);cam0.f(townBack,.6);cam0.f(()=>{ground();
  c.fillStyle='#d9c6a5';const p=poly([[-900,930],[2900,930],[2900,1500],[-900,1500]]);sh(p,'#cfc0b8',{d:0});for(let i=0;i<26;i++)ln(P(`M${-900+i*160} 930 L${-1300+i*180} 1300`),4,'rgba(60,30,80,.35)')})}
const cam0={x:960,y:540,z:1,r:0,set(x,y,z,r=0){this.x=x;this.y=y;this.z=z;this.r=r},f(f,p=1){cam(this.x,this.y,this.z,f,p,this.r)}};
// комната в перспективе
function room(wall1,wall2,floor1,floor2,o={}){const {l=250,r=1670,t=150,b=760}=o;c.fillStyle=lg(0,t,0,b,wall1,wall2);c.fillRect(l,t,r-l,b-t);
  c.fillStyle=lg(-300,0,l,0,'#2b1040',wall2);c.fill(poly([[-500,-300],[l,t],[l,b],[-500,1300]]));c.fillStyle=lg(W+300,0,r,0,'#2b1040',wall2);c.fill(poly([[2420,-300],[r,t],[r,b],[2420,1300]]));
  c.fillStyle=lg(0,-200,0,t,'#cdbfe0',o.ceil||'#fff3df');c.fill(poly([[-500,-300],[2420,-300],[r,t],[l,t]]));
  const N=14,M=7;const X=(u,v)=>lerp(lerp(l,r,u),lerp(-500,2420,u),v),Y=v=>lerp(b,1300,v);
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const v0=Math.pow(j/M,1.5),v1=Math.pow((j+1)/M,1.5);c.fillStyle=o.plank?(i%2?floor1:floor2):((i+j)%2?floor1:floor2);c.fill(poly([[X(i/N,v0),Y(v0)],[X((i+1)/N,v0),Y(v0)],[X((i+1)/N,v1)+1,Y(v1)+1],[X(i/N,v1),Y(v1)+1]]))}
  c.fillStyle=lg(0,b,0,b+130,'rgba(50,10,80,.4)','rgba(50,10,80,0)');c.fillRect(-500,b,2920,130);
  ln(P(`M-500 -300 L${l} ${t} H${r} L2420 -300 M${l} ${t} V${b} H${r} V${t} M${l} ${b} L-500 1300 M${r} ${b} L2420 1300`),7);
  sh(box(l,b-26,r-l,26),'#fff6e6',{d:5,lw:5})}
function win(x,y,w,h,f){c.save();c.translate(x,y);const p=box(0,0,w,h,8);c.fillStyle=lg(0,0,0,h,'#4fb4ff','#d9f4ff');c.fill(p);c.save();c.clip(p);f&&f();c.restore();ln(p,30);ln(p,18,'#fff');ln(P(`M${w/2} 0 V${h}`),18);ln(P(`M${w/2} 0 V${h}`),9,'#fff');c.restore()}
function beam(x,y,w,h){c.fillStyle=lg(x,y,x-500,y+700,'rgba(255,240,170,.42)','rgba(255,240,170,0)');c.fill(poly([[x,y],[x+w,y],[x+w-420,y+h+520],[x-560,y+h+520]]))}
// ---------- сцены ----------
const pump=(t,t0)=>t>t0?Math.exp(-(t-t0)*7)*Math.sin((t-t0)*38):0;
const stars=(x,y,t)=>{for(let i=0;i<5;i++){const a=t*5+i*1.256;star(x+Math.cos(a)*120,y+Math.sin(a)*32,20,'#ffe14d')}};
function hook(t){const a=st('hook'),b=st('hook2');
  if(t<b-.1){const u=t-.95; const y=u>0?-out(u/1.9)*330:0;cam0.set(960,540+y*.45,1.12+.1*io(t/3));street(t);
    cam0.f(()=>{chr('mom',{x:560,y:985,s:1.02,look:[.7,u>0?-.9:0],mouth:u>.2?'scream':'flat',eye:u>.2?1.2:blink(t),brow:-1,arms:u>.2?[-105,-330,105,-330]:[-92,-120,80,-110]});
      if(u>0){c.fillStyle='rgba(30,8,50,.25)';c.fill(circ(1240,989,100*(1+y/700),16));for(let i=0;i<8;i++){c.globalAlpha=cl(1-u*1.4);c.fillStyle='#fff';c.fill(circ(1240+(i-3.5)*50*(1+u*1.6),985-rnd(i)*40,26*(1-u*.4)));c.globalAlpha=1}}
      chr('hero',{x:1240,y:985+y+Math.sin(t*5)*6*(u>0),s:1.05,shadow:u<0,r:u>0?Math.sin(t*3)*.09:0,look:[u>0?-.2:-.7,u>0?.9:0],mouth:u>0?'scream':'grin',eye:u>0?1.25:1,brow:u>0?-1:.4,sweat:u>0?1:0,arms:u>0?[-150,-300+Math.sin(t*22)*25,150,-300-Math.sin(t*22)*25]:[-90,-120,60,-250],legs:u>0?[-60,-14+Math.sin(t*16)*18,60,-14-Math.sin(t*16)*18]:undefined})});
    bub('Я никогда не вру!',1290,300,t,.12,1.15,{ty:150,tx:-40,size:66});
    if(t>1.3)at(960,150,back((t-1.3)/.25),-.025,()=>{txt('ТЫ ВРЁШЬ = ТЫ ЛЕТИШЬ',0,0,112,{col:'#ffe42e'})});}
  else{const u=t-b;sky('#1557d6','#5fc0ff','#ffe9b8');cam0.set(960,540-40*u,1.02+u*.02);cam0.f(()=>{for(let i=0;i<7;i++)cloud((i*430+t*30)%2700-300,160+rnd(i+3)*560,.6+rnd(i)*.6,.9)},.3);cam0.f(()=>{ground('#7ed05a','#3d9a48',940)},.8);
    cam0.f(()=>{[[430,1,'ЛОЖЬ','1 м',690,'#7dff6a'],[960,2,'ВРАНЬЁ','100 м',530,'#ffe42e'],[1490,3,'НАГЛОЕ ВРАНЬЁ','10 000 м',350,'#ff6a4d']].forEach(([x,n,l,m,y,col],i)=>{const v=(u-.15-i*.55)/.45;if(v<=0)return;const yy=lerp(1300,y,back(v));
      ln(P(`M${x} 1010 V${yy+30}`),26);ln(P(`M${x} 1010 V${yy+30}`),14,col);for(let q=1000;q>yy+60;q-=60)ln(P(`M${x-26} ${q} h52`),7);
      chr('hero',{x,y:yy+20,s:.62+.06*i,shadow:0,r:Math.sin(t*4+i)*.08,look:[0,i?.8:.2],mouth:['smile','grin','scream'][i],eye:i==2?1.25:1,brow:-i*.5,sweat:i==2?1:0,arms:[-140,-250-Math.sin(t*14+i)*20,140,-250+Math.sin(t*14+i)*20]});
      txt(m,x,yy+75,64,{col});txt(l,x,yy+140,l.length>8?44:52)})});}
}
function kitchen(t){const a=st('k1'),lie=st('k3')+.05,hit=st('k4')-.38,h=st('k4');const u=t-lie;const up=t<lie?0:inn((t-lie)/(hit-lie));const bon=t>hit;
  const Y=940-(bon?400-14*Math.exp(-(t-hit)*3)*Math.abs(Math.sin((t-hit)*9)):up*400);
  const close=t>st('k2')-.05&&t<st('k3')+.3?1:0;const shk=pump(t,hit)*16;
  if(t<st('k2'))cam0.set(960,560,1.02+.05*(t-a));else if(t<st('k3')-.05)cam0.set(690,590,1.5);else if(t<lie+.33)cam0.set(1230,600,1.55);else cam0.set(980+shk,lerp(560,430,io((t-hit)*3)),lerp(1.05,1.08,io((t-hit)/2)));
  c.fillStyle='#2b1040';c.fillRect(0,0,W,H);
  cam0.f(()=>{room('#ffd98a','#ffb765','#fff2d6','#e78f6c');
    win(780,240,330,270,()=>{sh(circ(250,70,38),'#ffe14d',{d:6});c.fillStyle='#5fbf57';c.fill(circ(80,290,190,90));c.fillStyle='#3f9f4c';c.fill(circ(290,300,170,80));cloud(110,80,.4)});
    for(const e of[0,1])sh(P(e?'M1090 215 Q1180 300 1150 540 L1220 540 L1210 215Z':'M800 215 Q710 300 740 540 L670 540 L680 215Z'),'#ff6f61',{d:12});
    // холодильник
    sh(poly([[300,300],[330,270],[560,270],[530,300]]),'#d3f3ee',{d:0});sh(box(300,300,230,480,18),'#8fdcd2',{d:20});sh(poly([[530,300],[560,270],[560,745],[530,780]]),'#4b9d99',{d:0});ln(P('M300 460 H530'),6);ln(P('M500 340 v80 M500 500 v110'),14);ln(P('M500 340 v80 M500 500 v110'),6,'#fff');sh(box(340,350,70,50,4),'#fff',{d:4,lw:4});txt('5+',375,376,34,{col:'#e8304a',lw:0});star(440,540,20,'#ffd34d');
    // шкафы
    for(const x of[1240,1400,1560].slice(0,2)){sh(box(x,215,155,190,8),'#5fa8d8',{d:14});sh(box(x+20,235,115,150,6),'#7cc4ee',{d:6,lw:4});c.fillStyle='#ffd34d';c.fill(circ(x+125,370,9))}
    sh(box(1200,560,440,210,8),'#5fa8d8',{d:16});sh(box(1185,535,470,34,8),'#fff6e6',{d:7});for(const x of[1230,1380,1530])sh(box(x,590,100,150,6),'#7cc4ee',{d:7,lw:4});
    at(1510,535,1,0,()=>{sh(P('M-60 0 L-52 -80 H52 L60 0Z'),'#e8304a',{d:12});sh(box(-64,-94,128,18,8),'#ff7a6b',{d:4,lw:5});for(let i=0;i<3;i++){c.globalAlpha=.6;ln(P(`M${-24+i*24} -110 q-16 -24 0 -46 t0 -${40+Math.sin(t*4+i)*10}`),9,'#fff');c.globalAlpha=1}});
    beam(800,260,300,250);});
  cam0.f(()=>{
    if(bon){at(1230,14,1,0,()=>{ln(P('M0 -10 L-60 24 L-120 6 M0 -10 L48 30 L120 10 L170 34 M0 -10 L10 40 L-14 80'),7);});for(let i=0;i<12;i++){const q=t-hit;const y=30+q*q*900*(.6+rnd(i));if(y<1000)sh(box(1230+(rnd(i+5)-.5)*(120+q*520),y,14+rnd(i)*16,12,2),'#fff3df',{d:3,lw:4})}}
    chr('mom',{x:690,y:960,s:1.1,look:[t<lie?.8:.75,bon?-1:0],eye:u>.25?1.2:blink(t),brow:u>.2?-1.2:1,talk:talk(t,'k2'),mouth:u>.2?'scream':'flat',arms:u>.25?[-100,-330,110,-335]:[-105,-150,95,-150],bend:u>.25?undefined:[60,-60],hr:t<lie?Math.sin(t*6)*.03:-.1});
    chr('hero',{x:1230,y:Y,s:1.02,teeth:'#b9d15a',shadow:0,look:[u<.3?-.8:0,bon?-.8:u>.2?.8:0],eye:bon&&t<hit+.5?-1:u>.25?1.25:blink(t,1),brow:u>.2?-1:.7,mouth:bon?'wavy':u>.45?'scream':'grin',talk:talk(t,'k3'),sq:bon?pump(t,hit)*.14:0,hr:bon?.12:0,bump:bon?cl((t-hit-.1)*4):0,arms:u>.2?[-140,-190+Math.sin(t*24)*30,140,-190-Math.sin(t*24)*30]:[-95,-120,70,-255],legs:u>.2?[-50,-10+Math.sin(t*18)*16,50,-10-Math.sin(t*18)*16]:undefined});
    if(up<1){c.fillStyle='rgba(30,8,50,.28)';c.fill(circ(1230,948,105*(1-up*.3),16))}else{c.fillStyle='rgba(30,8,50,.2)';c.fill(circ(1230,948,72,13))}
    if(bon&&t>hit+.35)stars(1235,Y-500,t);
    // стол со щёткой в упаковке
    sh(P('M820 905 L1090 905 L1130 965 L780 965Z'),'#c97b45',{d:9});sh(box(780,962,350,30,6),'#a45c30',{d:6});ln(P('M810 992 V1200 M1100 992 V1200'),34);ln(P('M810 992 V1200 M1100 992 V1200'),20,'#a45c30');
    at(950,912,1,-.06,()=>{sh(box(-95,-38,190,76,10),'#bfeaff',{d:7,lw:5});sh(box(-78,-10,120,13,6),'#e8304a',{d:3,lw:4});sh(box(36,-22,38,26,4),'#fff',{d:3,lw:4});txt('НОВАЯ',-30,22,26,{lw:0,col:'#23648f'})});
  });
  bub('Ты почистил зубы?',1120,250,t,st('k2')-.05,st('k3')-.08,{tx:-180,ty:150});
  bub('Конечно!',740,230,t,st('k3'),lie+.6,{tx:260,ty:140,size:80});
  boom('БУМ!',760,260,t,hit,.75);
}
function klass(t){const lie=st('s2')+.75,top=st('s3')-.35;const up=t<lie?0:out((t-lie)/(top-lie));const on=t>top;const sw=on?Math.sin((t-top)*3.4)*.16*Math.exp(-(t-top)*.25):0;
  if(t<st('s2')-.05)cam0.set(960,560,1.02+.04*(t-st('s1')));else if(t<lie)cam0.set(1090,640,1.42);else if(!on)cam0.set(1000,lerp(620,470,up),1.12);else cam0.set(1000,430,1.06+.03*(t-top));
  const dog=t>st('s2')+.55;
  c.fillStyle='#2b1040';c.fillRect(0,0,W,H);
  cam0.f(()=>{room('#bfe6c8','#86c9a8','#d99a5b','#c98646',{plank:1});
    sh(box(570,260,480,330,8),'#8a5530',{d:10});sh(box(592,282,436,286,4),'#1f5c4a',{d:12,la:.1});txt('ДОМАШКА:',815,345,58,{f:'Balsamiq',lw:0,col:'#eafff2'});txt('2 + 2 = ?',815,440,74,{f:'Balsamiq',lw:0,col:'#ffe98a'});txt('сдать СЕГОДНЯ!',815,524,44,{f:'Balsamiq',lw:0,col:'#ff9d8a'});
    win(1310,250,320,330,()=>{c.fillStyle='#5fbf57';c.fill(circ(160,360,260,110));if(dog){const v=back((t-st('s2')-.55)/.3);at(165,360-170*v,1,Math.sin(t*13)*.16,()=>{sh(P('M-86 -30 Q-140 -20 -120 70 Q-90 90 -70 30Z'),'#8a5530',{d:6});sh(P('M86 -30 Q140 -20 120 70 Q90 90 70 30Z'),'#8a5530',{d:6});sh(circ(0,20,92,84),'#e0a65c',{d:14});sh(circ(0,56,46,34),'#fff0d6',{d:6,lw:5});sh(circ(0,36,17,13),INK,{d:0});for(const e of[-1,1]){sh(circ(e*36,-6,20,23),'#fff',{d:3,lw:5});c.fillStyle=INK;c.fill(circ(e*36-6,-2,9));ln(P(`M${e*36-22} ${-38+e*-8} l44 ${e*16}`),8)}ln(P('M-18 70 Q0 56 18 70'),6)})}});
    sh(box(330,330,150,230,6),'#fff6e6',{d:9});sh(circ(405,420,48),'#5fa8ff',{d:10,lw:5});c.fillStyle='#5fbf57';c.fill(circ(392,410,22,15));c.fill(circ(424,440,14,18));txt('ЗЕМЛЯ',405,515,28,{lw:0,col:INK});});
  cam0.f(()=>{
    const hy=lerp(930,560,up),lx=1150,sag=on?70+50*Math.exp(-(t-top)*4)*Math.cos((t-top)*14):0;
    // люстра
    at(lx,-60,1,sw,()=>{const y=260;ln(P(`M0 -400 V${y+sag}`),16);ln(P(`M0 -400 V${y+sag}`),6,'#ffd34d');});
    chr('prof',{x:470,y:950,s:1.12,look:[.8,t>lie+.1?-1:0],eye:t>lie?1.2:blink(t),brow:t>lie?-1:1.2,mouth:t>lie?'scream':'flat',arms:t<lie?[-95,-130,150,-215]:[-110,-140,140,-330],hr:t>lie?-.12:0,bend:[40,-20]});
    if(!on){c.fillStyle='rgba(30,8,50,.25)';c.fill(circ(lx,934,95*(1-up*.3),15));chr('hero',{x:lx,y:hy,s:1.02,shadow:0,look:[t<lie?-.7:0,t>lie?-.7:.1],eye:t>lie?1.25:blink(t),mouth:t>lie?'scream':'grin',teeth:'#b9d15a',talk:talk(t,'s2'),brow:t>lie?-1:.8,arms:t>lie?[-150,-390,150,-390]:[-130,-240+Math.sin(t*12)*12,130,-240-Math.sin(t*12)*12],legs:t>lie?[-46,-14+Math.sin(t*20)*16,46,-14-Math.sin(t*20)*16]:undefined});}
    else at(lx,-60,1,sw,()=>{chr('hero',{x:0,y:506+sag,s:.92,shadow:0,look:[-.5+Math.sin(t*2)*.3,.7],eye:blink(t),brow:-.6,mouth:'wavy',sweat:.6,arms:[-150,-105,95,-120],legs:[-74,-50,74,-50],hr:-.08,bend:[20,-30],prop:()=>at(120,-95,1,.12,()=>{sh(box(-34,-48,72,92,4),'#fff',{d:7,lw:5});txt('2+2=5',2,-10,22,{lw:0,col:'#e8304a'});for(let i=0;i<2;i++)ln(P(`M-20 ${14+i*14} h44`),4,'#9db')})})});
    at(lx,-60,1,sw,()=>{const y=398+sag;if(!on){ln(P(`M0 240 L-200 ${y} M0 240 L200 ${y}`),12);ln(P(`M0 240 L-200 ${y} M0 240 L200 ${y}`),5,'#ffd34d')}sh(P(`M-225 ${y} Q0 ${y+58} 225 ${y} L205 ${y+34} Q0 ${y+92} -205 ${y+34}Z`),'#e0a52c',{d:10});for(const x of[-190,-95,95,190]){const yy=y+(Math.abs(x)<100?28:0);c.fillStyle=rg(x,yy-34,4,80,'rgba(255,240,150,.75)','rgba(255,240,150,0)');c.fill(circ(x,yy-34,80));sh(P(`M${x-17} ${yy} Q${x-34} ${yy-46} ${x} ${yy-62} Q${x+34} ${yy-46} ${x+17} ${yy}Z`),'#fff6b0',{d:6,lw:5})}});
    // парты
    for(const [x,k] of[[300,0],[1450,1],[1760,2]]){const y=1080;sh(circ(x,y-120-(t>lie?14*Math.abs(Math.sin(t*7+k)):0),62),['#ffdcae','#c98a5c','#ffd2ab'][k],{d:12});sh(P(`M${x-64} ${y-120-(t>lie?14*Math.abs(Math.sin(t*7+k)):0)} q0 -72 64 -72 q64 0 64 72 q-64 -30 -128 0Z`),['#3a2a5c','#221a1a','#d99a2b'][k],{d:8});sh(box(x-130,y-60,260,40,6),'#d99a5b',{d:8})}
  });
  bub('Её съела собака!',700,190,t,st('s2'),lie+.35,{tx:260,ty:170,size:64});
  if(dog&&t<lie+1)bub('?!',1700,330,t,st('s2')+.65,lie+1,{tx:-120,ty:60,size:80});
}
function granny(t){const lie=st('g2'),cut=st('g3')-.12;
  if(t<cut){const go=en('g2')+.02,up=t<go?0:inn((t-go)/.45);if(t<lie-.75)cam0.set(960,560,1.03+.03*(t-st('g1')));else if(t<go)cam0.set(1200,640,1.5);else cam0.set(1060,540,1.1);
    c.fillStyle='#2b1040';c.fillRect(0,0,W,H);cam0.f(()=>{room('#e8b27c','#c98455','#a9683c','#96582f',{plank:1,ceil:'#d9a56c'});
      for(let i=0;i<8;i++){ln(P(`M250 ${225+i*72} H1670`),5,'rgba(80,30,40,.45)')}
      win(820,270,280,240,()=>{c.fillStyle='#5fbf57';c.fill(circ(140,270,220,90));cloud(90,70,.4)});
      sh(box(300,320,260,460,16),'#fff0dc',{d:20});sh(P('M350 700 V590 Q430 500 510 590 V700Z'),'#3a1f2b',{d:0});for(let i=0;i<4;i++)sh(P(`M${380+i*28} 700 q-14 -40 8 -${70+Math.sin(t*12+i)*16} q26 34 12 ${70+Math.sin(t*12+i)*16}Z`),i%2?'#ff9d2e':'#ffe14d',{d:4,lw:4});sh(box(285,300,290,34,8),'#e05a3a',{d:6});
      sh(box(1290,260,250,190,6),'#ffd34d',{d:8});sh(box(1310,280,210,150,3),'#8fd0ff',{d:6,lw:4});at(1415,420,.32,0,()=>{chr('gran',{x:0,y:220,shadow:0})});});
    cam0.f(()=>{chr('gran',{x:700,y:950,s:1.08,look:[.8,up?-.8:0],mouth:up?'scream':'smile',eye:up?1.2:blink(t),brow:up?-1:-.4,arms:[-100,-140,170,-185+Math.sin(t*6)*10],prop:a=>at(a[2],a[3],1,.5+Math.sin(t*6)*.1,()=>{ln(P('M0 0 L30 -110'),15);ln(P('M0 0 L30 -110'),7,'#c9ced9');sh(P('M4 -108 H62 Q58 -152 32 -152 Q6 -152 4 -108Z'),'#c9ced9',{d:5,lw:5})})});
      const sick=t>lie-.75&&t<go;
      chr('hero',{x:1260,y:950-up*1300,s:1.05,shadow:!up,tint:sick||up?'#bfe08a':undefined,look:[sick&&t<lie?0:-.7,sick&&t<lie?1:0],eye:up?1.25:sick?.85:blink(t),brow:-.8,mouth:up?'scream':sick?'wavy':'flat',talk:talk(t,'g2'),teeth:'#b9d15a',sweat:sick?1:0,arms:up?[-70,-20,70,-20]:[-85,-215,85,-215],sq:up?-.12:Math.sin(t*50)*.012*sick,prop:up?undefined:()=>{}});
      sh(P('M900 855 L1560 855 L1640 940 L840 940Z'),'#fff6e6',{d:10});for(let i=0;i<7;i++)sh(circ(885+i*118,944,40,20),'#e8304a',{d:5,lw:5});sh(box(840,934,800,26,6),'#c97b45',{d:5});
      at(1255,885,1.1,0,()=>{sh(P('M-24 -40 Q-44 -120 -6 -158 Q40 -120 30 -40Z'),'#8fb4dc',{d:9});sh(circ(-6,-112,14),'#fff',{d:2,lw:4});ln(P('M-12 -118 l12 12 M0 -118 l-12 12'),4);ln(P('M-24 -76 Q0 -92 24 -74'),5);sh(P('M-110 -48 Q-96 30 0 30 Q96 30 110 -48Z'),'#fff',{d:14});sh(circ(0,-48,110,22),'#9ec25a',{d:5});for(let i=0;i<4;i++){const q=(t*.8+i/4)%1;c.globalAlpha=1-q;c.fillStyle='#b9e07a';c.fill(circ(-60+i*40,-60-q*120,12+q*10));c.globalAlpha=1}});
      if(up)lines(t,1,'rgba(255,255,255,.5)',20);
    });
    bub('Очень вкусно!',660,240,t,lie,go+.3,{tx:260,ty:180,size:72});}
  else{const u=t-cut;cam0.set(960+pump(t,cut)*22,540-io(u/1.2)*170,1);sky('#1f8bff','#8fd8ff','#ffeec0');cam0.f(()=>{for(let i=0;i<6;i++)cloud((i*470+t*18)%2700-300,110+rnd(i+5)*260,.7+rnd(i)*.4);},.3);cam0.f(()=>{c.fillStyle='#8fd66b';c.fill(circ(400,900,900,190));c.fillStyle='#6fc25c';c.fill(circ(1700,920,900,210))},.5);
    cam0.f(()=>{ground('#7ed05a','#3d9a48',830);tree(330,900,1.15);tree(1690,890,1.2,'#58b84a');
      const hx=1000;
      // изба
      sh(poly([[1240,560],[1420,500],[1420,860],[1240,930]]),'#8a5530',{d:0});c.fillStyle='rgba(50,10,80,.3)';c.fill(poly([[1240,560],[1420,500],[1420,860],[1240,930]]));sh(box(640,560,600,370),'#c98446',{d:18});for(let i=0;i<6;i++)ln(P(`M640 ${612+i*60} H1240`),5,'rgba(70,25,30,.6)');
      for(const x of[740,1020]){sh(box(x,650,130,130,4),'#ffe98a',{d:8});ln(P(`M${x+65} 650 v130 M${x} 710 h130`),6);sh(box(x-46,644,40,142,4),'#4aa3df',{d:6});sh(box(x+136,644,40,142,4),'#4aa3df',{d:6})}
      if(u>.5){c.save();c.beginPath();c.rect(0,-400,1920,985);c.clip();chr('gran',{x:hx-10,y:640-back((u-.5)/.3)*70+70,s:.72,shadow:0,look:[.4,-1],mouth:'scream',brow:1.4,eye:1,arms:[-110,-330,140,-340+Math.sin(t*20)*40],prop:a=>at(a[2],a[3],1,.2+Math.sin(t*20)*.4,()=>{ln(P('M0 0 V-110'),15);ln(P('M0 0 V-110'),7,'#c9ced9');sh(P('M-28 -108 H28 Q26 -152 0 -152 Q-26 -152 -28 -108Z'),'#c9ced9',{d:5,lw:5})})});c.restore()}
      sh(poly([[940,300],[1140,240],[1480,520],[1290,590]]),'#b23a2e',{d:0});c.fillStyle='rgba(50,10,80,.33)';c.fill(poly([[940,300],[1140,240],[1480,520],[1290,590]]));
      sh(poly([[590,590],[850,378],[880,430],[920,395],[950,455],[1000,420],[1040,470],[1075,415],[1290,590]]),'#e05a3a',{d:18});for(let i=0;i<4;i++)ln(P(`M${680+i*20} ${560-i*0} q30 -16 60 0`),5,'rgba(70,15,30,.5)');
      for(let i=0;i<18;i++){const a=rnd(i)*6.28,v=300+rnd(i+4)*620,x=970+Math.cos(a)*v*u,y=400-Math.abs(Math.sin(a))*v*1.4*u+900*u*u;if(y<900)at(x,y,1,u*7*(rnd(i)-.5)*2,()=>sh(box(-34,-12,68,24,3),i%2?'#e05a3a':'#c98446',{d:5,lw:5}))}
      const hy=380-out(u/1.3)*250;for(let i=0;i<9;i++){const q=i/9;c.globalAlpha=(1-q)*.0+.75*cl(1-u*.9);c.fillStyle='#fff';c.fill(circ(970+Math.sin(i*3+t*4)*22,lerp(hy+30,440,q),30+q*26));c.globalAlpha=1}
      chr('hero',{x:970,y:hy+60+Math.sin(t*6)*6,s:.72,shadow:0,tint:'#bfe08a',look:[0,.9],eye:1.25,mouth:'scream',brow:-1,sweat:1,arms:[-140,-320+Math.sin(t*22)*20,140,-320-Math.sin(t*22)*20],legs:[-50,-8,50,-8],r:Math.sin(t*4)*.12});
    });boom('ТРАХ!',480,250,t,cut,.8,'#fff',100);
  }}
function fly(t){const a=st('c1'),L1=st('c2'),L2=st('c3'),L3=st('c4'),go=en('c4')+.15;
  const v=t<L1?t-a:(L1-a)+(t-L1)*2.4+(t>L2?(t-L2)*2.5:0);const dk=cl((t-L2)/2.4)*.45+io((t-go)/1.1)*.55;
  const mix=(p,q)=>{const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(p),B=h(q);return`rgb(${A.map((x,i)=>Math.round(lerp(x,B[i],dk))).join()})`};
  c.fillStyle=lg(0,0,0,H,mix('#1f7bf0','#060420'),mix('#6cc4ff','#120a45'),mix('#fff0c4','#3b2f9a'));c.fillRect(0,0,W,H);
  if(dk>.4)for(let i=0;i<90;i++){c.globalAlpha=(dk-.4)*1.6*rnd(i+2);c.fillStyle='#fff';c.fill(circ(rnd(i)*W,rnd(i+100)*H,1.5+rnd(i+7)*3))}c.globalAlpha=1;
  if(t<L1+.1){c.save();c.translate(0,v*90);cam(960,540,1,()=>{c.fillStyle='#7cc968';c.fill(circ(960,1330,1700,420));at(300,980,.35,0,()=>house(0,0,1,'#ffb39c','#c44536'));at(700,950,.3,0,()=>house(0,0,1,'#ffe08a','#3f7cc4'));at(1500,965,.36,0,()=>house(0,0,1,'#a9dcc8','#8a4fa8'));tree(1100,950,.3);tree(480,960,.3)});c.restore()}
  if(dk<.6)for(let i=0;i<9;i++){const p=.5+rnd(i)*.9,y=((i*260+v*420*p)%1700)-300;cloud(rnd(i+20)*2000-40,y,.6*p+.35,.95*(1-dk*1.3>0?1-dk*1.3:0))}
  // самолёт
  if(t>L2-.3&&t<L3+.9){const q=(t-L2+.3)/2.3;at(lerp(2500,-500,q),lerp(480,700,q)+Math.sin(t*3)*10,1.15,-.04,()=>{sh(P('M-420 0 Q-420 -80 -270 -86 L330 -86 L420 -210 L480 -210 L455 -50 Q440 30 330 40 L-280 60 Q-400 60 -420 0Z'),'#fff',{d:22});sh(P('M-60 10 L120 170 L200 170 L110 8Z'),'#ff5d5d',{d:12});ln(P('M-400 24 Q0 40 440 0'),12,'#2f7de0');for(let i=0;i<6;i++){const x=-230+i*92;sh(circ(x,-34,31),'#8fd8ff',{d:5,lw:6});c.save();c.clip(circ(x,-34,28));sh(circ(x,-20,23),['#ffdcae','#c98a5c','#ffd2ab'][i%3],{d:4,lw:4});c.fillStyle='#fff';c.fill(circ(x-8,-26,8));c.fill(circ(x+9,-26,8));c.fillStyle=INK;c.fill(circ(x-8,-30,4));c.fill(circ(x+9,-30,4));c.fill(circ(x,-10,5));c.restore()}})}
  if(t>L1-.2&&t<L2)for(let i=0;i<3;i++){const q=t-L1;at(200+i*160+q*160,300+i*90+q*260,1,Math.sin(t*3+i)*.1,()=>{const f=Math.sin(t*17+i)*36;sh(P(`M-10 -6 Q-50 ${-50-f} -100 ${-30-f} Q-60 0 -10 10Z`),'#fff',{d:5,lw:5});sh(P(`M10 -6 Q50 ${-50-f} 100 ${-30-f} Q60 0 10 10Z`),'#fff',{d:5,lw:5});sh(circ(0,0,30,24),'#fff',{d:6,lw:5});sh(poly([[-8,4],[8,4],[0,24]]),'#ffa62e',{d:2,lw:4});for(const e of[-1,1]){c.fillStyle=INK;c.fill(circ(e*11,-6,5))}})}
  lines(t,1,'rgba(255,255,255,.45)',t<L1?10:34,t<L1?1300:3000);
  const hop=[L1,L2,L3].reduce((s,x)=>s+(t>x?Math.exp(-(t-x)*3.2)*Math.min(1,(t-x)*12):0),0);
  const fear=t>en('c4')-.1,exit=inn((t-go)/.75);const idea=t<L1&&t>a+.9;
  const hy=940-hop*130-exit*1500+Math.sin(t*4)*12;const X=t<L1?960:1080;
  if(t>L1&&!fear){c.save();c.globalAlpha=.3;rays(X,hy-300,'#fff',t);c.restore()}
  if(t>L1){for(let i=0;i<12;i++){const q=i/12;c.globalAlpha=(1-q)*.9;c.fillStyle=q<.35?'#fff':'#ffd9a0';c.fill(circ(X+Math.sin(i*2+t*20)*14,hy+20+i*42,34+i*3))}c.globalAlpha=1}
  chr('hero',{x:X,y:hy,s:1.25,shadow:0,sq:-hop*.07,r:t<L1?Math.sin(t*2)*.1:Math.sin(t*9)*.03,look:[idea?.3:0,fear?1:idea?-.8:-.3],eye:fear?1.3:blink(t),brow:fear?-1.3:.6,mouth:fear?'scream':idea?'grin':t<a+.9?'flat':'grin',teeth:'#b9d15a',talk:talk(t,'c2','c3','c4'),sweat:fear?1:0,arms:fear?[-60,-300,60,-300]:t<L1?[-120,-180,idea?120:110,idea?-430:-180]:[-105,-130,90,-470],bend:t<L1||fear?undefined:[70,-20],legs:[-30,Math.sin(t*9)*8,30,-Math.sin(t*9)*8]});
  if(idea)at(1290,330,back((t-a-.9)/.25),Math.sin(t*4)*.08,()=>{c.fillStyle=rg(0,0,20,190,'rgba(255,240,120,.85)','rgba(255,240,120,0)');c.fill(circ(0,0,190));sh(P('M-34 70 Q-34 40 -58 10 Q-84 -80 0 -92 Q84 -80 58 10 Q34 40 34 70Z'),'#ffe95c',{d:14});sh(box(-32,68,64,38,8),'#b9bfd0',{d:6})});
  bub('Я миллионер!',520,250,t,L1,L2-.08,{tx:330,ty:140,size:84});bub('Я чемпион мира!',500,250,t,L2,L3-.08,{tx:330,ty:140,size:80});bub('Я совсем не\nбоюсь высоты!',470,250,t,L3,go+.2,{tx:350,ty:120,size:80});
  if(t>go+.55)c.fillStyle=`rgba(255,255,255,${io((t-go-.55)/.3)})`,c.fillRect(0,0,W,H);
}
function earth(x,y,r,t){c.fillStyle=rg(x,y,r*.95,r*1.18,'rgba(110,200,255,.75)','rgba(110,200,255,0)');c.fill(circ(x,y,r*1.2));const p=circ(x,y,r);c.fillStyle=rg(x-r*.4,y-r*.5,r*.1,r*1.3,'#7fdcff','#2b8cf0','#0f3a9e');c.fill(p);c.save();c.clip(p);c.translate(x,y);c.rotate(t*.03);for(let i=0;i<9;i++){const a=i*.72,d=r*(.45+rnd(i)*.45);c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d);c.rotate(rnd(i)*6);sh(P(`M-${r*.2} 0 Q-${r*.17} -${r*.17} 0 -${r*.12} Q${r*.22} -${r*.14} ${r*.2} ${r*.03} Q${r*.08} ${r*.17} -${r*.05} ${r*.09} Q-${r*.16} ${r*.12} -${r*.2} 0Z`),i%3?'#63c25a':'#e6cf7a',{d:10,lw:5});c.restore()}
  c.globalAlpha=.8;for(let i=0;i<10;i++){const a=i*.63+.3,d=r*(.55+rnd(i+30)*.4);c.save();c.rotate(a);c.fillStyle='#fff';c.fill(box(d,-r*.08,r*.05,r*.26,30));c.fill(box(d+r*.03,-r*.02,r*.05,r*.2,30));c.restore()}c.restore();c.globalAlpha=1;ln(p,8)}
function space(t){const a=st('o1')-.45,o3=st('o3'),tr=o3+1.75;
  if(t<o3)cam0.set(960,540,1.35-.33*io((t-a)/3.4),Math.sin(t*.4)*.02);else cam0.set(lerp(960,900,io((t-o3)*1.2)),lerp(540,440,io((t-o3)*1.2)),lerp(1.02,1.3,io((t-o3)*1.2)));
  c.fillStyle=lg(0,0,W,H,'#0a0530','#1c0f5e','#4a1e86');c.fillRect(0,0,W,H);
  cam0.f(()=>{c.fillStyle=rg(1500,250,20,700,'rgba(255,90,200,.35)','rgba(90,60,255,0)');c.fillRect(-600,-600,3200,2300);c.fillStyle=rg(300,700,20,700,'rgba(60,200,255,.25)','rgba(90,60,255,0)');c.fillRect(-600,-600,3200,2300);for(let i=0;i<230;i++){c.globalAlpha=.35+.65*Math.abs(Math.sin(t*1.5+i));c.fillStyle=i%7?'#fff':'#ffe98a';c.fill(circ(-300+rnd(i)*2600,-200+rnd(i+300)*1500,1.4+rnd(i+9)*3.4))}c.globalAlpha=1},.25);
  cam0.f(()=>{sh(circ(1560,260,120),'#e9e2d0',{d:28});for(const q of[[1520,230,24],[1600,300,30],[1575,205,14],[1500,310,15]])sh(circ(...q),'#c3b8ab',{d:6,lw:4});},.5);
  cam0.f(()=>earth(960,1750,1000,t),.7);
  if(t<o3)cam0.f(()=>{const q=(t-a)/5;at(lerp(-200,1700,q),lerp(330,190,q),.8,.3+t*.15,()=>{for(const e of[-1,1]){sh(box(e<0?-250:70,-46,180,92,4),'#3f6fe0',{d:9});for(let i=1;i<4;i++)ln(P(`M${(e<0?-250:70)+i*45} -46 v92`),4)}sh(box(-70,-56,140,112,14),'#d9dde8',{d:14});sh(P('M-40 -56 Q0 -110 40 -56Z'),'#fff',{d:7});c.fillStyle=Math.sin(t*8)>0?'#ff3d3d':'#701';c.fill(circ(40,30,10))})},.85);
  cam0.f(()=>{const sad=t<tr;const x=900,y=790+Math.sin(t*1.3)*18;chr('hero',{x,y,s:1.05,shadow:0,r:t<o3?Math.sin(t*.7)*.22-.1:0,frost:sad?1:0,tint:sad?'#b9e2ff':undefined,look:t<o3?[Math.sin(t*1.7),.1]:[0,sad?.5:-.2],eye:sad?blink(t)*.9:1.15,brow:-1,mouth:sad?(t<o3?'wavy':'sad'):'smile',arms:t<o3?[-60+Math.sin(t*50)*4,-200,60+Math.sin(t*50+1)*4,-200]:sad?[-100,-160,60,-290]:[-130,-250,130,-430],bend:[70,-70],legs:[-40,-6+Math.sin(t*2)*8,40,-6-Math.sin(t*2)*8]});
    for(let i=0;i<3;i++){const q=(t*.7+i/3)%1;if(sad){c.globalAlpha=(1-q)*.6;c.fillStyle='#dff6ff';c.fill(circ(x+70+q*120,y-370-q*50,12+q*26));c.globalAlpha=1}}});
  if(t>st('o2')-.1&&t<o3-.1)bub('Ау-у?..',1390,370,t,st('o2')-.1,o3-.15,{tx:-260,ty:120,size:62});
  if(t>tr)at(960,150,back((t-tr)/.25)*(1+Math.sin(t*6)*.015),-.02,()=>{txt('СКАЗАТЬ ПРАВДУ',0,0,140,{col:'#7dff6a'})});
}
function vase(){sh(P('M-70 90 L-84 10 L-50 30 L-30 -14 L0 26 L30 -6 L50 34 L82 8 L70 90Z'),'#4aa3df',{d:12});sh(poly([[-130,90],[-110,40],[-88,90]]),'#4aa3df',{d:5});sh(poly([[96,90],[130,52],[146,90]]),'#4aa3df',{d:5});for(let i=0;i<3;i++){ln(P(`M${-20+i*24} 10 q${-30+i*30} -50 ${-44+i*44} -80`),7,'#3d9a48');star(-64+i*68,-76,26,['#ff5d7a','#ffd34d','#c98aff'][i])}}
function cake(){sh(circ(0,84,140,24),'#fff',{d:8});sh(P('M-100 76 V-10 H20 Q0 20 30 34 Q10 56 34 76Z'),'#e79a5b',{d:12});sh(P('M-106 -4 Q-100 -50 0 -46 L24 -44 Q6 -24 26 -2 Q10 26 -10 6 Q-30 34 -52 6 Q-80 32 -106 -4Z'),'#ff9ac0',{d:8});sh(circ(-50,-62,18),'#e8304a',{d:5});for(let i=0;i<6;i++){c.fillStyle='#e79a5b';c.fill(circ(60+rnd(i)*60,70-rnd(i+3)*14,6))}}
function brush(){sh(box(-130,20,190,24,12),'#e8304a',{d:6,});sh(box(50,-14,84,36,6),'#fff',{d:5});sh(P('M-90 -90 h80 l-10 80 h-60z'),'#bfeaff',{d:8});ln(P('M-120 70 L130 -100'),20);ln(P('M-120 70 L130 -100'),10,'#ff3d2e')}
function fall(t){const a=st('f1'),b=st('f2'),d=st('f3'),land=st('e1')-.55,dk=1-cl((t-a)/2.6);
  if(t<land){const mix=(p,q)=>{const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(p),B=h(q);return`rgb(${A.map((x,i)=>Math.round(lerp(x,B[i],dk))).join()})`};
    c.fillStyle=lg(0,0,0,H,mix('#1f7bf0','#0a0530'),mix('#6cc4ff','#2a1470'),mix('#fff0c4','#ff7a4d'));c.fillRect(0,0,W,H);
    if(dk>.2)for(let i=0;i<80;i++){c.globalAlpha=dk*rnd(i);c.fillStyle='#fff';c.fill(box(rnd(i)*W,((rnd(i+100)*1300-(t-a)*2200)%1300+1300)%1300-100,3,40+rnd(i)*70))}c.globalAlpha=1;
    const g=cl((t-d-.2)/(land-d-.2));if(g>0){c.save();c.globalAlpha=cl(g*4);const z=.25+inn(g)*1.6;c.translate(960,lerp(1250,760,g));c.scale(z,z);c.fillStyle='#7cc968';c.fill(circ(0,500,2600,720));for(let i=0;i<9;i++)house(-1500+i*370,40+rnd(i)*160,.8,['#ffb39c','#ffe08a','#a9dcc8','#c7b7f2'][i%4],['#c44536','#3f7cc4','#8a4fa8'][i%3]);c.restore()}
    if(dk<.75)for(let i=0;i<8;i++){const p=.6+rnd(i),y=1500-((i*230+(t-a)*1500*p)%1900);cloud(rnd(i+20)*2000-40,y,.6*p+.3,cl(1-dk*1.2))}
    lines(t,-1,'rgba(255,255,255,.5)',46,3600);
    const jolt=[a,b,d].reduce((s,x)=>s+(t>x?Math.exp(-(t-x)*4):0),0);const X=1200+Math.sin(t*7)*18,Y=690+jolt*70+Math.sin(t*11)*10;
    const fl=cl(1.25-(t-a)/3);if(fl>0){for(let k=0;k<3;k++){const s=[1.35,1.05,.75][k];const p=new Path2D();p.moveTo(X-210*s,Y-150);for(let i=0;i<=8;i++){const u=i/8;p.lineTo(X+lerp(-210,210,u)*s,Y-(i%2?260:480+rnd(i+Math.floor(t*18))*330)*s*fl)}p.lineTo(X+210*s,Y-150);p.quadraticCurveTo(X,Y+250*s,X-210*s,Y-150);c.globalAlpha=fl;c.fillStyle=['#ff4a1f','#ff9d2e','#ffe95c'][k];c.fill(p);if(!k)ln(p,7);c.globalAlpha=1}}
    chr('hero',{x:X,y:Y+230,s:1.2,shadow:0,r:Math.PI+Math.sin(t*5)*.12,look:[0,-.7],eye:1.25,brow:-1,mouth:'scream',talk:talk(t,'f1','f2','f3'),teeth:'#b9d15a',arms:[-150,-330+Math.sin(t*26)*24,150,-330-Math.sin(t*26)*24],legs:[-50,-6+Math.sin(t*20)*14,50,-6-Math.sin(t*20)*14]});
    [[a,b,'Это я разбил вазу!',vase],[b,d,'И торт тоже\nсъел я!',cake],[d,d+1.75,'И зубы я\nне чистил!',brush]].forEach(([s,e,l,f],i)=>{bub(l,500,220,t,s,e-.06,{tx:330,ty:120,size:72});if(t>s+.12&&t<e)at(450,680,back((t-s-.12)/.22),-.06+Math.sin(t*4)*.03,()=>{sh(box(-215,-190,430,380,18),'#fff',{d:10});sh(box(-190,-165,380,300,8),['#ffe08a','#bfeaff','#ffc6d9'][i],{d:8,lw:5});c.save();c.translate(0,8);f();c.restore();txt('ПРАВДА',0,162,34,{lw:0,col:'#1fa67a'});})});
  }else yard(t)}
function yard(t){const land=st('e1')-.55,hug=st('e1')+.1,say=st('e2'),fl=en('e2')+.3,q=st('e3');
  const mv=t<fl?0:t<q+.1?out((t-fl)/1.2)*250+Math.sin((t-fl)*3)*8:250+inn((t-q)/3.2)*560+Math.sin((t-fl)*3)*8;const sk=pump(t,land)*26;
  if(t<say-.05)cam0.set(960+sk,540+sk*.6,1.04+.05*cl(t-hug));else if(t<fl)cam0.set(985,620,1.6);else if(t<q)cam0.set(970,lerp(560,470,io((t-fl))),1.12);else cam0.set(lerp(970,1330,io((t-q)*1.6)),470,1.1);
  street(t);
  cam0.f(()=>{house(330,890,1.5,'#ffe08a','#c44536',{door:'#3f7cc4'});tree(1720,900,1.3);tree(1490,850,.7,'#58b84a');for(let i=0;i<9;i++){const x=1010+i*70;if(i>3)sh(P(`M${x} 880 V790 l22 -24 l22 24 V880Z`),'#fff',{d:5,lw:5})}
    // воронка
    sh(circ(1060,965,250,46),'#6b4a3a',{d:10});c.fillStyle='#3a2430';c.fill(circ(1060,972,200,30));for(let i=0;i<8;i++){const an=Math.PI*i/7;sh(circ(1060+Math.cos(an)*250,962+Math.sin(an)*40,24+rnd(i)*14,18+rnd(i)*8),'#8a6248',{d:6,lw:5})}
    const u=t-land,together=t>hug+.15;
    const hx=1085,fx=together?hx-0:hx;
    if(t<hug-.12){chr('hero',{x:hx,y:985,s:1.0,sq:.3*Math.exp(-u*6),look:[-.6,0],eye:u<.35?-1:1,mouth:'wavy',brow:-1,bump:cl(u*4),arms:[-110,-110,110,-110]});stars(hx,540,t);chr('mom',{x:lerp(300,760,io(u/.4)),y:985,s:1.08,look:[1,0],mouth:'scream',brow:-1,arms:[-60,-240,150,-230],legs:[-40+Math.sin(t*24)*40,0,40-Math.sin(t*24)*40,0]});
      for(let i=0;i<16;i++){const an=Math.PI*(i/15);c.globalAlpha=cl(1-u*1.6);c.fillStyle=i%2?'#e8d3b5':'#fff';c.fill(circ(1060+Math.cos(an)*(120+u*900),960-Math.sin(an)*(60+u*420),70*(1-u*.4)));c.globalAlpha=1}}
    else{const sus=t>say-.1,gone=t>fl;const mx=905;
      const mom=()=>chr('mom',{x:mx,y:985-mv,s:1.08,shadow:!gone,r:gone?Math.sin((t-fl)*2.2)*.07:0,look:gone?[.5,t<q?.9:-.3+Math.sin(t*3)*.5]:sus?[.9,-.1]:[.6,.3],eye:gone?(t<q?1.25:blink(t)):sus?.8:-1,brow:gone?-1:sus?1.5:-.4,mouth:gone?(t<q?'flat':'wavy'):sus?'grin':'smile',talk:talk(t,'e2'),sweat:gone?1:0,arms:gone?[-150,-260+Math.sin(t*16)*24,150,-260-Math.sin(t*16)*24]:[-92,-130,190,-200],legs:gone?[-34,Math.sin(t*9)*12,34,-Math.sin(t*9)*12]:undefined});
      const hero=()=>chr('hero',{x:hx+(gone?io((t-fl)*3)*110:0),y:985,s:1.0,bump:1,look:gone?[-.75,-1]:sus?[-.6,-.2]:[-.4,0],eye:gone?1.25:sus?blink(t):-1,brow:gone?-1:sus?-.8:-.5,mouth:gone?(t<q?'scream':'grin'):sus?'flat':'smile',teeth:'#b9d15a',hr:gone?-.2:0,arms:gone?(t<q?[-60,-300,60,-300]:[-150,-420,95,-130]):[-150,-190,90,-130]});
      if(gone){c.fillStyle='rgba(30,8,50,.22)';c.fill(circ(mx,989,cl(1-mv/900)*100,14))}hero();mom();
      if(!gone){for(let i=0;i<4;i++){const k=((t-hug)*.6+i/4)%1;at(1000+Math.sin(i*2+t)*110,500-k*220,(.5+rnd(i)*.4)*(1-k*.4),Math.sin(t*3+i)*.2,()=>{c.globalAlpha=t<say?1-k:0;sh(P('M0 40 C-70 -10 -44 -60 0 -26 C44 -60 70 -10 0 40Z'),'#ff5d7a',{d:9});c.globalAlpha=1})}}}
  });
  boom('ШМЯК!',1330,330,t,land,.6);
  bub('Я совсем\nне сержусь.',470,230,t,say-.05,fl+.25,{tx:230,ty:140,size:70});
  [['А КАК','#fff',0],['ВЫСОКО','#7dff6a',.3],['УЛЕТЕЛ','#ffe42e',.65],['БЫ ТЫ?','#ffe42e',.95]].forEach(([w,col,d],n)=>{const k=t-q-.35-d;if(k>0)at(1390,190+n*160,back(k/.25)*(1+Math.sin(t*6+n)*.012),-.03,()=>txt(w,0,0,n==1?170:150,{col}))});
  if(t>q+1.7)at(1400,880,back((t-q-1.7)/.3),.03+Math.sin(t*5)*.02,()=>{sh(box(-290,-62,580,124,34),'#e8304a',{d:14});txt('Пиши в комментах!',0,0,54,{lw:0})});
}
// ---------- высотомер и субтитры ----------
function meter(t){const L=[[st('k3')+.05,1,'м'],[st('s2')+.75,3,'м'],[en('g2')+.02,15,'м'],[st('c2'),1000,'м'],[st('c3'),10000,'м'],[en('c4')+.15,400,'км'],[st('f1')+.1,200,'км'],[st('f2')+.1,9000,'м'],[st('f3')+.1,500,'м'],[st('e1')-.55,0,'м'],[en('e2')+.3,1,'м']];
  if(t<st('k1')||t>st('e3')-.1||(t>st('o3')+1.7&&t<st('f1')-.15))return;let i=-1;L.forEach((l,j)=>{if(t>=l[0])i=j});let v=0,u='м',k=9,up=1;if(i>=0){const p=i?L[i-1]:[0,0,'м'];k=t-L[i][0];u=L[i][2];const from=p[2]==u?p[1]:(u=='км'?0:9900);v=Math.round(lerp(from,L[i][1],out(k/.5)));up=!(i>5&&i<10)}
  const s=1+.28*Math.exp(-k*5)*Math.min(1,k*14);at(1640,112,s,0,()=>{sh(box(-230,-66,460,132,30),k<.6?(up?'#ff5a3d':'#2fbf71'):'#2a1650',{d:12});txt('ВЫСОТА',-205,-34,28,{al:'left',lw:0,col:'#ffe42e'});txt(v.toLocaleString('ru-RU').replace(/\u00a0/g,' ')+' '+u,-205,20,66,{al:'left',lw:0});at(180,2,up?1:[1,-1],0,()=>sh(poly([[0,-42],[34,0],[14,0],[14,38],[-14,38],[-14,0],[-34,0]]),'#ffe42e',{d:6,lw:6}))})}
function subs(t){const l=TL.lines.find(l=>l.who=='N'&&t>=l.s-.05&&t<l.e+.15);if(!l||l.id=='e3'||(l.id=='hook'&&0))return;const w=l.text.split(' ');const ch=[];let cur=[],n=0;w.forEach((x,i)=>{cur.push([x,i]);n+=x.length+1;if(n>20||/[.:?!]$/.test(x)){ch.push(cur);cur=[];n=0}});if(cur.length)ch.push(cur);
  const tot=w.reduce((s,x)=>s+x.length+2,0);let acc=0;const ts=w.map(x=>{const r=l.s+(l.e-l.s)*acc/tot;acc+=x.length+2;return r});
  let g=ch[0];ch.forEach(q=>{if(t>=ts[q[0][1]]-.04)g=q});const t0=ts[g[0][1]];const size=78;c.font=`900 ${size}px Rubik`;const ws=g.map(q=>c.measureText(q[0].toUpperCase()).width),sp=24,T=ws.reduce((a,b)=>a+b+sp,-sp);
  at(960,985,(.86+.14*back((t-t0+.04)/.16))*Math.min(1,1760/T),0,()=>{let x=-T/2;g.forEach((q,i)=>{const on=t>=ts[q[1]]&&(t<(ts[q[1]+1]??9e9));txt(q[0].toUpperCase(),x,0,size,{al:'left',col:on?'#ffe42e':'#fff',lw:22});x+=ws[i]+sp})})}
let grain;function post(t){if(!grain){grain=document.createElement('canvas');grain.width=W+200;grain.height=H+200;const q=grain.getContext('2d'),d=q.createImageData(W+200,H+200);let s=7;for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;const v=s%256;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=16}q.putImageData(d,0,0)}
  c.fillStyle=rg(960,520,620,1250,'rgba(40,0,70,0)','rgba(40,0,70,.38)');c.fillRect(0,0,W,H);const k=Math.floor(t*12);c.drawImage(grain,-Math.floor(rnd(k)*200),-Math.floor(rnd(k+9)*200))}
function draw(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  const cuts=[[0,hook],[st('k1')-.2,kitchen],[st('s1')-.2,klass],[st('g1')-.2,granny],[st('c1')-.2,fly],[st('o1')-.45,space],[st('f1')-.15,fall]];
  let i=0;cuts.forEach((q,j)=>{if(t>=q[0])i=j});c.save();cuts[i][1](t);c.restore();
  post(t);meter(t);subs(t);
  const f=t-cuts[i][0];if(i&&f<.13){c.fillStyle=`rgba(255,255,255,${.8*(1-f/.13)})`;c.fillRect(0,0,W,H)}
  const e=TL.dur-t;if(e<.3){c.fillStyle=`rgba(20,5,40,${1-e/.3})`;c.fillRect(0,0,W,H)}}
async function boot(tl){TL=tl;tl.lines.forEach(l=>Ls[l.id]=l);await Promise.all(['900 40px Rubik','700 40px Balsamiq'].map(f=>document.fonts.load(f,'Привет abc 123')));return tl.dur}
