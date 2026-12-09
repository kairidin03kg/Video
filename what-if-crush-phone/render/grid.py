import sys
from PIL import Image
ks=sys.argv[2:]; out=sys.argv[1]
ims=[Image.open(f'out/still_{k}.png').resize((960,540)) for k in ks]
rows=(len(ims)+1)//2
g=Image.new('RGB',(1920,540*rows))
for i,im in enumerate(ims): g.paste(im,((i%2)*960,(i//2)*540))
g.save(out)
