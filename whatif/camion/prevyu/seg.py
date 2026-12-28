import onnxruntime as o,numpy as np
from PIL import Image
s=o.InferenceSession('mod/isnet.onnx',providers=['CPUExecutionProvider'])
def seg(im):
    im=im.convert('RGB');W,H=im.size;k=1024/max(W,H);w,h=int(W*k),int(H*k);a=np.zeros((1024,1024,3),np.float32);x,y=(1024-w)//2,(1024-h)//2
    a[y:y+h,x:x+w]=np.asarray(im.resize((w,h),Image.LANCZOS),np.float32)/255
    m=s.run(None,{'img':a.transpose(2,0,1)[None]})[0][0,0][y:y+h,x:x+w]
    return Image.fromarray((m.clip(0,1)*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)
A=Image.open('w/A4.png') if __import__('os').path.exists('w/A4.png') else Image.open('w/A.png');k=A.size[0]//996
B=Image.open('w/B4.png')
C={'hero':(A,[v*k for v in (370,0,830,561)]),'girl':(B,[v*4 for v in (15,255,285,595)]),'fig':(B,[v*4 for v in (245,165,640,585)])}
sh=Image.new('RGB',(2100,900),(255,0,255));x=0
for n,(im,b) in C.items():
    c=im.crop(b);m=seg(c);c.putalpha(m);c.save(f'w/{n}.png');t=c.resize((int(c.size[0]*880/c.size[1]),880));sh.paste(t,(x,0),t);x+=t.size[0]+10;print(n,c.size,k)
sh.save('w/seg.jpg',quality=88)
