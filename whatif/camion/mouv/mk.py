# python3 -I mk.py dir : dir/glb/*.glb (recordings of living people, see get.sh) -> src/camion/clips.js
# Every clip is one piece of one person's real movement, kept whole: hips, chest, head, feet, knees, hands, twenty times a second.
import sys,os,base64,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'../../gateau/mouv'))
from ret import ret
ORD=['hk','hx','hz','pel','che','hea','legL','knL','legR','knR','wL','eL','fL','aL','wR','eR','fR','aR']
CL=dict(pousse=('82_06',0,546),pousse2=('82_07',0,599),pousse3=('81_05',0,682),pousse4=('81_06',0,637),leve=('115_06',0,179),leve2=('26_10',0,349),leve3=('26_11',0,275),haltere=('79_93',0,1138),assis=('82_05',0,1124),
 craie=('139_06',0,676),craie2=('139_07',0,253),craie3=('139_08',0,504),mur=('79_43',0,987),vieux=('137_33',0,1532),vieuxA=('137_32',300,2100),vieuxR=('137_31',0,1684),vieux2=('142_07',0,1700),enfant=('142_01',0,1400),triste=('82_10',0,282),triste2=('142_15',0,900),
 pleure=('79_72',0,953),pleure2=('80_45',0,1100),banc=('75_18',0,303),chaise=('113_15',0,477),pose=('114_05',0,900),coudes=('14_30',0,430),pense=('13_04',317,640),releve=('140_01',0,415),releve2=('139_16',0,327),bebe=('79_89',0,885),
 regarde=('77_02',0,937),echelle=('13_33',0,449),peur=('79_73',0,887),peur2=('142_16',0,1200),attend=('40_10',0,1500),stop=('16_08',0,120),stop2=('16_57',0,134),porte=('113_26',0,658),porte2=('111_36',0,733),lent=('82_14',0,454),frappe=('82_16',0,667),
 poids=('139_02',0,469),guet=('139_01',0,545),coiffe=('81_01',0,626),ramasse=('02_06',0,520),tour=('36_02',0,900))
D=sys.argv[1];out=['// Movements of real people (CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu; NSF EIA-0196217). Made by camion/mouv/mk.py: twenty pictures a second,','// per picture '+' '.join(ORD)+' (see gateau/mouv/ret.py), thousandths, 16 bits.','export const CLIPS={']
for k,(f,a,b) in CL.items():
    o,i=ret(f'{D}/glb/{f}.glb',a=a,b=b,cyc=False,sm=1.2);n=i['n']
    lo=np.minimum(o['legL'][:,1],o['legR'][:,1]);g=np.percentile(lo,12);q=[]
    for s in('legL','legR'):
        l=o[s];v=np.abs(np.gradient(l[:,0]))+np.abs(np.gradient(l[:,1]))+np.abs(np.gradient(l[:,3]));st=(l[:,1]<g+.035)&(v<.004);q.append(np.median(l[st,2]) if st.sum()>8 else 0);l[:,2]-=q[-1];l[:,1]-=g
    o['hk'][:,0]-=g
    X=np.concatenate([o[c] for c in ORD],1)[::3];d=np.clip(np.round(X*1000),-32000,32000).astype('<i2')
    out.append(f" {k}:{{n:{len(X)},b:'{base64.b64encode(d.tobytes()).decode()}'}},");print(f'{k:9s}{f} {len(X)/20:5.1f}s floor {g:+.3f} pitch {q[0]:+.2f} {q[1]:+.2f} hk {o["hk"].min():.2f}..{o["hk"].max():.2f} go {o["hx"][-1,0]:+.2f} {o["hz"][-1,0]:+.2f}')
out.append('};');p=os.path.join(H,'../../src/camion/clips.js');open(p,'w').write('\n'.join(out)+'\n');print(os.path.getsize(p))
