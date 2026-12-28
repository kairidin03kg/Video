"""Ziko: the phone that zooms for real. 20 s test, French.   python3 make.py sheet|check|still|render
Drawn with the 3D cartoon engine made by Tech Unlocked (Telegram @techunlockedai); the engine itself is not in this repository: ENGINE=path/to/engine"""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.environ['ENGINE'])
from story import *
from world import _font
import sound
OUTFITS['graphic_tee']['chain'] = 0
V = json.load(open(os.path.join(D, 'vo.json')))
K = Story(os.environ.get('OUT', 'out'), 1920, 1080, 30, seed=77); K.tail = float(os.environ.get('TAIL', 1.004))
K.voice(os.path.join(D, 'vo.wav'), [tuple(q) for q in V['lines']], [tuple(q) for q in V['times']])
# ---------------------------------------------------------------- sounds made here: each action has its own, nothing on camera moves
SR = sound.SR; tt = lambda d: np.arange(int(SR*d))/SR; rng = np.random.default_rng(4)
def miaou(f=(520, 860, 470), d=.75, low=1.):
    t = tt(d); p = np.interp(t/d, [0, .35, 1], f)*low; ph = 2*np.pi*np.cumsum(p)/SR; x = sum(np.sin(ph*k)*a for k, a in ((1, .5), (2, .9), (3, .6), (4, .35), (5, .2), (6, .1))); br = np.interp(t/d, [0, .12, .35, .8, 1], [.35, .6, 1, .7, .2]); x = np.tanh(x*(.5+br)*.8); e = np.interp(t/d, [0, .08, .4, .8, 1], [0, .8, 1, .55, 0]); return x*e
def zoom(up=True, d=.55): t = tt(d); u = t/d; p = 210*2**((u if up else 1-u)*2.1); x = np.sin(2*np.pi*np.cumsum(p)/SR); x = x+.35*np.sin(2*np.pi*np.cumsum(p*2.01)/SR); return x*np.sin(np.pi*np.clip(u, 0, 1))**.6*.7
def klaxon(): t = tt(.42); x = sum(np.sign(np.sin(2*np.pi*f*t))*.3+np.sin(2*np.pi*f*t)*.6 for f in (392, 494)); return np.convolve(x, np.ones(14)/14, 'same')*np.minimum(1, np.minimum(t/.012, (t[-1]-t)/.05))
def couic(): t = tt(.16); p = np.interp(t/.16, [0, .4, 1], [1900, 2700, 2100]); return np.sin(2*np.pi*np.cumsum(p)/SR)*np.sin(np.pi*t/.16)
def petite_voix(): t = tt(.75); p = 900+260*np.sin(2*np.pi*7*t)+120*np.sin(2*np.pi*11.3*t); x = np.sin(2*np.pi*np.cumsum(p)/SR); x += .5*np.sin(4*np.pi*np.cumsum(p)/SR); return x*np.abs(np.sin(2*np.pi*4.7*t))**.6*.8
def cris(): t = tt(.62); p = 185+45*np.sin(2*np.pi*3.4*t); ph = 2*np.pi*np.cumsum(p)/SR; x = sum(np.sin(ph*k)*a for k, a in ((1, .5), (2, .6), (3, .9), (4, .8), (5, .6), (6, .5), (7, .4), (8, .25))); return np.tanh(x*.9)*np.abs(np.sin(2*np.pi*3.4*t))**.4
sound.SPECIAL.update(miaou_geant=lambda: miaou((250, 400, 190), 1.05), miaou=lambda: miaou(), zoom_plus=lambda: zoom(True), zoom_moins=lambda: zoom(False, .75), klaxon=klaxon, couic=couic, petite_voix=petite_voix, cris=cris)
# ---------------------------------------------------------------- signs and the app (invented names)
for i, q in enumerate((sign('BOULANGERIE', '#8a2f2a', '#fff3dc'), sign('CAFÉ DU COIN', '#1f4e5f', '#fff3dc'), sign('LIBRAIRIE', '#24443a', '#ffe9b0'), sign('FLEURS', '#7a2e3a', '#fff3dc'))): K.texture(i, q)
def ecran(plus, c, c2, mot):
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (720, 1560), c); d = ImageDraw.Draw(im); F = lambda n: _font(find_font(), n)
    for y in range(1560): d.line([(0, y), (720, y)], fill=tuple(int(255*v) for v in mixc(c, c2, y/1560)))
    d.text((360, 210), 'LOUPE', font=F(150), fill='#ffffff', anchor='mm'); d.line([(520, 890), (650, 1020)], fill='#ffcb2e', width=86); d.ellipse([90, 420, 590, 920], fill='#ffcb2e'); d.ellipse([140, 470, 540, 870], fill='#ffffff'); d.rounded_rectangle([220, 632, 460, 708], 20, fill=c2)
    if plus: d.rounded_rectangle([302, 550, 378, 790], 20, fill=c2)
    d.rounded_rectangle([90, 1180, 630, 1380], 70, fill='#ffffff'); d.text((360, 1284), mot, font=F(118), fill=c2, anchor='mm'); return np.array(im)
