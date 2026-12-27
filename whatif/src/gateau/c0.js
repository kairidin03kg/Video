// a look at the people and the places
import {w,W,U,P,PR,SH,shot,LUM,way,add,sub,mul,euler,hand,PI,A,S_,prop} from '../jumeau/kit.js'; import {br} from './kit.js';
const c=(p,t,m=40)=>()=>[p,t,m,0];
SH('zi',1,null,'froid',{cam:c([.5,1.2,3.6],[0,.95,0],38),go(t){P('zi',{...br(t),p:[-.6,0,0],yaw:.1},'calm');P('g1',{...br(t+3),p:[.6,0,-.3],yaw:-.2},'dur')}});
SH('titan',2,null,'froid',{cam:c([1.4,1.2,6.6],[0,1.75,0],34),go(t){P('titan',{...br(t),yaw:.25,lL:[.12,0,0,.12],lR:[-.1,0,0,.12],lean:.12})}});
SH('titanD',3,null,'froid',{cam:c([-1.2,3.4,2.2],[0,3.1,0],36),go(t){P('titan',{...br(t),yaw:-.35})}});
SH('gardes',4,null,'froid',{cam:c([0,1.25,3.9],[0,.98,0],40),go(t){P('g1',{...br(t),p:[-.9,0,0],yaw:.2},'dur');P('g2',{...br(t),yaw:0},'choc');P('g3',{...br(t),p:[.9,0,0],yaw:-.2},'effort')}});
SH('tetes',5,null,'froid',{cam:c([0,1.62,1.55],[0,1.60,0],36),go(t){P('g1',{...br(t),p:[-.42,0,0],yaw:.2},'dur');P('g2',{...br(t),yaw:0,p:[0,.06,0]},'choc');P('g3',{...br(t),p:[.42,0,0],yaw:-.2},'effort')}});
SH('fille',6,null,'chaud',{cam:c([.3,.95,2.3],[0,.62,0],40),go(t){P('fille',{...br(t),yaw:.1},'sourire')}});
SH('filleT',7,null,'chaud',{cam:c([.12,1.10,.85],[0,1.04,0],40),go(t){P('fille',{...br(t),yaw:.1},'doux')}});
SH('halle',8,'halle','froid',{cam:c([.4,1.5,8],[0,2.4,-8],26),go(t){P('zi',{...br(t)},'calm')}});
SH('couloir',9,'couloir','froid',{cam:c([.5,1.5,30],[0,1.7,44],26),go(t){P('zi',{...br(t),p:[-.5,0,36],yaw:PI},'calm')}});
SH('rotonde',10,'rotonde','rouge',{cam:c([.4,1.0,-19],[0,5.2,0],20),go(t){P('zi',{...br(t),p:[0,0,-15]},'calm')}});
SH('chambre',11,'chambre','chaud',{cam:c([-.1,1.55,-.3],[.2,.95,-3.2],24),go(t){PR('ca',S_.chaiseA,[.35,0,-2.75],null,1);PR('cb',S_.chaiseB,[.35,0,-1.25],euler(PI),1);P('fille',{...br(t),p:[1.6,0,-3]},'doux')}});
SH('gateau',12,null,'chaud',{cam:c([.10,.42,.62],[0,.12,0],50),go(t){PR('gt',S_.gateau,[0,0,0],null,1);const f=prop('fl',S_.flamme,0);f.mat.uniforms.T.value=t;w.bill.push([f,[0,.245,0],[.030,.042],0]);LUM('f',[0,.24,0],.22,'#ffb860',.7)}});
SH('porteE',13,'couloirP','nuitB',{cam:c([.3,1.4,66.5],[0,1.2,70],34),go(t){PR('pe',S_.porteE,[-.58,0,70],null,1)}});
SH('porteR',14,'couloir','alerte',{cam:c([.5,1.8,65],[0,2.0,70],30),go(t){PR('pr',S_.porteR2,[0,2.05,70.2],euler(PI),1)}});
SH('ogive',15,null,'ralenti',{cam:c([1.6,.8,2.0],[0,0,0],50),go(t){PR('og',S_.ogive,[0,0,0],euler(.9),1);PR('fu',S_.fusil,[1.0,-.5,0],euler(1.2),1);PR('hl',S_.horloge,[-1.1,0,0],euler(.4),1.5)}});
