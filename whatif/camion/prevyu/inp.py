import onnxruntime as o,numpy as np,cv2
from PIL import Image,ImageDraw
B=Image.open('w/B4.png').resize((2160,1216),Image.LANCZOS)   # 2 px for 1
m=Image.new('L',(1080,608),0);d=ImageDraw.Draw(m)
g=Image.open('w/girl.png').split()[3].resize((270,340));f=Image.open('w/fig.png').split()[3].resize((395,420))
m.paste(g,(15,255));f2=Image.new('L',m.size,0);f2.paste(f,(245,165));f2=np.asarray(f2)>60
M=(np.asarray(m)>60)|f2
P=Image.new('L',m.size,0);d=ImageDraw.Draw(P)
d.ellipse((312,212,440,322),fill=255);d.ellipse((312,170,420,225),fill=255)              # head, sprout
d.ellipse((130,262,185,300),fill=255)
d.polygon([(436,285),(560,298),(618,296),(618,346),(560,345),(440,345)],fill=255)       # arm, hand
d.polygon([(195,545),(260,535),(560,535),(680,548),(665,592),(520,606),(300,602),(190,575)],fill=255) # cracks, shadow
d.polygon([(10,560),(60,510),(215,500),(225,575),(120,590),(20,585)],fill=255)
M=(M|(np.asarray(P)>0)).astype(np.uint8)
pole=np.zeros_like(M);cv2.line(pole,(484,34),(443,300),1,16);  # the pole keeps its own pixels where nothing hides it
M=cv2.dilate(M,np.ones((11,11),np.uint8))
keep=pole.copy();keep[:, :]=0
x0,y0,x1,y1=0,100,700,608
s=o.InferenceSession('mod/lama.onnx',providers=['CPUExecutionProvider'])
b=np.asarray(B.resize((1080,608),Image.LANCZOS),np.float32)/255
c=cv2.resize(b[y0:y1,x0:x1],(512,512),interpolation=cv2.INTER_AREA);mm=(cv2.resize(M[y0:y1,x0:x1].astype(np.float32),(512,512))>.02).astype(np.float32)
r=s.run(None,{'image':c.transpose(2,0,1)[None],'mask':mm[None,None]})[0][0].transpose(1,2,0)
if r.max()>2:r=r/255
r=cv2.resize(r,((x1-x0)*2,(y1-y0)*2),interpolation=cv2.INTER_CUBIC)
F=np.asarray(B,np.float32)/255;F=F.copy();a=cv2.GaussianBlur(cv2.resize(M.astype(np.float32),(2160,1216)),(0,0),3)[...,None]
R=F.copy();R[y0*2:y1*2,x0*2:x1*2]=r;F=F*(1-a)+R*a
Image.fromarray((F.clip(0,1)*255).astype(np.uint8)).save('w/bg.png');Image.fromarray(M*255).save('w/mask.png')