K.texture(4, ecran(1, '#5a2bd0', '#2a1168', 'ZOOM')); K.texture(5, ecran(1, '#ff3fa4', '#8a0f5c', 'x100')); K.texture(6, ecran(0, '#12c5d9', '#0b5a78', 'MINI'))
PH, PH1, PH2 = [Prop(phone(i, '#ffcb2e')) for i in (4, 5, 6)]
# ---------------------------------------------------------------- cast
import creatures
_sph, _swp = creatures.sphere, creatures.sweep
class Chat(Creature):
    """the engine's cat, seen from very near: rounder shapes, shoulders, and a mouth with a jaw, a tongue and two teeth"""
    def draw(s, r, pose, t=0.):
        def sph(*a, **k):
            a = list(a)
            if len(a) > 3: a[3] = max(a[3], 34)
            else: k['seg'] = max(34, k.get('seg', 0))
            if len(a) > 4: a[4] = max(a[4], 24)
            else: k['rings'] = max(24, k.get('rings', 0))
            return _sph(*a, **k)
        def swp(P, a, b=None, side=(1, 0, 0), seg=16, c='#ffffff', *z, **k):
            return _swp(P, a, b, side, max(seg, 26), c, *z, **k)
        creatures.sphere, creatures.sweep = sph, swp; mo = max(pose.get('mouth', 0.), pose.get('talk', 0.)); H0 = {**pose, 'mouth': 0., 'talk': 0.}; hd = H0.get('head', (0, 0, 0)); H0['head'] = (hd[0], hd[1]-mo*10, hd[2])
        try: Creature.draw(s, r, H0, t)
        finally: creatures.sphere, creatures.sweep = _sph, _swp
        ow = .0085*s.k; put = lambda m, M, w=1.: r.draw(m, M, PLAIN, None, CAST | TOON | CULL, ow*w)
        for x in (1, -1): put(sph(.0665, .062, .066, c=s.c).t(x*.072, .345, .145), s.M, .55)
        if mo > .06:
            H = s.headM; put(sph(.058, .030, .050, c=s.c2).t(0, -.108-.046*mo, .142), H, .7); put(sph(.047, .014+.036*mo, .040, c='#7a1f3a').t(0, -.094-.020*mo, .168), H, .5); put(sph(.030, .012, .030, c='#ff7f96').t(0, -.108-.036*mo, .182), H, 0)
            for x in (1, -1): put(lathe([(.0085, 0), (.001, .024)], 10, '#ffffff').rx(180).t(x*.026, -.080, .200), H, .25)
C = lambda role, n, seed, **k: Char(new_character(role, n, seed=seed, **k))
def leaf(s): m = sphere(.105, .020, .052, 18, 10, '#2f6b45'); m = m.t(.095, 0, 0).rz(34); return m.ry(0 if s > 0 else 180).ry(-12*s)
def sprout(h, R):                                      # Ziko's sprout: a stem and two leaves
    stem = rope([[0, R*.95, 0], [.006, R*1.12, .004], [0, R*1.30, 0]], .016, '#23563a', 10); h.gear = list(h.gear)+[stem]+[leaf(s).t(0, R*1.28, 0) for s in (1, -1)]
