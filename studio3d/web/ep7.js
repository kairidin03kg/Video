// EP7 «What If You Simulated 100 YEARS of Training in One Night?» — формат Miko, всё нарисовано кодом.
import { rex, person, giant, headRex, headHuman, PEOPLE, EX, exOf, INK } from './m7/chars.js';
import { BG, ANIM, W, H, rnd, pod, podGlass, flyer, bucket, barrel, boulder, cane, pebble, fire, sparks, dust, rain } from './m7/scenes.js';

const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.style.margin = 0; document.body.appendChild(cv);
const x = cv.getContext('2d');
const RAW = await (await fetch('ep7_lines.json')).json();
const TAIL = 3.5;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k));
const D = Math.PI / 180;

// ---------- разбор строк ----------
function parse(v) { const o = {}; for (const p of v.trim().split(/\s+/)) { const i = p.indexOf('='); if (i < 0) continue; const k = p.slice(0, i), val = p.slice(i + 1); o[k] = val !== '' && !isNaN(+val) ? +val : val.replace(/_/g, ' '); } return o; }
const LINES = RAW.map((l, i) => ({ ...l, o: parse(l.vis), next: RAW[i + 1] ? RAW[i + 1].start : l.end + TAIL }));
const END = LINES[LINES.length - 1].next; window.DUR = END;

// ---------- конструкторы кадров ----------
const R = (X, Y, s, o = {}) => ({ k: 'rex', X, Y, s, ...o });
const RF = (X, s, o = {}) => R(X, (o.hy ?? 600) + 515 * s, s, o);
const P = (w, X, Y, s, o = {}) => ({ k: 'p', w, X, Y, s, ...o });
const PF = (w, X, s, o = {}) => { const S = PEOPLE[w]; return P(w, X, (o.hy ?? 520) + (600 + 62 * S.head) * S.H / 700 * s, s, o); };
const G = (X, Y, s, o = {}) => ({ k: 'giant', X, Y, s, ...o });
const KIDS = (Y = 900, s = .8, ex = 'laugh') => [P('kid1', 1250, Y, s, { ex, turn: -.4, pose: 'point' }), P('kid2', 1480, Y - 20, s * .95, { ex, turn: -.4 }), P('kid3', 1700, Y, s, { ex, turn: -.5, pose: 'shrug' })];
const lying = (X, Y, s, o) => R(X, Y, s, { rot: -90 * D, ...o });
const GW = .55; // масштаб великана в общих планах

