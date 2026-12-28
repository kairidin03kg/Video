# the hero, cut along his own black outline
import numpy as np,cv2
from PIL import Image
A=np.asarray(Image.open('w/A4.png').convert('RGB'));H,W=A.shape[:2]
iso=np.zeros((H,W),np.float32);h=Image.open('w/hero.png').split()[3];iso[0:h.size[1],1480:1480+h.size[0]]=np.asarray(h,np.float32)/255
iso=np.clip((iso-.35)/.4,0,1)
from scipy.interpolate import splprep,splev
def poly(p,smooth=False):
    p=np.array(p,float)
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round(p*4*8).astype(np.int32)],255,cv2.LINE_AA,3);return m.astype(np.float32)/255
def curve(p):
    p=np.array(p,float);t,_=splprep(p.T,s=len(p)*.25,k=3);return np.array(splev(np.linspace(0,1,200),t)).T.tolist()
leaf=curve([(499,28),(504,21),(515,16),(533,13),(550,15),(565,23),(577,35),(584,46)])+curve([(584,46),(590,35),(600,25),(615,15),(635,7),(655,8),(670,13),(678,19)])+curve([(678,19),(676,32),(665,47),(650,59),(630,69),(612,72),(594,70)])+[(594,86),(575,86),(577,71)]+curve([(577,71),(560,74),(545,73),(527,65),(512,52),(503,40),(499,28)])
head=curve([(576,81.5),(600,81.5),(620,84),(640,90),(656,99),(669,111),(681,128),(691,148),(696.5,168),(698.6,186),(697,203),(692,219),(684,232),(674,244),(660,257)])
arm=curve([(716,271),(735,275),(750,283),(761,295),(768,310),(772,328),(772,348)])+curve([(772,348),(781,362),(788,379),(791,396),(792,412),(796,431),(800,450),(800,463),(796,475),(785,490),(768,505),(750,518),(738,529),(723,542),(712,553),(706,562)])
body=head+[(665,259.5),(671,261.5),(676.4,256),(678.6,256.6),(679,262),(676,268),(692,268),(705,265),(712,263),(716,266)]+arm+[(370,562),(404,440),(404,262),(455,232),(456,190)]+curve([(459,172),(465,152),(474,134),(487,118),(502,104),(518,93.5),(536,86.5),(555,82.5),(576,81.5)])
B=np.maximum(poly(leaf),poly(body))
right=np.zeros((H,W),np.float32);right[:,584*4:]=1
# left of the head the network's edge is right, on the truck the drawn line is
m=np.where(right>0,B,np.minimum(B,np.maximum(iso,poly(leaf))))
m=cv2.GaussianBlur(m,(0,0),1.2)
k=(m>.5).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(k);b=1+st[1:,4].argmax();m*=cv2.dilate((l==b).astype(np.uint8),np.ones((9,9)))
o=np.dstack([A,(m.clip(0,1)*255).astype(np.uint8)])[:,1480:3240];Image.fromarray(o).save('w/heroc.png')
g=Image.open('w/girl.png').convert('RGBA');a=np.asarray(g).copy();al=a[...,3].astype(np.float32)/255
al=np.clip((al-.35)/.4,0,1)
# he looks at the viewer
def pm(p,sh):
    q=np.zeros(sh,np.uint8);cv2.fillPoly(q,[np.round(np.array(p,float)*32).astype(np.int32)],255,cv2.LINE_AA,3);return q.astype(np.float32)/255
X=A.astype(np.float32).copy()
for inn,(l0,l1),(cx,cy),r in (([(574,174.6),(577,181),(583,187),(590,192),(597,195),(605,196),(614,195.3),(623,192.6),(632,187.4),(639,180),(643,172),(644,162.4)],((574,174.4),(644,162)),(610,171),15.5),
                       ([(486.5,193.6),(488.5,200),(493,206),(500,210.6),(508,212.8),(516,212.4),(525,209.6),(533,204.6),(538.6,198),(541.8,190),(542.6,179.6)],((486,193.6),(543,179.2)),(514,189.5),15)):
    pts=curve(inn);I=pm(pts,(H,W))[...,None];X=X*(1-I)+255*I
    s=pm([l0,l1,(l1[0],l1[1]+4.4),(l0[0]+1,l0[1]+4.4)],(H,W))[...,None]*I;s=cv2.GaussianBlur(s,(0,0),2)[...,None]*I;X=X*(1-s)+np.array([205,200,250],np.float32)*s
    c=np.zeros((H,W),np.uint8);cv2.circle(c,(int(cx*32),int(cy*32)),int(r*32),255,-1,cv2.LINE_AA,3);c=(c/255.)[...,None]*I;X=X*(1-c)
    c=np.zeros((H,W),np.uint8);cv2.circle(c,(int((cx-4.6)*32),int((cy+4)*32)),int(2.6*32),255,-1,cv2.LINE_AA,3);c=(c/255.)[...,None]*I;X=X*(1-c)+255*c
Image.fromarray(np.dstack([X.clip(0,255).astype(np.uint8),(m.clip(0,1)*255).astype(np.uint8)])[:,1480:3240]).save('w/heroc.png')
# the girl: her leaves whole, the lamp behind her hair away
q=pm(curve([(122,24),(122,16),(126,12.3),(131,13),(137,19),(140,27),(140.5,30)])+curve([(142,28),(150,22),(160,20.6),(166,25),(164,31),(157,36.4),(148,37.4),(143,36)])+[(141,41),(133,40),(134,32.6),(127,30.4)],a.shape[:2])
z=pm([(40,64),(56.5,66),(60.6,70),(62,78),(65,85.5),(68,90),(66,99),(40,99)],a.shape[:2]);al=np.maximum(al*(1-z),q)
k=(al>.5).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(k);b=1+st[1:,4].argmax();al*=cv2.dilate((l==b).astype(np.uint8),np.ones((9,9)))
a[...,3]=(al*255).astype(np.uint8);Image.fromarray(a).save('w/girlc.png')
# the metal crushed around his back, with the spider web
P=[(735,262),(764,226),(792,240),(806,212),(822,240),(856,228),(850,258),(890,262),(866,292),(902,312),(872,338),(908,362),(866,376),(850,400),(862,424),(832,430),(836,452),(800,458),(770,440)]
c=pm(P,(H,W));Image.fromarray(np.dstack([A,(c*255).astype(np.uint8)])[:,720*4:920*4]).save('w/crush.png')
import json;json.dump(P,open('w/P.json','w'))