hero = C('hero_boy', 'Ziko', 7, hair='none', outfit='graphic_tee', top='#e5322d', top2='#fff3dc', trim='#b3211f', bot='#3d5a94', pants='jeans', art=None, shoes='sneaker', shoe_col='#fffdf6', shoe2='#fffdf6', gear=[], sling=0, chain=0, watch=None, bag=None, glasses=None, streak=None, pattern=0, brow_curve=1); sprout(hero, hero.R)
prof = C('teacher', 'M. Brun', 21, build='man', hair='bald_side', hair_col='#5a3218', mus=2, outfit='sweater_vest', top='#7a3fb0', top2='#fff3dc', trim='#4a2470', bot='#3a3148', glasses='#24202c', gear=[], idcard=0, pattern=0)
G = [C(r, n, 80+i, **k) for i, (r, n, k) in enumerate((('mom', 'Lise', dict(outfit='cardigan', top='#1f9e89', glasses=None)), ('cop', 'Bruno', {}), ('delivery', 'Sam', {}), ('grandma', 'Odile', {}), ('skater', 'Tim', dict(top='#ffcb2e')), ('barista', 'Nina', {}), ('nerd', 'Paul', {}), ('bestie', 'Jade', dict(hair='afro'))))]
CAT = Chat('cat', 'Moka', c='#ff9a3c', c2='#fff6e6', scale=.92, collar='#2f6fde')
# ---------------------------------------------------------------- places
SALON, CHAMBRE, RUE, CLASSE = set_apartment(accent='#2f7f8f').bake(), set_bedroom(accent='#4f5d95').bake(), set_downtown(signs=(0, 1, 2, 3)).bake(), set_classroom(back=True).bake()
BALL = Prop([(sphere(.12, seg=64, rings=44, c='#f08030'), PLAIN), (join(*[torus(.1203, .0032, '#2a1a14', 72, 8).ry(a) for a in (0, 90)], torus(.1203, .0032, '#2a1a14', 72, 8).rx(90)), PLAIN)], .0022)
DONUT = Prop([(torus(.055, .030, '#d99a4e', 72, 30).rx(90).t(0, .03, 0), PLAIN), (torus(.055, .029, '#ff8fb3', 72, 30).rx(90).s(1.02, .8, 1.02).t(0, .040, 0), PLAIN)], .0012)
MUG, CUP, TAXI = Prop(mug('#ffcb2e'), .002), Prop(coffee_cup(), .003), Prop(cab())
SPR = Prop([(join(*[rbox(.010, .0035, .0035, .0015, ('#ffffff', '#ffe45c', '#7fd0ff', '#b8f07a')[i % 4]).ry(i*77).t((.055+.016*math.sin(i*2.1))*math.cos(i*2.4), .0655-.004*abs(math.sin(i*2.1)), (.055+.016*math.sin(i*2.1))*math.sin(i*2.4)) for i in range(36)]), PLAIN)], 0)
VI = (1.05, .93, 1.10)                                  # the colour of the power
def big(k): hero.k = k
def ring(f, c, r, a, cc='#c86bff', ry=0, rx=0):          # glowing rings: the look of the power
    for j in (0, .28, .56):
        q = (a-j)/.5
        if 0 < q < 1: f.r.draw(torus(1, .022*(1-q)+.004, cc, 44, 7), T(*c)@RY(ry)@RX(rx)@S(r*(.55+.75*eout(q))), GLOW, mp(s=1.2), 0)
def pinch(k): return dict(L='phone', R=np.array([-.27-.03*k, .90, .44]), handR='two' if k > .5 else 'pinch', dirR=(.45, .75, .25))
TK = .118                                               # his size once the cat has touched the phone
HX, HZ = 1.15, .75                                      # where he stands then
SH = ((HX, 0, HZ-.1), 1.6)

# ================= 1. the hook: a giant cat over him ====================================================================================
def geant(f, cat_down=1., paw=0, he=None, mouth=0, gz=(0, -.7), dx=0, **k):
    f.set(SALON); big(TK); f.act(CAT, pos=(HX+.05, 0, HZ-.40), yaw=0, lean=9*cat_down, legs='stand', head=(6*math.sin(f.t*1.6), 24*cat_down, 5*math.sin(f.t*1.1)), expr=k.pop('ce', 'bored'), mouth=mouth, gaze=gz); f.act(hero, **{**dict(pos=(HX-.055+dx, 0, HZ+.14), yaw=8, L='cross', R='hip', expr='bored'), **(he or {}), **k}); big(1)
