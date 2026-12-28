from comp import *
import json
S=1.95/4;OX=-268;OY=H-round(561*1.95)
P=np.array(json.load(open('w/P.json')),float)*1.95+[OX,OY]
F=bg.copy()
# dark of the pressed metal, then the metal, then its edge
F=place(F,Image.open('w/crush.png'),S,round(OX+720*1.95),OY,g=0)
e=np.zeros((H,W),np.uint8);cv2.polylines(e,[np.round(P[2:]*8).astype(np.int32)],False,255,8,cv2.LINE_AA,3);F*=1-(e/255.)[...,None]
rng=np.random.RandomState(4)
C=np.array([1235,760.])
for p in P[1:-1]:                                      # folds that run out into the sheet
    d=p-C;L=np.hypot(*d);d/=L;n=np.array([-d[1],d[0]]);ln=rng.uniform(26,62);t=p+d*ln
    if p[1]>960 or (p+d*ln)[1]<520:continue
    for w,col,o in ((15,(.02,.09,.12),0),(5,(.55,.82,.90),7)):
        q=np.array([p+n*w*.5+n*o,p-n*w*.5+n*o,t]);k=np.zeros((H,W),np.uint8);cv2.fillPoly(k,[np.round(q*8).astype(np.int32)],255,cv2.LINE_AA,3);k=(k/255.)[...,None]*.9;F=F*(1-k)+np.array(col)*k
# the girl's shadow on the ground
k=np.zeros((H,W),np.float32);cv2.ellipse(k,(100,1104),(84,14),0,0,360,1,-1);cv2.ellipse(k,(272,1092),(56,11),0,0,360,1,-1);F*=1-cv2.GaussianBlur(k,(0,0),7)[...,None]*.6
F=place(F,Image.open('w/girlc.png'),.42,18,556,glow=(1,.72,.28),g=.8,gs=6)
F=place(F,Image.open('w/heroc.png'),S,round(OX+370*1.95),OY,glow=(1,.66,.22),g=.85,gs=7,sh=.6)
O=Image.fromarray((F.clip(0,1)*255+.5).astype(np.uint8)).crop((8,8,W-6,8+round((W-14)*9/16)))
O.save('w/c2.png');O.resize((1920,1080),Image.LANCZOS).save('w/final.png')
import glob
T=[O]+[Image.open(f'../prev/m/{v}.jpg').convert('RGB') for v in ('n8fCfVWylTs','5pG9DigbI7o','P9yzb1hOcPo')]
c=Image.new('RGB',(1500,1050),'black')
for i,t in enumerate(T):c.paste(t.resize((744,418),Image.LANCZOS),(i%2*750,i//2*422));c.paste(t.resize((336,189),Image.LANCZOS),(i*350,850))
c.save('w/cmp.jpg',quality=92)