const S = {
  1: { bg: 'storm', bo: { red: 1 }, ch: [G(1250, 1040, GW, { al: .5, ar: -.2 }), R(420, 1000, .32, { pose: 'fight', ex: 'determined', turn: .5, rim: '#ff9a5a' })], shake: .3 },
  2: { bg: 'storm', bo: { red: 1 }, ch: [G(1500, 1500, .9, { al: .3 }), R(760, 1240, 1.15, { pose: 'fight', ex: 'determined', turn: .3, rim: '#ff9a5a', scars: 1 })] },
  3: { bg: 'storm', bo: { red: 1 }, ch: [G(960, 1350, 1.05, { al: .6, ar: -.6 }), R(960, 1060, .18, { pose: 'fight', turn: 0 })], shake: .4 },
  4: { bg: 'storm', bo: { red: 1 }, ch: [G(1450, 1150, .75, { ar: -1.6 }), R(620, 1020, .7, { pose: 'run', ex: 'focus', turn: -.6, rim: '#ff9a5a' })], shake: .6, speed: 1 },
  5: { bg: 'storm', bo: { red: 1 }, ch: [RF(960, 2.3, { ex: 'focus', rim: '#ff9a5a', scars: 1, look: [.6, 0] })] },
  6: { bg: 'storm', bo: { red: 1 }, ch: [R(560, 1080, .9, { pose: 'catch', ex: 'focus', turn: .5, rim: '#ff9a5a' })], fist: { X: 1180, Y: 560, s: 1.4, k: 'come' }, shake: .3 },
  7: { bg: 'storm', bo: { red: 1 }, ch: [R(720, 1060, .95, { pose: 'catch', ex: 'determined', turn: .5, rim: '#ff9a5a' })], fist: { X: 1050, Y: 520, s: 1.2, k: 'hit' }, ring: [1000, 530], shake: .8 },
  8: { bg: 'white', ch: [R(960, 980, .7, { pose: 'catch', ex: 'calm', alpha: .25 })], flashIn: 1 },
  9: { bg: 'podtop', ch: [lying(1260, 580, 1.15, { ex: 'shock', look: [0, -.4] })], glass: 1, focus: [760, 580] },
  10: { bg: 'podtop', ch: [lying(1330, 590, 1.0, { ex: 'awe', look: [0, -.3] })], glass: 1 },
  11: { bg: 'gym', ch: [R(700, 980, .62, { rot: -78 * D, pose: 'push', ex: 'pain' }), ...KIDS(960, .62)] },
  12: { bg: 'street', bo: {}, ch: [R(560, 1000, .62, { pose: 'walk', ex: 'sad', turn: .6 })] },
  13: { bg: 'gym', ch: [R(560, 1000, .7, { pose: 'stand', ex: 'sad', turn: .3 }), ...KIDS(980, .66)] },
  14: { bg: 'gym', ch: [RF(960, 2.2, { ex: 'sad', look: [0, .5] })] },
  15: { bg: 'street', bo: { flyer: 1 }, ch: [R(900, 1000, .62, { pose: 'walk', ex: 'neutral', turn: .6, look: [1, -.4] })], focus: [1310, 520] },
  16: { bg: 'flyerclose', ch: [] },
  17: { bg: 'street', bo: {}, ch: [RF(960, 2.1, { ex: 'determined', light: .6, rim: '#ffcf8a' })], prop: (t) => flyer(x, 1450, 900, .8, -.15) },
  18: { bg: 'lab', bo: {}, ch: [R(960, 1040, .42, { pose: 'walk', ex: 'awe', turn: 0 })] },
  19: { bg: 'lab', bo: {}, ch: [R(720, 1050, .72, { pose: { la: [-8, 4], ra: [70, -10], ll: [-3, 2], rl: [3, -2], hr: 'open' }, ex: 'worried', turn: .5 }), P('vale', 1040, 1060, .95, { pose: { la: [-70, 10], ra: [6, -4], ll: [-3, 2], rl: [3, -2], hr: 'open' }, ex: 'smile', turn: -.5 })] },
  20: { bg: 'lab', bo: {}, ch: [PF('vale', 960, 2.6, { ex: 'smirk', turn: -.2 })] },
  21: { bg: 'brain', ch: [] },
  22: { bg: 'dream', ch: [] },
  23: { bg: 'lab', bo: {}, ch: [P('vale', 1000, 1080, 1.15, { pose: 'shrug', ex: 'smile', turn: -.3 })] },
  24: { bg: 'lab', bo: {}, ch: [RF(960, 2.2, { ex: 'worried', light: .4, rim: '#7fd0ff' })] },
  25: { bg: 'lab', bo: {}, ch: [PF('vale', 980, 2.8, { ex: 'smirk', turn: .25, look: [-.5, 0] })] },
  26: { bg: 'podtop', ch: [lying(1330, 590, 1.0, { ex: 'worried', look: [0, -.4] })], glass: 1, fogIn: 1 },
  27: { bg: 'labwall', ch: [], clock: [0, 0] },
  28: { bg: 'black', ch: [] },
  29: { bg: 'field', bo: {}, ch: [R(960, 940, .3, { pose: 'stand', ex: 'awe' })] },
  30: { bg: 'field', bo: {}, ch: [RF(960, 2.0, { ex: 'awe', light: -.6, rim: '#fff2c0', look: [-.3, -.3] })] },
  31: { bg: 'field', bo: { house: 1 }, ch: [R(500, 980, .55, { pose: 'walk', ex: 'neutral', turn: .6 }), P('hana', 1560, 720, .26, { ex: 'neutral', turn: -.4 })], focus: [1600, 620] },
  32: { bg: 'porch', ch: [PF('hana', 960, 2.6, { ex: 'smirk', turn: -.15, hy: 470 })] },
  33: { bg: 'porch', ch: [P('hana', 1180, 860, 1.05, { ex: 'neutral', turn: -.4 }), R(640, 1010, .82, { pose: 'stand', ex: 'worried', turn: .5 })] },
  34: { bg: 'hill', bo: {}, ch: [P('hana', 1000, 860, .72, { pose: { la: [-8, 4], ra: [-110, 0], ll: [-3, 2], rl: [3, -2] }, ex: 'neutral', turn: -.5 }), R(1350, 720, .45, { ex: 'worried', turn: -.4 })], prop: () => bucket(x, 380, 1000, 1.1) },
  35: { bg: 'hill', bo: {}, ch: [R(900, 760, .62, { pose: 'carry', ex: 'pain', turn: .6, rot: -12 * D })], prop2: (t) => bucket(x, 1018, 690, .9), sweat: 1 },
  36: { bg: 'hill', bo: {}, ch: [RF(960, 2.1, { ex: 'pain' })], sweat: 1 },
  37: { bg: 'hill', bo: { night: 1 }, ch: [P('hana', 1380, 420, .48, { ex: 'calm', turn: -.4 }), R(1100, 520, .4, { ex: 'shock', turn: .5 })], focus: [1400, 300], pour: [1560, 300] },
  38: { bg: 'hill', bo: { night: 1 }, ch: [RF(960, 2.2, { ex: 'angry', rim: '#b8c8ff', light: .5 })] },
  39: { bg: 'muscle', bo: { tear: 1 }, ch: [] },
  40: { bg: 'muscle', bo: { repair: 1 }, ch: [] },
  41: { bg: 'muscle', bo: { grow: 1 }, ch: [] },
  42: { bg: 'hill', bo: { night: 1 }, ch: [lying(980, 820, .7, { ex: 'calm', look: [0, -1] })], focus: [800, 500] },
  43: { bg: 'clearing', ch: [R(560, 1000, .6, { pose: 'stand', ex: 'awe', turn: .5 }), P('bo', 1350, 1010, .8, { pose: 'wave', ex: 'happy', turn: -.4 })] },
  44: { bg: 'clearing', ch: [P('bo', 960, 1180, 1.25, { pose: 'shrug', ex: 'laugh', turn: -.2 })] },
  45: { bg: 'clearing', ch: [PF('bo', 960, 2.3, { ex: 'happy', turn: -.2 })] },
  46: { bg: 'hill', bo: {}, ch: [P('bo', 1150, 700, .62, { pose: 'lift', ex: 'happy', turn: -.3 }), R(800, 820, .5, { ex: 'shock', turn: .5 })], prop2: (t) => { barrel(x, 1110, 300, .35); barrel(x, 1190, 300, .35); } },
  47: { bg: 'hill', bo: {}, ch: [P('bo', 1080, 700, .6, { pose: 'run', ex: 'laugh', turn: .6, rot: -14 * D }), R(780, 840, .52, { pose: 'run', ex: 'pain', turn: .6, rot: -14 * D })], speed: .5 },
  48: { bg: 'hill', bo: {}, ch: [R(1450, 470, .5, { pose: 'wave', ex: 'happy', turn: -.3 }), P('bo', 1150, 620, .55, { pose: 'stand', ex: 'shock', turn: .4, rot: -10 * D })] },
  49: { bg: 'clearing', ch: [R(800, 1000, .7, { pose: 'lift', ex: 'smile' }), P('hana', 1400, 1000, .9, { ex: 'calm', turn: -.4 })], prop2: () => barrel(x, 800, 470, .55) },
  50: { bg: 'clearing', ch: [P('hana', 1350, 1000, .9, { pose: 'throw', ex: 'smirk', turn: -.4 }), R(600, 1000, .7, { pose: 'block', ex: 'pain', turn: .5 })], pebbles: 1 },
  51: { bg: 'clearing', ch: [PF('hana', 960, 2.7, { ex: 'calm', turn: -.2 })] },
  52: { bg: 'clearing', ch: [RF(960, 2.1, { ex: 'worried', look: [.5, -.3] })] },
  53: { bg: 'clearing', ch: [R(760, 1000, .75, { pose: 'block', ex: 'focus', turn: .4 }), P('hana', 1500, 1000, .8, { pose: 'throw', ex: 'calm', turn: -.4 })], pebbles: 3 },
  54: { bg: 'hours', ch: [], chart: 1 },
  55: { bg: 'hours', ch: [], chart: 2 },
  56: { bg: 'clearing', ch: [RF(960, 2.2, { ex: 'determined', rim: '#fff2c0' })] },
  57: { bg: 'peak', ch: [P('hana', 760, 1000, .55, { ex: 'neutral', turn: .3 }), R(560, 1010, .46, { ex: 'awe', turn: .5 })], fg: 'peakfront' },
  58: { bg: 'peak', ch: [P('hana', 1300, 1060, .9, { pose: { la: [-8, 4], ra: [-100, 0], ll: [-3, 2], rl: [3, -2] }, ex: 'neutral', turn: -.4 }), R(700, 1070, .7, { ex: 'worried', turn: .4 })] },
  59: { bg: 'peak', ch: [R(960, 1000, .7, { pose: 'crushed', ex: 'pain' })], grav: 1, fg: 'peakfront', shake: .2 },
  60: { bg: 'peak', ch: [RF(960, 2.2, { ex: 'pain', hy: 560 })], grav: 1, sweat: 1 },
  61: { bg: 'peak', ch: [R(960, 1000, .7, { pose: 'kneel', ex: 'pain' })], grav: 2, fg: 'peakfront', gtext: 1 },
  62: { bg: 'weight', ch: [R(600, 720, .45, { ex: 'pain', pose: 'crushed' })] },
  63: { bg: 'peak', ch: [R(960, 1000, .7, { pose: 'walk', ex: 'determined', turn: .6 })], grav: 2, fg: 'peakfront', stomp: 1 },
  64: { bg: 'peak', ch: [R(800, 1010, .5, { pose: 'walk', ex: 'focus', turn: .6 })], grav: 1, fg: 'peakfront', stomp: 1, shake: .5 },
  65: { bg: 'peak', ch: [R(960, 990, .75, { pose: 'shrug', ex: 'happy' })], fg: 'peakfront', light: 1 },
  66: { bg: 'river', bo: {}, ch: [P('bo', 700, 1000, .8, { pose: 'point', ex: 'happy', turn: .5 }), R(450, 1010, .6, { ex: 'neutral', turn: .5 })] },
  67: { bg: 'river', bo: {}, ch: [], focus: [1100, 760], tag: ['WORLD RECORD: ~1,100 LB', 1100, 520] },
  68: { bg: 'river', bo: {}, ch: [R(870, 960, .62, { pose: 'push', ex: 'pain', turn: .7, rot: 10 * D }), P('bo', 1360, 960, .72, { pose: 'push', ex: 'pain', turn: -.7, rot: -10 * D })], sweat: 1 },
  69: { bg: 'river', bo: { noBoulder: 1 }, ch: [R(1000, 980, .8, { pose: 'lift', ex: 'determined' })], prop2: () => boulder(x, 1000, 520, .9), shake: .2 },
  70: { bg: 'river', bo: { noBoulder: 1 }, ch: [PF('bo', 960, 2.3, { ex: 'shock', turn: -.2 })] },
  71: { bg: 'river', bo: { noBoulder: 1 }, ch: [R(700, 990, .7, { pose: 'shrug', ex: 'laugh' }), P('bo', 1350, 1000, .72, { pose: 'shrug', ex: 'shock', rot: -40 * D })], splash: [1150, 850] },
  72: { bg: 'field', bo: { evening: 1 }, ch: [R(960, 820, .42, { pose: 'sit', ex: 'sad', turn: .3 })] },
  73: { bg: 'field', bo: { evening: 1 }, ch: [RF(960, 2.2, { ex: 'sad', rim: '#ffb070', light: .6 })] },
  74: { bg: 'kitchen', bo: { ghost: 1 }, ch: [P('mom', 1100, 1050, 1.1, { ex: 'smile', alpha: .5, blur: 1 })] },
  75: { bg: 'brain', ch: [], forget: 1 },
  76: { bg: 'carve', bo: { names: ['MOM'] }, ch: [] },
  77: { bg: 'river', bo: { noBoulder: 1 }, ch: [R(760, 960, .6, { pose: 'catch', ex: 'sad', turn: .6 })], prop: () => boulder(x, 1150, 960, 1.4) },
  78: { bg: 'hill', bo: {}, ch: [R(980, 640, .5, { pose: 'fight', ex: 'smirk', turn: .6, rot: -12 * D }), P('bo', 1300, 520, .55, { pose: 'fight', ex: 'happy', turn: -.6, rot: -12 * D })] },
  79: { bg: 'hill', bo: {}, ch: [PF('bo', 960, 2.3, { ex: 'shock', look: [.3, .8] })] },
  80: { bg: 'hill', bo: {}, ch: [P('bo', 960, 1150, 1.2, { pose: 'catch', ex: 'scared', dissolve: .5 })], motes: [960, 600] },
  81: { bg: 'hill', bo: {}, ch: [PF('bo', 960, 2.3, { ex: 'scared', dissolve: .3 })], motes: [960, 520] },
  82: { bg: 'hill', bo: {}, ch: [R(780, 770, .55, { pose: 'catch', ex: 'cry', turn: .6, rot: -12 * D })], motes: [1250, 400] },
  83: { bg: 'porch', ch: [PF('hana', 960, 2.6, { ex: 'scared', hy: 470 })] },
  84: { bg: 'hill', bo: {}, ch: [P('hana', 1000, 900, .9, { ex: 'sad', turn: -.3 }), R(640, 1000, .65, { ex: 'cry', turn: .5 })] },
  85: { bg: 'campfire', ch: [P('hana', 1300, 900, .8, { pose: 'sit', ex: 'sad', turn: -.5, light: .8 }), R(620, 920, .55, { pose: 'sit', ex: 'sad', turn: .5, light: -.8, rim: '#ffa060' })] },
  86: { bg: 'campfire', ch: [PF('hana', 1000, 2.6, { ex: 'sad', turn: -.3, light: .8 })] },
  87: { bg: 'sepia', ch: [P('younghana', 960, 600, .85, { ex: 'sleep' })], sepia: 1 },
  88: { bg: 'field', bo: { evening: 1, house: 1 }, ch: [] , focus: [1600, 560] },
  89: { bg: 'lab', bo: { red: 1, bodies: 1 }, ch: [] },
  90: { bg: 'campfire', ch: [PF('hana', 1000, 2.6, { ex: 'angry', turn: -.3, light: .8 })] },
  91: { bg: 'campfire', ch: [RF(960, 2.2, { ex: 'worried', rim: '#ffa060', light: -.8 })] },
  92: { bg: 'campfire', ch: [PF('hana', 1000, 2.6, { ex: 'smile', turn: -.3, light: .8 })] },
  93: { bg: 'campfire', ch: [P('hana', 1300, 900, .8, { pose: 'sit', ex: 'calm', turn: -.5 }), R(620, 920, .55, { pose: 'sit', ex: 'determined', turn: .5, rim: '#ffa060' })] },
  94: { bg: 'porch', ch: [P('hana', 1000, 860, 1.1, { ex: 'sad', turn: -.3, shake: 1 })] },
  95: { bg: 'clearing', ch: [R(560, 1000, .72, { pose: 'throw', ex: 'focus', turn: .5 }), P('hana', 1400, 1000, .9, { pose: 'catch', ex: 'sleep', turn: -.4 })], pebbles: 2 },
  96: { bg: 'clearing', ch: [PF('hana', 960, 2.7, { ex: 'calm', turn: -.2 })] },
  97: { bg: 'porch', bo: { cane: 1, leaves: 1 }, ch: [], focus: [1270, 640] },
  98: { bg: 'snowpeak', ch: [R(900, 760, .4, { pose: 'sit', ex: 'sleep' })] },
  99: { bg: 'redvalley', ch: [R(960, 1000, .3, { pose: 'fight', ex: 'focus' })], shake: .6 },
  100: { bg: 'redvalley', ch: [G(1100, 1300 , .95, { al: .4, ar: -.4, rise: 1 }), R(460, 1040, .3, { pose: 'fight', ex: 'shock', turn: .6 })], shake: .7 },
  101: { bg: 'storm', bo: { red: 1 }, ch: [], vale: 1 },
  102: { bg: 'storm', bo: { red: 1 }, ch: [G(1450, 1150, .75, { ar: -1.9 }), R(620, 1020, .7, { pose: 'run', ex: 'scared', turn: -.6 })], shake: .8, speed: 1 },
  103: { bg: 'storm', bo: { red: 1 }, ch: [R(960, 1060, .85, { pose: 'fight', ex: 'focus', turn: .4, rim: '#ff9a5a' })], speed: 1 },
  104: { bg: 'storm', bo: { red: 1 }, ch: [RF(960, 2.2, { ex: 'awe', rim: '#ff9a5a' })] },
  105: { bg: 'eye', bo: {}, ch: [RF(640, 7.5, { ex: 'focus', hy: 900, look: [.7, 0] })] },
  106: { bg: 'storm', bo: { red: 1 }, ch: [RF(960, 2.3, { ex: 'calm', rim: '#ff9a5a' })] },
  107: { bg: 'storm', bo: { red: 1 }, ch: [RF(960, 2.4, { ex: 'determined', rim: '#ff9a5a', scars: 1 })] },
  108: { bg: 'white', ch: [], ring: [960, 540], flashIn: 1 },
  109: { bg: 'redvalley', ch: [G(1200, 1250, .85, { crack: 1, al: .2, ar: -.1, crumble: 1 }), R(560, 1040, .5, { pose: 'catch', ex: 'calm', turn: .6 })], shake: .5, rubble: 1 },
  110: { bg: 'door', ch: [R(960, 880, .3, { pose: 'stand', ex: 'calm', alpha: .9, silhouette: 1 })] },
  111: { bg: 'podtop', bo: { red: 1 }, ch: [lying(1260, 580, 1.15, { ex: 'shock', look: [0, -.5] })], glass: 1, focus: [760, 580] },
  112: { bg: 'lab', bo: { red: 1 }, ch: [R(960, 1060, .85, { pose: 'sit', ex: 'pain', turn: .3 })] },
  113: { bg: 'motor', ch: [] },
  114: { bg: 'motor', ch: [] },
  115: { bg: 'lab', bo: { red: 1 }, ch: [RF(960, 2.2, { ex: 'smirk', rim: '#ff7070' })] },
  116: { bg: 'lab', bo: { red: 1 }, ch: [P('guard', 700, 1060, .85, { ex: 'angry', turn: .3 }), P('vale', 1000, 1060, .9, { pose: 'point', ex: 'angry', turn: .3 }), P('guard', 1300, 1060, .85, { ex: 'angry', turn: .3 })] },
  117: { bg: 'lab', bo: { red: 1 }, ch: [P('guard', 1250, 1070, 1.0, { pose: 'catch', ex: 'angry', turn: -.5 }), R(760, 1070, .85, { pose: 'block', ex: 'focus', turn: .5 })], speed: .6 },
  118: { bg: 'lab', bo: { red: 1 }, ch: [P('guard', 560, 1000, .8, { ex: 'pain', rot: -85 * D }), P('guard', 1400, 1010, .8, { ex: 'pain', rot: 85 * D }), R(960, 1040, .7, { pose: 'stand', ex: 'calm' })] },
  119: { bg: 'lab', bo: { n1: 1 }, ch: [R(960, 1040, .5, { pose: 'walk', ex: 'determined' })] },
  120: { bg: 'podtop', ch: [{ k: 'hanapod', X: 960, Y: 600, s: 1.5 }], glass: 1, dusty: 1 },
  121: { bg: 'podtop', ch: [{ k: 'hanapod', X: 960, Y: 560, s: 3.0, ex: 'laugh' }] },
  122: { bg: 'lab', bo: {}, ch: [P('bo', 1200, 1080, 1.0, { pose: { la: [-10, 4], ra: [150, 30], ll: [-60, -60], rl: [60, 60] }, ex: 'sleep' }), R(640, 1060, .75, { ex: 'happy', turn: .5 })] },
  123: { bg: 'school', ch: [R(960, 1000, .5, { pose: 'walk', ex: 'calm', turn: .6 })] },
  124: { bg: 'gym', ch: [R(900, 980, .62, { rot: -78 * D, pose: 'push', ex: 'determined' }), ...KIDS(960, .62, 'neutral')] },
  125: { bg: 'gym', ch: [R(800, 1000, .85, { pose: { la: [-8, 4], ra: [175, 20], ll: [-3, 2], rl: [3, -2], hr: 'open' }, ex: 'calm', turn: .3 })], ball: [760, 300] },
  126: { bg: 'gym', ch: KIDS(1000, .8, 'shock') },
  127: { bg: 'bus', ch: [R(420, 1000, .5, { pose: 'wave', ex: 'happy', turn: .4 })] },
  128: { bg: 'kitchen', bo: {}, ch: [P('mom', 1200, 1080, 1.1, { pose: 'hug', ex: 'smile', turn: -.4, talk: 1 }), R(700, 1080, .8, { ex: 'cry', turn: .5 })] },
  129: { bg: 'window', ch: [] },
  130: { bg: 'field', bo: {}, ch: [R(960, 960, .35, { pose: 'stand', ex: 'calm' })] },
  131: { bg: 'cta', ch: [R(560, 1060, .9, { pose: 'wave', ex: 'happy', turn: .4 })], bubbles: 1 },
  132: { bg: 'cta', ch: [R(560, 1060, .9, { pose: 'point', ex: 'smile', turn: .5 })], sub: 1 },
  133: { bg: 'cta', ch: [R(960, 1060, .9, { pose: 'wave', ex: 'happy' })], endcard: 1 },
};