@K.shot(1, sfx=[(.55, 'miaou_geant', 1.6)])
def crochet(f):
    m = ramp(f.t, .52, .72)*(1-ramp(f.t, 1.25, 1.5)); geant(f, .35+.65*ease(f.t/.6), mouth=m, he=dict(head=(10, -14*ramp(f.t, .35, .6), 0), lean=-5*m, gaze=(.2, .8)), ce='open' if m > .3 else 'bored'); f.cam((HX+.10, .070, HZ+.80), (HX+.0, .345, HZ-.1), 53, (HX+.05, .070, HZ+.70), (HX+.0, .355, HZ-.1), sky='indoor', shadow=SH, focus=.70, blur=.10, shake=.004*m)
@K.shot(1, .80, sfx=[(.12, 'couic', .35)])
def oeil(f): geant(f, 1, he=dict(yaw=0, head=(0, 0, 4), gaze=(0, .6 if f.t > .2 else 0))); f.cam((HX-.07, .150, HZ+.50), (HX-.045, .150, HZ+.10), 36, (HX-.065, .150, HZ+.45), (HX-.045, .152, HZ+.10), sky='indoor', shadow=SH, focus=.33, blur=.05)
# ================= 2. this morning: the phone zooms for real =============================================================================
def chambre(f, cat=True): f.set(CHAMBRE); big(1); cat and f.act(CAT, pos=(-1.55, .60, -1.15), yaw=38, legs='sit', expr='bored', head=(8, 6, 0), gaze=(.5, -.2))
@K.shot(2, sfx=[(.42, 'tick', .7)])
def loupe(f): chambre(f, False); f.press(hero, PH, PH1, at=.45, pos=(.1, 1.3, .9), sc=2.5); f.cam((.1, 1.32, 2.02), (.1, 1.31, .9), 34, (.1, 1.31, 1.88), (.1, 1.31, .9), sky='indoor', focus=1.05, blur=.45)
@K.shot(2, .34, sfx=[(.20, 'zoom_plus', .8)])
def ballon(f):
    chambre(f); k = ease((f.t-.22)/.45); s = 1+6.6*k; f.act(hero, pos=(-.55, 0, .55), yaw=34, head=(6, 6, 0), **pinch(k), **f.mood(('bored', 0), ('wow', .45))); f.hold(hero, PH1 if k > 0 else PH); f.prop(BALL, at=(.95, .125*s, .25), ry=30, rz=-30*k, sc=s); ring(f, (.95, .125*s, .25), .14*s+.1, (f.t-.18)/.6); f.cam((.15, 1.35, 5.0), (.15, .95, .2), 36, (.15, 1.35, 4.6), (.15, .98, .2), sky='indoor', tint=VI if 0 < k < 1 else None)
@K.shot(2, .74, sfx=[(.08, 'thud', .9)])
def pousse(f):                                          # the ball rolls into him
    chambre(f); q = eout(f.t/.40); x = .80-.80*q; f.prop(BALL, at=(x, .95, .30), rz=70*q, ry=20, sc=7.6); h = min(-.50, x-1.13); f.act(hero, pos=(h, 0, .62), yaw=10, tilt=11*q, L='float' if f.t < .3 else 'hip', R='float' if f.t < .3 else 'down', **f.mood(('shock', 0), ('bored', .38)), head=(4, 0, 9*q), squash=.6*math.sin(math.pi*min(1, max(0, f.t-.08)/.3))); f.cam((-.55, 1.4, 4.3), (-.45, 1.05, .3), 36, (-.6, 1.38, 3.9), (-.5, 1.08, .3), sky='indoor')
# ================= 3. the doughnut ======================================================================================================
def rue(f, crowd=True, who=((0, -2.6, 3.6, 40), (4, 2.5, 3.8, -35), (3, 3.4, 3.2, -45), (6, -3.5, 3.1, 50)), e='shock', L='head'):
    f.set(RUE); big(1)
    if crowd: [f.act(G[i], pos=(x, .04, z), yaw=y, L=L, R='mouth' if i % 2 else L, expr=e, head=(0, -10, 0)) for i, x, z, y in who]
