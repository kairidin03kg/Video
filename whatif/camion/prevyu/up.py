import onnxruntime as o,numpy as np,sys,time
from PIL import Image
s=o.InferenceSession('mod/esr.onnx',providers=['CPUExecutionProvider']);i=s.get_inputs()[0];print(i.shape,i.type,[x.shape for x in s.get_outputs()],flush=True)
n=sys.argv[1];a=np.asarray(Image.open(f'w/{n}.png').convert('RGB'),np.float32)/255;H,W=a.shape[:2];T=192;P=12;out=np.zeros((H*4,W*4,3),np.float32);t=time.time()
p=np.pad(a,((P,P+T),(P,P+T),(0,0)),'reflect')
fx=isinstance(i.shape[2],int) and i.shape[2]
for y in range(0,H,T):
    for x in range(0,W,T):
        c=p[y:y+T+2*P,x:x+T+2*P].transpose(2,0,1)[None]
        r=s.run(None,{i.name:c})[0][0].transpose(1,2,0)[P*4:-P*4,P*4:-P*4]
        h=min(T,H-y)*4;w=min(T,W-x)*4;out[y*4:y*4+h,x*4:x*4+w]=r[:h,:w]
    print(y,round(time.time()-t),flush=True)
Image.fromarray((out.clip(0,1)*255+.5).astype(np.uint8)).save(f'w/{n}4.png')