// ---------- кэш фонов ----------
const CACHE = new Map();
function bgCanvas(key, bo) { const id = key + JSON.stringify(bo || {}); if (CACHE.has(id)) return CACHE.get(id); const c = document.createElement('canvas'); c.width = W; c.height = H; const cx = c.getContext('2d'); BG[key](cx, bo || {}); CACHE.set(id, c); return c; }
// зерно + «бумага»
const GRAIN = document.createElement('canvas'); GRAIN.width = 512; GRAIN.height = 512; { const g = GRAIN.getContext('2d'), id = g.createImageData(512, 512); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }
const PAPER = document.createElement('canvas'); PAPER.width = W; PAPER.height = H; { const g = PAPER.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.filter = 'blur(18px)'; for (let i = 0; i < 500; i++) { const v = 100 + rnd(i) * 56 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(rnd(i * 3) * W, rnd(i * 7) * H, 40 + rnd(i * 5) * 160, 20 + rnd(i * 9) * 80, rnd(i * 2) * 3, 0, 7); g.fill(); } }

// ---------- рисование персонажа ----------
function drawChar(c, lt, line, idx) {
  x.save(); x.translate(c.X, c.Y); if (c.rot) x.rotate(c.rot); x.scale(c.s, c.s); if (c.alpha !== undefined) x.globalAlpha = c.alpha; if (c.blur) x.filter = 'blur(6px)';
  const speaking = line && line.o.who && /"/.test(line.text) && ((c.k === 'rex' && line.o.who === 'rex') || (c.k === 'p' && c.w === line.o.who) || (c.k === 'hanapod' && line.o.who === 'hana'));
  const o = { ...c, t: lt + idx * .37, talk: speaking || c.talk, seed: idx };
  if (c.shake) x.translate(Math.sin(lt * 40) * 3, 0);
  if (c.silhouette) x.filter = 'brightness(0)';
  if (c.k === 'rex') rex(x, o);
  else if (c.k === 'p') { if (c.dissolve) { x.globalAlpha = 1 - c.dissolve * cl(lt / 3) * .8; } person(x, c.w, o); }
  else if (c.k === 'giant') { if (c.rise) x.translate(0, (1 - ease(lt / 3)) * 500); giant(x, { ...o, t: lt }); }
  else if (c.k === 'hanapod') { x.rotate(-Math.PI / 2); const S2 = PEOPLE.hana; x.scale(1, 1); headHuman(x, 0, 0, { ...S2, head: 1.2 }, exOf(c.ex || 'sleep'), o, o.t, 0); }
  x.restore();
}
function fistAt(X, Y, s, k, lt) { x.save(); const p = k === 'come' ? ease(lt / 2.2) : 1; x.translate(mix(X + 700, X, p), Y); x.scale(s, s);
  const rock = '#6d6256'; x.fillStyle = '#4a4139'; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(140, -90); x.lineTo(900, -140); x.lineTo(900, 140); x.lineTo(140, 90); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = rock; x.beginPath(); x.roundRect(-120, -140, 280, 280, 50); x.fill(); x.stroke(); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 5; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-120, -70 + i * 70); x.lineTo(-40, -70 + i * 70); x.stroke(); } x.restore(); }