def beigne(f, at, sc, ry=0, rx=90, rz=0): f.prop(DONUT, at=at, ry=ry, rx=rx, rz=rz, sc=sc); f.prop(SPR, at=at, ry=ry, rx=rx, rz=rz, sc=sc)
@K.shot(3, sfx=[(.42, 'zoom_plus', .8)])
def donut_main(f):
    rue(f, False); [f.act(G[i], pos=(x+s*f.t, .04, z), yaw=90*s/abs(s), legs='walk', phase=f.t*1.4+i*.3, L='swing', R='swing', expr='bored') for i, x, z, s in ((0, -2.2, .2, .9), (6, 2.6, -.4, -.9))]
    f.act(hero, pos=(0, .04, 3.0), yaw=0, L=np.array([.36, .98, .36]), handL='hold', R=np.array([-.30, .92, .42]), handR='two' if f.t > .4 else 'pinch', dirR=(.7, .5, .2), expr='smug', head=(-10, 8, 5), gaze=(.4, -.5)); H = hero.hand['L']; k = ease((f.t-.42)/.4); beigne(f, (H[0]+.02+.06*k, H[1]+.12+.09*k, H[2]+.04), 1.7+1.3*k, ry=-8, rz=0); ring(f, (H[0]+.02, H[1]+.13, H[2]+.04), .26, (f.t-.40)/.5); f.cam((.12, 1.32, 5.15), (.12, 1.20, 3.1), 34, (.12, 1.30, 4.9), (.12, 1.21, 3.1), sky='day', focus=1.9, blur=.6, tint=VI if 0 < k < 1 else None)
DC, DS = (1.0, 2.66, .2), 31.
@K.shot(3, .30, sfx=[(.26, 'boom', .9), (.62, 'klaxon', .6), (.70, 'cling2', .5)])
def donut_geant(f):                                     # it drops in the middle of the avenue, a taxi stops against it
    k = ease(f.t/.24); b = .22*abs(math.sin((f.t-.24)*11))*math.exp(-(f.t-.24)*5)*(f.t > .24); rue(f, who=((0, -3.2, 3.9, 60), (4, 3.4, 4.0, -40), (3, 4.3, 3.4, -50))); beigne(f, (DC[0], .10+DC[1]*(.35+.65*k)+1.2*(1-k)+b, DC[2]), DS*(.35+.65*k), ry=26, rz=6*b)
    x = -9+5.15*eout(f.t/.62); f.prop(TAXI, at=(x, .04, .2), rz=-3.5*math.exp(-max(0, f.t-.55)*5)*math.sin(min(1, f.t/.55)*math.pi*.5)*(f.t > .3)); f.act(hero, pos=(-1.35, .04, 4.6), yaw=150, L='hip', R='down', expr='smug', head=(-10, -10, 0)); f.cam((-.9, 1.7, 11.2), (-.4, 2.35, 0), 44, (-.9, 1.65, 10.2), (-.4, 2.35, 0), sky='day', shake=.05*math.exp(-abs(f.t-.27)*9)); f.mb = 4 if f.t < .3 else 1
@K.shot(3, .72, sfx=[(.34, 'pop', .45)])
def donut_assis(f):                                     # he sits in the hole and drinks his coffee, the officer waits
    rue(f, False); beigne(f, (DC[0], .10+DC[1], DC[2]), DS, ry=6); f.act(hero, pos=(DC[0]-.02, .14+DC[1]-.76-.42, DC[2]+.25), yaw=2, legs='sit', seat=.42, swing=.07, L='sip' if f.t > .3 else 'hold', R='lap', expr='calm' if f.t > .3 else 'bored', head=(0, 4, 0)); f.hold(hero, CUP, sc=1.9); f.act(G[1], pos=(-1.5, .04, 2.0), yaw=145, L='hip', R='hip', expr='annoyed', head=(20, -22, 0)); f.act(G[3], pos=(3.2, .04, 2.0), yaw=-150, L='head', R='head', expr='shock', head=(0, -20, 0)); f.cam((.75, 2.1, 7.0), (.85, 2.42, .2), 34, (.90, 2.2, 5.6), (.95, 2.52, .2), sky='day')
