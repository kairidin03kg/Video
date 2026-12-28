import numpy as np,cv2,sys
from PIL import Image,ImageFilter
W,H=2160,1216
bg=np.asarray(Image.open('w/bg.png').convert('RGB'),np.float32)/255
bg=bg.copy();bg[:40,300:1130]=bg[40:41,300:1130];bg[:14]=bg[14:15];bg[:,:12]=bg[:,12:13]
x=np.arange(W)[None,:,None];t=np.clip((1010-x)/150,0,1);t=t*t*(3-2*t)
bg=bg*(1-t)+cv2.GaussianBlur(bg,(0,0),6)*t
def place(F,im,s,ox,oy,glow=(1,.80,.35),g=.85,gs=9,sh=0):
    im=im.resize((round(im.size[0]*s),round(im.size[1]*s)),Image.LANCZOS);a=np.asarray(im,np.float32)/255
    c=np.zeros((H,W,4),np.float32);y0,x0=max(oy,0),max(ox,0);y1,x1=min(oy+a.shape[0],H),min(ox+a.shape[1],W);c[y0:y1,x0:x1]=a[y0-oy:y1-oy,x0-ox:x1-ox]
    m=c[...,3:]
    if sh: 
        r=np.roll(m[...,0],(26,30),(0,1));r[:26]=0;r[:,:30]=0;q=cv2.GaussianBlur(r,(0,0),26)[...,None];F=F*(1-q*sh)
    if g:
        q=np.clip(cv2.GaussianBlur(cv2.dilate(m[...,0],np.ones((9,9))),(0,0),gs)*1.5,0,1)[...,None]*g;F=F*(1-q)+(1-(1-F)*(1-np.array(glow,np.float32)))*q
    return F*(1-m)+c[...,:3]*m
if __name__=='__main__':
    F=bg
    g=Image.open('w/girl.png');F=place(F,g,.40,30,585)
    S=1.95/4;F=place(F,Image.open('w/heroc.png'),S,round(-268+370*1.95),H-round(561*1.95),sh=.55)
    Image.fromarray((F.clip(0,1)*255).astype(np.uint8)).save('w/c1.png')