// ---------- оверлеи ----------
function yearTag(o, lt) { if (o.y === undefined && !o.clock) return; const a = cl(lt * 2.5); x.save(); x.globalAlpha = a; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 12; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
  let yy = H - 70; if (o.clock) { const s = String(o.clock).toUpperCase() + ' OUTSIDE', n = Math.floor(cl(lt * 1.6) * s.length + .99); x.font = '600 34px "DejaVu Sans Mono", monospace'; x.fillText(s.slice(0, n), 72, yy); yy -= 52; }
  if (o.y !== undefined) { x.font = '700 76px "DejaVu Sans Mono", monospace'; x.letterSpacing = '6px'; x.fillText('YEAR ' + o.y, 68, yy); } x.restore(); }
function chart(kind, lt) { const p = ease(lt / 2); x.save(); x.font = '900 56px Inter, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
  const rows = kind === 1 ? [['EXPERT', 10000, '#5fb3ff']] : [['EXPERT', 10000, '#5fb3ff'], ['100 YEARS', 876000, '#ff6a4a']]; const max = kind === 1 ? 12000 : 876000;
  rows.forEach(([n, v, c], i) => { const y = 380 + i * 260, w = Math.max(8, 1300 * v / max * (i === rows.length - 1 ? p : 1)); x.fillStyle = '#fff'; x.fillText(n, 260, y - 80);
    x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.roundRect(260, y - 40, w, 90, 20); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillText(Math.round(v * (i === rows.length - 1 ? p : 1)).toLocaleString('en-US') + ' HOURS', 300 + Math.min(w, 1000), y + 5); });
  x.restore(); }