# ================= 4. the teacher =======================================================================================================
def assis(f, x=-.5, z=.25, **k): d = dict(pos=(x, 0, z), yaw=0, legs='sit', seat=.50, L='lap', R='lap'); d.update(k); f.act(hero, **d)
def classe(f, skip=()): f.set(CLASSE); big(1); [f.act(G[i], pos=(x, 0, z), yaw=0, legs='sit', seat=.50, L='chin' if i % 2 else 'lap', R='lap', expr='bored', head=(8 if x < 0 else -8, 0, 0)) for i, x, z in ((4, -2.4, -1.65), (7, 1.4, -1.65), (6, -2.4, .25)) if i not in skip]
@K.shot(4, sfx=[(0, 'cris', .9)])
def prof_crie(f): classe(f); a = math.sin(f.t*26); prof.k = 1; assis(f, expr='bored', head=(-24, -10, 0), squash=.3); f.act(prof, pos=(.45, 0, 1.45), yaw=-34, lean=13+2*a, L='cheer', R='point', handR='point', expr='angry', mouth=1, talk=.75+.25*a, head=(-4, 6, 3*a)); f.cam((-.05, 1.5, 4.5), (.0, 1.28, 1.0), 36, (-.05, 1.48, 4.05), (.0, 1.30, 1.0), sky='indoor', shake=.010)
@K.shot(4, .27, sfx=[(.36, 'zoom_moins', .9)])
def prof_mini(f):                                       # two fingers close, he goes down like a lift
    classe(f); k = ease((f.t-.36)/.5); a = math.sin(f.t*26); prof.k = lerp(1, .085, k)*1.; assis(f, head=(24, 4*k, 0), **pinch(1-k), **f.mood(('bored', 0), ('smug', .6))); f.hold(hero, PH2 if k > 0 else PH); f.act(prof, pos=(.62, 0, 1.35), yaw=-30, L='cheer', R='cheer', expr='angry' if k < .4 else 'shock', talk=.8, head=(-10, 0, 0)); prof.k = 1; ring(f, (.62, .85*(1-k)+.12, 1.35), .75-.45*k, (f.t-.34)/.62, '#38d8ea', rx=90); f.cam((.10, 1.55, 4.9), (.05, 1.0, .9), 37, (.10, 1.5, 4.5), (.05, .95, .9), sky='indoor', tint=(.94, 1.03, 1.08) if 0 < k < 1 else None)
@K.shot(4, .64, sfx=[(.05, 'petite_voix', .30), (.80, 'tick', .5)])
def prof_bureau(f):                                     # ten centimetres, on the desk, still shouting
    classe(f, (6,)); a = math.sin(f.t*30); assis(f, z=.30, L='chin', R=np.array([-.26, .80, .44]), expr='bored', head=(-6, 16, 6), gaze=(.3, -.9), lean=14); prof.k = .075; f.act(prof, pos=(-.30+.02*math.sin(f.t*4), .722, 1.02), yaw=-118+20*math.sin(f.t*4), L='cheer', R='point', expr='angry', talk=.9, head=(0, -20, 0), bob=.12*abs(a)); prof.k = 1; f.prop(MUG, at=(-.66, .722, .98), sc=1.35); f.cam((-.42, 1.04, 2.30), (-.47, 1.06, .6), 38, (-.42, 1.00, 2.12), (-.46, 1.05, .6), sky='indoor', focus=1.05, blur=.22)
