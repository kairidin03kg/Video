# Sounds added for the full dinosaur film; read by mix_dino.py. name: (maker, level in dB)
def rainy():
    x=bp(noise(6),500,9000)*.5+bp(noise(6),2500,None)*.35;r=np.random.default_rng(8);o=st(nz(x))*.35;o[:,1]=np.roll(o[:,1],2100)
    for _ in range(240):i=int(r.random()*5.9*SR);k=tone(r.uniform(900,3200),.03,120)*r.uniform(.05,.35);k=k[:len(o)-i];o[i:i+len(k)]+=k*[r.random(),r.random()]
    return o
def thunder():t=T(3.2);return L((0,bn(.10,900,7000,.002,.09),-3),(.02,st(bp(noise(3.2),None,170)*np.exp(-t*1.3)*(1+.7*np.sin(2*np.pi*3.1*t+.6*np.sin(9*t)))),0),(.05,F('boom'),-5))
def growl(d=1.0,f=44):t=T(d);p=np.cumsum(f*(1+.10*np.sin(2*np.pi*2.2*t)))/SR;x=((p%1)*2-1)*(.55+.45*np.sin(2*np.pi*23*t))+.35*rg.normal(size=len(t));return verb(st(env(bp(x,50,900),.12,.35)),.8,.25)
def stomp():return L((0,boom(88,.5,7),0),(0,rate(F('step'),.55),-5),(.01,rate(F('gravel')[:int(.5*SR)],.9),-14))
def pant(n=3,p=.27):return L(*[(i*p,blow(.15,700 if i%2 else 1100,3800,.05,.08),-2*(i%2)) for i in range(n*2)])
def heart():return L((0,boom(75,.22,14),0),(.19,boom(62,.26,13),-3))
A.update({'rain':(rainy,-19),'thunder':(thunder,-7),'growl':(growl,-9),'stomp':(stomp,-4),'pant':(pant,-15),'heart':(heart,-3),
 'chomp':(lambda:L((0,rate(F('fist'),1.35)[:int(.22*SR)],0),(0,rate(F('crack2'),1.4)[:int(.3*SR)],-4),(0,boom(140,.3,9),-2)),-3),
 'drip':(lambda:verb(gl(900,1700,.07,22),.9,.6),-14),'suck':(lambda:st(env(nz(bp(noise(.45),300,3500))*T(.45)**2,.02,.02)),-8),
 'fire':(lambda:L((0,bn(2.2,60,900,.05,1.6),0),*[(.1+i*.13,bn(.03,1500,7000,.001,.028),-9-4*rg.random()) for i in range(14)]),-8)})
A.update({'creak':(lambda:verb(rate(F('creak'),.8),.6,.2),-9),'slurp':(lambda:L((0,rate(F('sip'),.7),0),(.05,bn(.5,300,1800,.08,.3),-8)),-8)})
A['gong']=(lambda:F('gong'),-12)
