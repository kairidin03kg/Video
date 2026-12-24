# python3 mix_punch.py timeline.json out.wav : sound of the one-punch test. No music, silence right before the blow.
import json,sys,re,numpy as np,soundfile as sf
J=json.load(open(sys.argv[1]));V=J['events'];TOT=J['frames']/24;src=open('mix_maman.py').read().split('\n')
# the helpers of the long film's mixer, without its timeline
a=next(i for i,l in enumerate(src) if l.startswith('def load('));b=next(i for i,l in enumerate(src) if l.startswith('def crowd('))
import subprocess
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;rg=np.random.default_rng(7);N=int(TOT*SR);exec('\n'.join(src[a:b]));exec(next('\n'.join(src[i:i+2]) for i,l in enumerate(src) if l.startswith('def verb(')))
w=np.zeros((N,2));H=V['hit']
sw=lambda d,lo,hi,a,r:st(env(bp(noise(d),lo,hi),a,r))
# air of the yard, taken away before the blow and back only for the last shot
put(w,F('wind'),0,-21,fi=.05,fo=.25,end=V['strike']-.10);put(w,rate(F('wind'),.9),V['ouch']-.1,-20,fi=.3,fo=.3)
# the giant bends down: stone on stone, a breath
put(w,rate(F('stone'),.62),.02,-11,fi=.05,fo=.3,end=.95);put(w,gl(62,38,.8,2.2),.10,-13,fi=.15);put(w,sw(.55,90,520,.2,.3),.62,-15)
# the shoe
s=V['shoe'];put(w,F('step'),s-.01,-3);put(w,rate(F('crack2'),1.25),s,-9,end=s+.45);put(w,F('gravel')[int(.4*SR):],s+.05,-13,fi=.02,fo=.12,end=V['wind']+.12)
# wind-up: cloth, a rising strain, then nothing
s=V['wind'];put(w,rate(F('whooshmid')[int(.5*SR):],.8),s,-14,fi=.1,fo=.1,end=s+.40);t=T(.44);put(w,st(np.sin(2*np.pi*np.cumsum(70*(3.2**(t/.44)))/SR)*(t/.44)**2),s+.06,-13,fo=.012);put(w,rate(F('riser')[-int(.62*SR):],1.4),s+.06,-13,fi=.05,fo=.01,end=V['strike']-.07)
# strike
put(w,rate(F('whip'),1.15),V['strike']-.02,-5,end=H);put(w,F('whoosh'),V['strike']-.05,-5,end=H+.01)
# contact: click, meat, stone, sub
put(w,sw(.05,1800,9000,.0004,.045),H,-1);put(w,F('fist'),H,2,end=H+.5,fo=.2);put(w,F('boom'),H,0);put(w,gl(150,34,.75,4.5),H,3);put(w,rate(F('rock'),.75),H+.004,-2);put(w,rate(F('crack'),.8),H+.02,-6,end=H+.8,fo=.3);put(w,F('drum'),H,-3)
# the world is still ringing while he leaves
put(w,verb(sw(.10,300,3000,.001,.09),1.1,.9)[:int(.9*SR)],H+.03,-13,fo=.4);s=V['sell']+.16;put(w,rate(F('stone'),.9),s,-9,end=s+.7,fo=.2);put(w,gl(48,30,.55,2),s,-7,fi=.05)
s=V['fly'];put(w,rate(F('whooshlong')[int(.9*SR):],1.7),s-.10,-4,fi=.08,fo=.05,end=V['wall']+.04)
# through the wall
s=V['wall'];put(w,F('boom'),s,1);put(w,gl(120,30,.9,3.6),s,2);put(w,rate(F('rock'),.6),s,1);put(w,rate(F('crack'),.62),s,-2,end=s+1.2,fo=.4);put(w,rate(F('ice'),.6),s+.03,-9,end=s+1.0,fo=.4);put(w,sw(1.1,60,900,.004,1.05),s,-7)
r=np.random.default_rng(5)
for i in range(16):
    d=.18+1.0*r.random()**.8;put(w,rate(F('rock'),r.uniform(.8,1.9)),s+d,-10-8*r.random()-5*d,pan=r.uniform(-.7,.7))
L=V['land'];put(w,gl(80,30,.6,5),L,-1);put(w,F('boom'),L,-6);put(w,rate(F('stone'),.8),L+.03,-7,end=L+.75,fo=.4);put(w,F('gravel')[int(2*SR):],L+.1,-15,fi=.05,fo=.35,end=L+1.0)
# the sore hand
s=V['ouch']
for k in range(4):put(w,rate(F('whoosh'),1.5),s+.03+k*.161,-13-k*1.5)
put(w,tone(880,.25,14),s,-24)
k=int(.10*SR);w[-k:]*=np.linspace(1,0,k)[:,None];w=np.tanh(w*.85)/.85;sf.write(sys.argv[2],w/max(1,abs(w).max()/.95),SR);print(f'{TOT:.2f} s, peak {abs(w).max():.2f}')