# ================= 5. the only rule =====================================================================================================
def canape(f, **k): big(1); d = dict(pos=(-1.55, 0, -1.90), yaw=6, legs='sit', seat=.44, L='lap', R='lap', expr='asleep'); d.update(k); f.act(hero, **d)
PF = (.62, .012, .72)                                   # the phone on the floor
def tel(f, p=PH): f.prop(p, at=PF, rx=-90, rz=0, ry=14, sc=1.25)
@K.shot(5, sfx=[(.10, 'thud', .35)])
def dodo(f): f.set(SALON); canape(f, head=(6, 16+2*math.sin(f.t*3), 14), tilt=6); tel(f); f.act(CAT, pos=(1.05-.0*f.t, 0, .10), yaw=-20, legs='walk' if f.t < .7 else 'stand', phase=f.t*1.6, expr='bored', head=(-10, 18, 0)); f.cam((.20, 1.00, 3.9), (-.30, .66, -.6), 38, (.18, .96, 3.5), (-.26, .64, -.6), sky='indoor', blur=.4)
@K.shot(5, .36, sfx=[(.35, 'miaou', .45)])
def chat_voit(f): f.set(SALON); canape(f); tel(f); f.act(CAT, pos=(PF[0]+.02, 0, PF[2]-.52), yaw=0, legs='stand', expr='bored' if f.t < .45 else 'open', head=(0, 38-8*ramp(f.t, .4, .6), 10*math.sin(f.t*2.2)), gaze=(0, -.6)); f.cam((PF[0]+.05, .34, PF[2]+1.15), (PF[0]+.02, .33, PF[2]-.2), 42, (PF[0]+.04, .33, PF[2]+.98), (PF[0]+.02, .34, PF[2]-.2), sky='indoor', focus=1.25, blur=.35, shadow=((PF[0], 0, PF[2]), 2.4))
@K.shot(5, .72)
def non(f):                                             # he wakes up, too far away
    f.set(SALON); tel(f); k = ease(f.t/.22); big(1); f.act(hero, pos=(-1.35+.45*k, 0, -.95+.75*k-.0, ), yaw=52, legs='run', phase=.18+f.t*1.2, L='push', R='push', lean=14, head=(0, -6, 0), expr='shout'); f.act(CAT, pos=(PF[0]+.35, 0, PF[2]-.42), yaw=-8, legs='sit', expr='bored', head=(4, -4, 0), gaze=(0, 0)); f.cam((.35, .95, 4.4), (.05, .72, .1), 38, (.35, .92, 4.0), (.10, .72, .1), sky='indoor')
# ================= 6. too late ==========================================================================================================
def patte(f, at, k):                                    # the cat's paw, seen close, comes down on the screen
    e = np.array(at)+[.0, .055+.22*(1-k), -.02]; s0 = e+[.06, .30, -.36]; f.r.draw(sweep(*smooth([e+[0, .0, 0], e+[.005, .05, -.03], (e+s0)/2+[0, .02, 0], s0], [.050, .050, .056, .070]), None, (1, 0, 0), 18, CAT.c), None, PLAIN, None, CAST | TOON | CULL, .006); f.r.draw(sphere(.060, .042, .074, 18, 12, CAT.c2).t(*(e+[0, 0, .022])), None, PLAIN, None, CAST | TOON | CULL, .006); [f.r.draw(sphere(.019, .017, .020, 10, 7, CAT.c2).t(*(e+[j*.030, -.006, .088-abs(j)*.012])), None, PLAIN, None, CAST | TOON | CULL, .004) for j in (-1, 0, 1)]
@K.shot(6, sfx=[(.24, 'tick', .9), (.26, 'thud', .5)])
def patte_ecran(f): f.set(SALON); k = ease(f.t/.24); tel(f, PH2 if f.t > .24 else PH); patte(f, (PF[0]+.01, 0, PF[2]+.02), k); ring(f, (PF[0], .03, PF[2]), .16, (f.t-.22)/.5, '#38d8ea', rx=90); f.cam((PF[0]+.02, .56, PF[2]+.62), (PF[0]+.01, .05, PF[2]-.02), 40, (PF[0]+.02, .52, PF[2]+.55), (PF[0]+.01, .05, PF[2]-.02), sky='indoor', shadow=((PF[0], 0, PF[2]), 1.2), blur=.25)
@K.shot(6, 1., .06, sfx=[(.10, 'zoom_moins', 1.), (.86, 'pop', .4)])
def rapetisse(f):
    f.set(SALON); k = ease((f.t-.12)/.68); big(float(lerp(1, TK, k))); f.act(hero, pos=(HX-.35, 0, HZ+.05), yaw=6, L='float', R='float', **f.mood(('shock', 0), ('scared', .5)), head=(0, 0, 8*math.sin(f.t*13)*(1-k)), squash=.4*math.sin(f.t*22)*(1-k)); big(1); ring(f, (HX-.35, .75*(1-k)+.08, HZ+.05), .55-.35*k, (f.t-.1)/.75, '#38d8ea', rx=90); f.act(CAT, pos=(HX+.55, 0, HZ-.35), yaw=-44, legs='sit', expr='bored', head=(-6, -22+46*k, 0)); f.cam((HX-.1, .95, HZ+3.3), (HX-.02, .72, HZ-.2), 38, (HX-.1, .55, HZ+2.2), (HX-.02, .32, HZ-.2), sky='indoor', tint=(.94, 1.03, 1.08) if 0 < k < 1 else None)