function gravRings(n, lt) { x.save(); x.strokeStyle = 'rgba(255,230,180,.45)'; x.lineWidth = 6; for (let i = 0; i < 5 * n; i++) { const q = (lt * .7 + i / (5 * n)) % 1; x.globalAlpha = (1 - q) * .7; x.beginPath(); x.ellipse(960, 960, 600 * (1 - q) + 40, 120 * (1 - q) + 10, 0, 0, 7); x.stroke(); } x.restore();
  x.save(); x.globalAlpha = .18; x.fillStyle = '#3a3020'; for (let i = 0; i < 40; i++) { const q = (lt * 1.6 + rnd(i)) % 1; x.fillRect(rnd(i * 3) * W, q * H, 3, 40); } x.restore(); }
function pebbleRain(n, lt) { for (let i = 0; i < 4 * n; i++) { const q = (lt * (1.1 + rnd(i) * .5) + rnd(i * 3)) % 1, sx = 1350, sy = 600, ex = 650 + rnd(i * 5) * 150, ey = 520 + rnd(i * 7) * 260; pebble(x, mix(sx, ex, q), mix(sy, ey, q) - Math.sin(q * Math.PI) * 120, 10); } }
function motes(X, Y, lt) { x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const q = (lt * .3 + rnd(i)) % 1; x.fillStyle = `rgba(255,255,230,${(1 - q) * .9})`; x.beginPath(); x.arc(X + (rnd(i * 3) - .5) * 500 + q * 200, Y + (rnd(i * 5) - .5) * 500 - q * 400, 3 + rnd(i * 7) * 5, 0, 7); x.fill(); } x.restore(); }
function bubbles(lt) { const B = ['Speed!!', 'Infinite cardio', 'Lifting a car', 'Learning every language', 'Piano', 'Sleep 😴']; B.forEach((s, i) => { const a = cl((lt - i * .45) * 3); if (a <= 0) return; const X = 1050 + (i % 2) * 420, Y = 220 + Math.floor(i / 2) * 230;
  x.save(); x.translate(X, Y); x.scale(a, a); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.roundRect(-190, -60, 380, 120, 30); x.fill(); x.stroke(); x.fillStyle = '#222'; x.font = '800 38px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 0); x.restore(); }); }
function subBtn(lt) { const pr = lt > 2.2, a = cl(lt * 3); x.save(); x.translate(1300, 540); x.scale(a * (pr && lt < 2.45 ? .9 : 1), a); x.fillStyle = pr ? '#606060' : '#e1251b'; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.roundRect(-300, -80, 600, 160, 80); x.fill(); x.stroke();
  x.fillStyle = '#fff'; x.font = '900 64px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(pr ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 4); x.restore();
  if (lt > 1.4) { const q = ease((lt - 1.4) / .8); x.save(); x.translate(mix(1700, 1320, q), mix(900, 560, q)); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 90); x.lineTo(24, 68); x.lineTo(44, 110); x.lineTo(60, 100); x.lineTo(40, 60); x.lineTo(72, 60); x.closePath(); x.fill(); x.stroke(); x.restore(); } }
function endCard(lt) { x.save(); x.globalAlpha = cl(lt); for (const [X, lab] of [[420, 'NEXT VIDEO'], [1500, 'BEST VIDEO']]) { x.fillStyle = 'rgba(0,0,0,.35)'; x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.roundRect(X - 330, 300, 660, 372, 24); x.fill(); x.stroke();
  x.fillStyle = '#fff'; x.font = '800 48px Inter, sans-serif'; x.textAlign = 'center'; x.fillText(lab, X, 486); } x.restore(); }
function vale(lt) { x.save(); x.globalAlpha = .55 + Math.sin(lt * 9) * .05; x.globalCompositeOperation = 'screen'; x.translate(960, 420); x.scale(4.2, 4.2); headHuman(x, 0, 0, PEOPLE.vale, exOf('smirk'), { talk: 1 }, lt, 0); x.restore();
  x.save(); x.strokeStyle = 'rgba(255,120,120,.25)'; x.lineWidth = 3; for (let i = 0; i < 40; i++) { const y = (i * 27 + lt * 80) % H; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.restore(); }
const GRADE = { storm: ['#ff5a2a', .10, 'soft-light'], lab: ['#2ab0ff', .10, 'soft-light'], field: ['#ffd27a', .12, 'soft-light'], campfire: ['#ff8a3a', .14, 'soft-light'], sepia: ['#c89a5a', .35, 'color'], hill: ['#ffe6a0', .06, 'soft-light'], redvalley: ['#ff3a1a', .12, 'soft-light'], podtop: ['#2ab0ff', .08, 'soft-light'] };

// ---------- раскадровка по времени ----------
const SH = [];
LINES.forEach((l, i) => { const t0 = l.start - (i ? 0 : l.start), t1 = l.next, d = t1 - t0, img = l.o.img; const base = { line: l, img, sh: S[img] || { bg: 'black', ch: [] } };
  if (d > 4.4 && !(base.sh.chart)) { const m = t0 + d * (d > 7.5 ? .38 : .5); SH.push({ ...base, t0, t1: m, sub: 0 }); if (d > 7.5) { const m2 = t0 + d * .7; SH.push({ ...base, t0: m, t1: m2, sub: 1 }); SH.push({ ...base, t0: m2, t1, sub: 2 }); } else SH.push({ ...base, t0: m, t1, sub: 1 }); }
  else SH.push({ ...base, t0, t1, sub: 0 }); });
function camFor(sh, k, lt) { const c = sh.line.o.cam || 'in', S1 = sh.sh, f = S1.focus || (S1.ch[0] ? headPos(S1.ch[0]) : [W / 2, H / 2]);
  let z = 1, cx = W / 2, cy = H / 2; const e = ease(k);
  if (c === 'in' || c === 'face') { z = mix(1.0, c === 'face' ? 1.12 : 1.1, e); cx = mix(W / 2, f[0], .25 * e); cy = mix(H / 2, f[1], .25 * e); }
  else if (c === 'out') { z = mix(1.12, 1.0, e); cx = mix(f[0], W / 2, e) * .3 + W / 2 * .7; cy = mix(f[1], H / 2, e) * .3 + H / 2 * .7; }
  else if (c === 'l') { z = 1.08; cx = mix(W / 2 + 60, W / 2 - 60, e); }
  else if (c === 'r') { z = 1.08; cx = mix(W / 2 - 60, W / 2 + 60, e); }
  else if (c === 'up') { z = 1.1; cy = mix(H / 2 + 40, H / 2 - 40, e); }
  else if (c === 'down') { z = 1.1; cy = mix(H / 2 - 40, H / 2 + 40, e); }
  if (sh.sub === 1) { z *= 1.32; cx = mix(cx, f[0], .55); cy = mix(cy, f[1], .55); }
  if (sh.sub === 2) { z *= 1.12; cx = mix(cx, f[0], .2) - 40; }
  // не вылезать за кадр
  const hw = W / 2 / z, hh = H / 2 / z; cx = cl(cx, hw, W - hw); cy = cl(cy, hh, H - hh);
  const shk = S1.shake || 0, jx = shk ? Math.sin(lt * 63) * 12 * shk : 0, jy = shk ? Math.cos(lt * 51) * 9 * shk : 0;
  return [z, cx + jx, cy + jy]; }
function headPos(c) { if (c.k === 'rex') return [c.X, c.Y - 515 * c.s]; if (c.k === 'p') { const S2 = PEOPLE[c.w]; return [c.X, c.Y - (600 + 62 * S2.head) * S2.H / 700 * c.s]; } if (c.k === 'giant') return [c.X, c.Y - 1100 * c.s]; return [c.X, c.Y]; }

function renderAt(t) {
  let si = SH.findIndex(s => t >= s.t0 && t < s.t1); if (si < 0) si = SH.length - 1; const sh = SH[si], S1 = sh.sh, lt = t - sh.t0, k = (t - sh.t0) / (sh.t1 - sh.t0), lineT = t - sh.line.start;
  x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  const [z, cx, cy] = camFor(sh, k, lt); x.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);
  x.drawImage(bgCanvas(S1.bg, S1.bo), 0, 0); if (ANIM[S1.bg]) ANIM[S1.bg](x, lineT, S1.bo || {});
  if (S1.clock) { x.save(); x.translate(W / 2, H / 2 - 40); const mm = lineT * .5; x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = 18; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(mm * .08) * 150, -Math.cos(mm * .08) * 150); x.stroke(); x.lineWidth = 10; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(mm) * 220, -Math.cos(mm) * 220); x.stroke(); x.restore(); }
  if (S1.prop) S1.prop(lineT);
  if (S1.grav) gravRings(S1.grav, lineT);
  S1.ch.forEach((c, i) => drawChar(c, lineT, sh.line, i));
  if (S1.prop2) S1.prop2(lineT);
  if (S1.fg) BG[S1.fg](x, {});
  if (S1.glass) { podGlass(x, W / 2, H / 2 + 40, 1.25, S1.fogIn ? ease(lineT / 3) : (S1.dusty ? .5 : .1), S1.bo && S1.bo.red); }
  if (S1.fist) fistAt(S1.fist.X, S1.fist.Y, S1.fist.s, S1.fist.k, lineT);
  if (S1.ring) { for (let i = 0; i < 3; i++) { const q = cl((lineT - i * .12) * 1.4); x.strokeStyle = `rgba(255,255,255,${1 - q})`; x.lineWidth = 20 * (1 - q) + 2; x.beginPath(); x.arc(S1.ring[0], S1.ring[1], 60 + q * 700, 0, 7); x.stroke(); } }
  if (S1.speed) { x.save(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineCap = 'round'; for (let i = 0; i < 22; i++) { const y = rnd(i) * H, l = 200 + rnd(i + 9) * 400, xx = ((rnd(i + 3) * W - lineT * 3000 * S1.speed) % (W + l) + W + l) % (W + l) - l; x.lineWidth = 3 + rnd(i + 5) * 5; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + l, y); x.stroke(); } x.restore(); }
  if (S1.pebbles) pebbleRain(S1.pebbles, lineT);
  if (S1.motes) motes(S1.motes[0], S1.motes[1], lineT);
  if (S1.pour) { x.save(); x.strokeStyle = 'rgba(140,190,230,.8)'; x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(S1.pour[0] - 60, S1.pour[1]); x.quadraticCurveTo(S1.pour[0] - 200, S1.pour[1] + 200, S1.pour[0] - 260, S1.pour[1] + 420); x.stroke(); x.restore(); }
  if (S1.splash) { x.save(); x.fillStyle = 'rgba(210,235,255,.85)'; for (let i = 0; i < 30; i++) { const q = (lineT * .8 + rnd(i)) % 1; x.beginPath(); x.arc(S1.splash[0] + (rnd(i * 3) - .5) * 600 * q, S1.splash[1] - Math.sin(q * Math.PI) * 400 * rnd(i * 5), 14 * (1 - q) + 4, 0, 7); x.fill(); } x.restore(); }
  if (S1.rubble) { x.save(); for (let i = 0; i < 40; i++) { const q = (lineT * .5 + rnd(i)) % 1; x.fillStyle = '#6d6256'; x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.rect(1000 + rnd(i * 3) * 500, 200 + q * 900, 30 + rnd(i) * 40, 24 + rnd(i * 2) * 30); x.fill(); x.stroke(); } x.restore(); dust(x, lineT, 80, '220,180,150', .5, -60); }
  if (S1.ball) { const q = ease(lineT / 1.2); x.fillStyle = '#e07a2a'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.arc(mix(1700, S1.ball[0] + 40, q), mix(200, S1.ball[1] - 210, q), 42, 0, 7); x.fill(); x.stroke(); }
  if (S1.sweat) { x.fillStyle = '#a9dcff'; for (let i = 0; i < 4; i++) { const q = (lineT * 1.4 + i / 4) % 1, f = headPos(S1.ch[0]); x.globalAlpha = 1 - q; x.beginPath(); x.ellipse(f[0] + (i - 1.5) * 90 * S1.ch[0].s, f[1] - 40 * S1.ch[0].s + q * 160 * S1.ch[0].s, 7 * S1.ch[0].s, 12 * S1.ch[0].s, 0, 0, 7); x.fill(); } x.globalAlpha = 1; }
  if (S1.stomp && (lineT % 1.1) < .25) { x.strokeStyle = 'rgba(255,240,200,.7)'; x.lineWidth = 8; x.beginPath(); x.ellipse(S1.ch[0].X, S1.ch[0].Y, 140 + (lineT % 1.1) * 600, 30 + (lineT % 1.1) * 120, 0, 0, 7); x.stroke(); }
  if (S1.gtext) { const n = Math.min(3, Math.floor(lineT / 1.3)); const s = ['×20', '×50', '×100'][n]; x.save(); x.font = '900 150px Inter, sans-serif'; x.textAlign = 'center'; x.lineWidth = 16; x.strokeStyle = INK; x.strokeText(s, 960, 300); x.fillStyle = '#ffd24a'; x.fillText(s, 960, 300); x.restore(); }
  if (S1.tag) { x.save(); x.font = '900 70px Inter, sans-serif'; x.textAlign = 'center'; x.lineWidth = 12; x.strokeStyle = INK; x.strokeText(S1.tag[0], S1.tag[1], S1.tag[2]); x.fillStyle = '#fff'; x.fillText(S1.tag[0], S1.tag[1], S1.tag[2]); x.restore(); }
  if (S1.forget) { motes(700, 540, lineT); }
  // экранные слои
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (S1.chart) chart(S1.chart, lineT);
  if (S1.vale) vale(lineT);
  if (S1.bubbles) bubbles(lineT);
  if (S1.sub) subBtn(lineT);
  if (S1.endcard) endCard(lineT);
  const gr = GRADE[S1.bg]; if (gr) { x.save(); x.globalCompositeOperation = gr[2]; x.globalAlpha = gr[1] * 3; x.fillStyle = gr[0]; x.fillRect(0, 0, W, H); x.restore(); }
  if (S1.light) { x.fillStyle = `rgba(255,255,240,${.25 * (1 - cl(lineT))})`; x.fillRect(0, 0, W, H); }
  x.save(); x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .35; x.drawImage(PAPER, 0, 0); x.restore();
  const V = x.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.0); V.addColorStop(0, 'rgba(0,0,0,0)'); V.addColorStop(1, 'rgba(10,5,20,.55)'); x.fillStyle = V; x.fillRect(0, 0, W, H);
  x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = .07; const gx = (Math.floor(t * 24) * 137) % 512, gy = (Math.floor(t * 24) * 251) % 512; x.fillStyle = x.createPattern(GRAIN, 'repeat'); x.translate(-gx, -gy); x.fillRect(gx, gy, W, H); x.restore();
  yearTag(sh.line.o, lineT);
  // переходы
  if (S1.flashIn) { x.fillStyle = `rgba(255,255,255,${1 - cl(lt / .5)})`; x.fillRect(0, 0, W, H); }
  if (S1.bg === 'black' || t > END - 1.2) { x.fillStyle = `rgba(0,0,0,${S1.bg === 'black' ? 1 : cl((t - (END - 1.2)) / 1.2)})`; x.fillRect(0, 0, W, H); }
  if (t < .6) { x.fillStyle = `rgba(0,0,0,${1 - t / .6})`; x.fillRect(0, 0, W, H); }
}
window.frame = t => renderAt(t);
window.SHOTS = SH.map(s => +s.t0.toFixed(2));
window.IMGT = Object.fromEntries(SH.filter(s => s.sub === 0).map(s => [s.img, +(s.t0 + .9).toFixed(2)]));
window.done = true;
