import rig, math
defs=[rig.DEFS]; body=['<rect width="1920" height="1080" fill="#efe4d0"/>']
items=[("zero","smug",dict()),("zero","shocked",dict(armL=40,armR=40)),("vance","furious",dict(armR=150,propR=rig.PHONE,talk=3)),
("attendant","worried",dict(armR=90)),("pip","laughing",dict(tilt=-8)),("rosa","kind",dict()),("zero","determined",dict(armR=70,propR=rig.MEGAPHONE)),("zero","happy",dict(walk=0.8))]
for n,(k,emo,kw) in enumerate(items):
    d,g=rig.figure(rig.CHAR[k], 140+n*230, 900, 70, emo=emo, **kw); defs.append(d); body.append(g)
d,g=rig.head_only(rig.CROWD[3],300,200,60,"scared"); defs.append(d); body.append(g)
d,g=rig.figure(rig.CHAR["zero"],1700,500,50,emo="smug",armR=-35,propR=rig.SAFETY_CARD); defs.append(d); body.append(g)
d,g=rig.figure(rig.CHAR["zero"],1500,500,50,emo="happy",head_extra=rig.SUNGLASSES,armR=60,propR=rig.COCONUT); defs.append(d); body.append(g)
import os; os.makedirs('/tmp/claude-0/s/274430776234/scratchpad/t',exist_ok=True)
open('/tmp/claude-0/s/274430776234/scratchpad/t/00000.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs>{"".join(defs)}</defs>{"".join(body)}</svg>')