# ================= 7. the same picture as at the start, then the truth ===================================================================
@K.shot(7)
def gros_plan(f): geant(f, 1, he=dict(yaw=0, L='down', R='down', head=(0, -16*ramp(f.t, .15, .4), 0), gaze=(0, .9*ramp(f.t, .1, .3))), expr='worried', sweat=1); f.cam((HX-.07, .150, HZ+.50), (HX-.045, .150, HZ+.10), 34, (HX-.065, .150, HZ+.46), (HX-.045, .152, HZ+.10), sky='indoor', shadow=SH, focus=.33, blur=.05)
@K.shot(7, .30)
def meme_image(f): geant(f, 1, he=dict(L='down', R='down', head=(10*math.sin(f.t*2.4), -14, 0), gaze=(.4*math.sin(f.t*2.4), .8)), expr='worried', sweat=1); f.cam((HX+.10, .070, HZ+.80), (HX+.0, .345, HZ-.1), 53, (HX+.05, .070, HZ+.70), (HX+.0, .355, HZ-.1), sky='indoor', shadow=SH, focus=.70, blur=.10)
@K.shot(7, 1., .28, sfx=[(.62, 'couic', .5)])
def la_souris(f):                                       # the camera goes back: a normal room, a normal cat, a very small Ziko
    k = ease(f.t/.75); f.set(SALON); tel(f, PH2); f.prop(MUG, at=(HX-.30, 0, HZ+.16), sc=1.25, ry=-30); big(TK); f.act(hero, pos=(HX-.055, 0, HZ+.14), yaw=8, L='shrug' if f.t > 1.0 else 'down', R='shrug' if f.t > 1.0 else 'down', head=(0, -10, 0), **f.mood(('worried', 0), ('bored', 1.0))); big(1); f.act(CAT, pos=(HX+.05, 0, HZ-.40), yaw=0, lean=9, legs='stand', head=(6*math.sin(f.t*1.6), 24, 5*math.sin(f.t*1.1)), expr='bored', gaze=(0, -.7)); f.cam((HX+.05, .070, HZ+.70), (HX+.0, .355, HZ-.1), 53, (HX-.22, .74, HZ+2.05), (HX-.20, .37, HZ-.3), 38, move=lambda u: ease(u*f.T/.8), sky='indoor', shadow=((HX, 0, HZ), 1.6+2.6*k), blur=.10)
@K.shot(8, 1., .10, sfx=[(.10, 'couic', .6), (.36, 'miaou', .9), (.42, 'thud', .3)])
def fuite(f):                                           # he runs at the lens, the cat follows: back to the first picture
    f.set(SALON); big(TK); z = HZ+.10+.62*f.t; f.act(hero, pos=(HX-.05+.06*math.sin(f.t*5), 0, z), yaw=4, legs='run', phase=f.t*3.6, L='cheer', R='cheer', lean=12, expr='scared', sweat=1, head=(0, -4, 0)); big(1); c = ramp(f.t, .35, 1.5); f.act(CAT, pos=(HX+.02, 0, HZ-.70+.85*c), yaw=0, legs='run' if .35 < f.t else 'stand', phase=f.t*2.0, expr='bored' if f.t < .35 else 'open', head=(0, 26-6*c, 0), gaze=(0, -.6), mouth=.6*ramp(f.t, .45, .6)*(1-ramp(f.t, 1.05, 1.25))); f.cam((HX+.03, .11, z+.74), (HX, .27, z-.2), 50, (HX+.02, .075, z+.60), (HX, .31, z-.2), sky='indoor', shadow=((HX, 0, z), 1.8), focus=.72, blur=.10, shake=.004)

if __name__ == '__main__':
    a = sys.argv[1] if len(sys.argv) > 1 else 'sheet'
    if a == 'sheet': K.sheet(per=int(os.environ.get('PER', 2)), only=sys.argv[3:] or None, path=sys.argv[2] if len(sys.argv) > 2 else None, cols=int(os.environ.get('COLS', 4)))
    elif a == 'check': K.check()
    elif a == 'cast': cast_sheet([hero, prof]+G, sys.argv[2], cols=4)
    elif a == 'plan': [print('%-14s %.2f - %.2f' % q[:3]) for q in K.plan()]; print(K.dur)
    else: K.render('film.mp4', music='fun', music_vol=.05, redo=sys.argv[2:])
