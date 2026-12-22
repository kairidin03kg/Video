// Раскадровка: 53 кадра, у каждого ключевой кадр начала (k[0]) и конца (k[1]).
// Тучка: tu.at=[x,z] (на земле) или pos; ry — куда смотрит (0 = +Z). Камера/цель: см. pt() в board.js.
const PI = Math.PI;
const W = PI / 2, E = -PI / 2, HILL = Math.atan2(-122, -130); // направление на холм Кобаякавы от передовой
// --- позы
const stand = (o = {}) => Object.assign({ armL: [0, 0, .2], armR: [0, 0, -.2] }, o);
const lying = (face) => ({ face, armL: [0, 0, .5], armR: [0, 0, -.5], legL: [0, 0, .08], legR: [0, 0, -.08] });
const sit = (o = {}) => Object.assign({ drop: -.13, legL: [-1.45, 0, .15], legR: [-1.45, 0, -.15], kneeL: .1, kneeR: .1, armL: [-.2, 0, .6], armR: [-.2, 0, -.6], elbowL: .3, elbowR: .3 }, o);
const run = (ph, o = {}) => { const s = Math.sin(ph); return Object.assign({ body: [.28, 0, 0], legL: [-.95 * s, 0, 0], legR: [.95 * s, 0, 0], kneeL: s > 0 ? .35 : 1.3, kneeR: s > 0 ? 1.3 : .35, armL: [.9 * s, 0, .3], armR: [-.9 * s, 0, -.3], elbowL: 1.3, elbowR: 1.3, drop: -.015 }, o); };
const onSwords = (o = {}) => Object.assign({ armL: [-.55, .2, .15], elbowL: 1.15, gripL: 1, handL: [0, 0, -.3] }, o);
const F = (o) => o; // лицо
const scared = { lookX: 0, brow: .9, browIn: -.5, mouth: 'o', open: .15 };
const C = (o) => o; // облако
const CAMP = [0, 0], EDGE = [0, -14], FRONT = [-8, -150];

export const SHOTS = [
// ===== СЦЕНА 1 — ХУК
{ n: 1, t: '00:00–00:01', name: 'Глаза открываются', camera: 'очень быстрый наезд', voice: '', env: 'main', preset: 'morning', k: [
  { tu: { at: CAMP, dy: .14, rx: -PI / 2, pose: lying({ blink: 1, mouth: 'flat' }) }, cam: { t: [0, .72, -.5] }, look: { t: [0, .14, -.69] }, up: [0, 0, -1], fov: 30 },
  { tu: { at: CAMP, dy: .14, rx: -PI / 2, pose: lying({ blink: 0, brow: .8, lookX: -.8, mouth: 'o', open: .1 }), }, cam: { t: [0, .56, -.52] }, look: { t: [0, .14, -.69] }, up: [0, 0, -1], fov: 30 } ] },
{ n: 2, t: '00:01–00:02', name: 'Лежит в доспехах, рядом катана', camera: 'отъезд, затем сдвиг вбок', voice: '«Ты просыпаешься в 1600 году».', env: 'main', preset: 'morning', k: [
  { tu: { at: CAMP, dy: .14, rx: -PI / 2, pose: lying({ lookX: -.8, brow: .8, mouth: 'o', open: .1 }) }, show: ['katana'], cam: { t: [0, .52, -.55] }, look: { t: [0, .14, -.69] }, up: [0, 0, -1], fov: 30 },
  { tu: { at: CAMP, dy: .14, rx: -PI / 2, pose: Object.assign(lying({ lookX: -.6, brow: .9, browIn: -.3, mouth: 'o', open: .3 }), { head: [0, -.85, 0] }) }, show: ['katana'], cam: { t: [.9, 1.2, .9] }, look: { t: [-.1, .1, -.3] }, fov: 38 } ] },
{ n: 3, t: '00:02–00:03', name: 'Испуганные глаза → таймер', camera: 'наезд к лицу, склейка на таймер', voice: '«Через 6 часов тебя попытаются убить 80 тысяч человек».', env: 'main', preset: 'morning', k: [
  { tu: { at: CAMP, ry: PI, pose: sit({ face: F({ ...scared, lookX: 0 }), cloud: C({ grey: .3 }) }) }, cam: { t: [0, .62, 1.05] }, look: { t: [0, .52, 0] }, fov: 32 },
  { tu: { at: CAMP, ry: PI, pose: sit({ face: F({ ...scared, lookX: .9, lookY: .2 }), head: [-.1, .25, 0], cloud: C({ grey: .4 }) }) }, cam: { t: [0, .56, .75] }, look: { t: [0, .52, 0] }, fov: 32, timer: '06:00:00' } ] },
// ===== СЦЕНА 2 — ТЫ САМУРАЙ
{ n: 4, t: '00:03–00:04', name: 'Общий план лагеря', camera: 'быстрое снижение сверху', voice: '«Ты самурай».', env: 'main', preset: 'morning', k: [
  { tu: { at: [0, -2], ry: PI, pose: stand({ face: F({ brow: .5 }) }) }, cam: { g: [-12, 45, -48] }, look: { g: [0, 0, 6] }, fov: 50, shadowR: 60, timer: '05:59:57' },
  { tu: { at: [0, -2], ry: PI, pose: stand({ face: F({ brow: .5 }), head: [-.1, 0, 0] }) }, cam: { t: [.4, .9, 3.2] }, look: { t: [0, .55, 0] }, fov: 38 } ] },
{ n: 5, t: '00:04–00:05', name: 'Касается нагрудника', camera: 'средне-крупно, наезд', voice: '', env: 'main', preset: 'morning', k: [
  { tu: { at: [0, -2], ry: PI, pose: stand({ head: [.45, 0, 0], face: F({ lookY: -.8, brow: .4 }), armR: [-.6, 0, -.3], elbowR: .9 }) }, cam: { t: [.5, .85, 1.5] }, look: { t: [0, .55, 0] }, fov: 34 },
  { tu: { at: [0, -2], ry: PI, pose: stand({ head: [.5, 0, 0], face: F({ lookY: -.9, brow: .6, mouth: 'o', open: .1 }), armR: [-1.1, .5, .1], elbowR: 1.9 }) }, cam: { t: [.38, .8, 1.15] }, look: { t: [0, .55, 0] }, fov: 34 } ] },
{ n: 6, t: '00:05–00:06', name: 'Деталь доспеха', camera: 'проезд по доспеху сверху вниз', voice: '«Твои доспехи весят около двадцати килограммов».', env: 'main', preset: 'morning', k: [
  { tu: { at: [0, -2], ry: PI, pose: stand({ head: [.5, 0, 0] }) }, cam: { t: [.12, .6, .5] }, look: { t: [0, .42, 0] }, fov: 30 },
  { tu: { at: [0, -2], ry: PI, pose: stand({ head: [.5, 0, 0], armL: [0, 0, .45] }) }, cam: { t: [.42, .55, .3] }, look: { t: [.16, .43, 0] }, fov: 30 } ] },
{ n: 7, t: '00:06–00:08', name: 'Помощник затягивает шнуры, шаг для равновесия', camera: 'проезд сбоку → низкий ракурс', voice: '', env: 'main', preset: 'morning', star: 1, k: [
  { tu: { at: [0, -2], ry: PI, pose: stand({ body: [.28, 0, 0], armL: [-.4, 0, 1.0], armR: [-.4, 0, -1.0], elbowL: .4, elbowR: .4, face: F({ mouth: 'o', open: .4, brow: .9, browIn: -.4 }), cloud: C({ expand: .4 }) }) },
    helper: { at: [0, -1.45], ry: PI, pose: { chest: [.55, 0, 0], armL: [-1.0, 0, .1], armR: [-1.0, 0, -.1], elbowL: .7, elbowR: .7, head: [.2, 0, 0] } }, cam: { t: [2.3, .95, .4] }, look: { t: [0, .7, -.2] }, fov: 38 },
  { tu: { at: [0, -2.15], ry: PI, pose: stand({ legL: [-.5, 0, .05], kneeL: .25, legR: [.15, 0, -.05], face: F({ brow: .3, smile: .6 }) }) },
    helper: { at: [0, -1.45], ry: PI, pose: { chest: [.25, 0, 0], armL: [-.4, 0, .1], armR: [-.4, 0, -.1], elbowL: .5, elbowR: .5 } }, cam: { t: [.6, .32, 1.9] }, look: { t: [0, .75, 0] }, fov: 38 } ] },
{ n: 8, t: '00:08–00:09', name: 'Поправляет шлем, облако из макушки', camera: 'подъём камеры снизу вверх', voice: '', env: 'main', preset: 'morning', k: [
  { tu: { at: [0, -2], ry: PI, pose: stand({ armL: [-2.5, 0, .55], armR: [-2.5, 0, -.55], elbowL: 1.5, elbowR: 1.5, face: F({ lookY: .8, brow: .5 }), cloud: C({ expand: -.2 }) }) }, cam: { t: [0, .55, .95] }, look: { t: [0, .82, 0] }, fov: 34 },
  { tu: { at: [0, -2], ry: PI, pose: stand({ armL: [-2.7, 0, .6], armR: [-2.7, 0, -.6], elbowL: 1.4, elbowR: 1.4, face: F({ lookY: .5, smile: .8 }), cloud: C({ expand: .5, bright: .4 }) }) }, cam: { t: [0, .95, .85] }, look: { t: [0, .9, 0] }, fov: 34 } ] },
{ n: 9, t: '00:09–00:11', name: 'Два меча на левом бедре', camera: 'крупно, горизонтальное движение', voice: '«Два меча — знак самурая».', env: 'main', preset: 'morning', k: [
  { tu: { at: [0, -2], ry: PI, pose: stand({ head: [.55, .35, 0], face: F({ lookY: -.8, lookX: .6 }) }) }, cam: { t: [.55, .32, .55] }, look: { t: [.12, .25, 0] }, fov: 32 },
  { tu: { at: [0, -2], ry: PI, pose: onSwords({ head: [.55, .35, 0], face: F({ lookY: -.8, lookX: .6, smile: .7 }) }) }, cam: { t: [.25, .34, .72] }, look: { t: [.1, .26, 0] }, fov: 32 } ] },
{ n: 10, t: '00:11–00:12', name: 'Уверенная стойка', camera: 'облёт на 180°', voice: '', env: 'main', preset: 'morning', k: [
  { tu: { at: [0, -2], ry: PI, pose: onSwords({ armR: [0, 0, -.35], head: [-.15, 0, 0], face: F({ brow: -.2, browIn: .4, smile: .7 }), cloud: C({ bright: .4 }) }) }, cam: { t: [0, .7, 2.1] }, look: { t: [0, .5, 0] }, fov: 38 },
  { tu: { at: [0, -2], ry: PI, pose: onSwords({ armR: [0, 0, -.35], head: [-.15, 0, 0], face: F({ brow: -.2, browIn: .4, smile: .7 }), cloud: C({ bright: .4 }) }) }, cam: { t: [-1.5, .75, -1.5] }, look: { t: [0, .5, 0] }, fov: 38 } ] },
{ n: 11, t: '00:12–00:14', name: 'Склад риса, чиновник отмеряет рис', camera: 'проезд вперёд внутрь здания', voice: '«А зарплату тебе платят…»', env: 'store', preset: 'store', star: 1, k: [
  { tu: { pos: [0, 0, .75], ry: PI, pose: stand({ face: F({ brow: .3 }) }) }, cam: [0, 1.75, 3.3], look: [0, .8, -.6], fov: 50, focus: [0, 0, 0], shadowR: 6 },
  { tu: { pos: [0, 0, .75], ry: PI, pose: stand({ face: F({ brow: 1.1, mouth: 'o', open: .5 }), cloud: C({ expand: .9 }) }) }, official: { drop: -.55, legL: [-1.5, 0, .2], legR: [-1.5, 0, -.2], kneeL: 2.6, kneeR: 2.6, armR: [-1.1, 0, .2], elbowR: .9, armL: [-1.0, 0, -.2], elbowL: .9, chest: [.15, 0, 0] }, cam: [-1.0, 1.55, -2.5], look: [0, .6, .75], fov: 40, focus: [0, 0, 0], shadowR: 6 } ] },
{ n: 12, t: '00:14–00:15', name: 'Рис сыплется в меру', camera: 'макро, движение вниз', voice: '«…рисом».', env: 'store', preset: 'store', k: [
  { stream: 1, rice: .2, cam: [.5, .8, .1], look: [.25, .62, -.25], fov: 30, focus: [0, 0, 0], shadowR: 6 },
  { stream: 1, rice: .9, cam: [.45, .7, .02], look: [.25, .55, -.25], fov: 30, focus: [0, 0, 0], shadowR: 6 } ] },
{ n: 13, t: '00:15–00:16', name: 'Растерянно смотрит на меру риса', camera: 'средний план', voice: '', env: 'store', preset: 'store', k: [
  { tu: { pos: [0, 0, .75], ry: PI, pose: stand({ masu: 1, armR: [-1.5, 0, -.15], elbowR: 1.2, handR: [.3, 0, 0], face: F({ lookX: .4, lookY: -.3, browL: .9, browR: -.3, mouth: 'flat' }) }) }, cam: [.15, .95, -.75], look: [0, .65, .75], fov: 34, focus: [0, 0, 0], shadowR: 6 },
  { tu: { pos: [0, 0, .75], ry: PI, pose: stand({ masu: 1, armR: [-1.75, 0, -.1], elbowR: 1.25, handR: [.3, 0, 0], head: [0, 0, .2], face: F({ lookX: -.6, lookY: .7, browL: 1, browR: -.4, mouth: 'flat' }) }) }, cam: [.15, .95, -.6], look: [0, .68, .75], fov: 34, focus: [0, 0, 0], shadowR: 6 } ] },
{ n: 14, t: '00:16–00:17', name: 'Огромное поле, тысячи воинов', camera: 'стремительный отлёт назад и вверх', voice: '', env: 'main', preset: 'morning', k: [
  { armies: ['pre', 'koba'], cam: { g: [-26, 1.4, -128] }, look: { g: [-38, 1.4, -134] }, fov: 40, focus: { g: [-36, 0, -132] }, shadowR: 30 },
  { armies: ['pre', 'koba'], cam: { g: [0, 95, 10] }, look: { g: [-10, 0, -175] }, fov: 52, focus: { g: [0, 0, -160] }, shadowR: 200 } ] },
{ n: 15, t: '00:17–00:18', name: 'Тучка на холме видит армии', camera: 'из-за спины', voice: '', env: 'main', preset: 'morning', k: [
  { armies: ['pre', 'koba'], tu: { at: EDGE, ry: PI, pose: stand({ face: F({}) }) }, cam: { t: [.5, .95, -1.7] }, look: { t: [-.1, .72, 0] }, fov: 42, shadowR: 20 },
  { armies: ['pre', 'koba'], tu: { at: EDGE, ry: PI, pose: stand({ head: [-.05, .1, 0], face: F({ brow: .7 }), cloud: C({ grey: .75 }) }) }, cam: { t: [.45, .9, -1.45] }, look: { t: [-.1, .72, 0] }, fov: 42, shadowR: 20 } ] },
{ n: 16, t: '00:18–00:19', name: 'Знамя на ветру, мимо бегут самураи', camera: 'быстрый проезд вбок', voice: '', env: 'main', preset: 'morning', k: [
  { show: ['campRun', 'banner16'], armies: ['pre'], tu: { at: EDGE, ry: PI, pose: stand({ cloud: C({ grey: .75 }) }) }, cam: { g: [3.6, 1.9, -10.2] }, look: { g: [1.8, 3.2, -12.4] }, fov: 42, focus: { g: [1, 0, -12] }, shadowR: 14 },
  { show: ['campRun', 'banner16'], armies: ['pre'], tu: { at: EDGE, ry: PI, pose: stand({ cloud: C({ grey: .75 }) }) }, cam: { g: [-1.6, 1.3, -10.6] }, look: { g: [.2, .8, -14] }, fov: 42, focus: { g: [1, 0, -12] }, shadowR: 14 } ] },
{ n: 17, t: '00:19–00:20', name: 'Поворачивается к полю, глаза расширяются', camera: 'средне-крупно', voice: '', env: 'main', preset: 'morning', k: [
  { armies: ['pre'], tu: { at: EDGE, ry: PI + 1.0, pose: stand({ head: [0, -.6, 0], face: F({ lookX: -.6 }), cloud: C({ grey: .7 }) }) }, cam: { g: [-1.0, .85, -15.4] }, look: { g: [0, .65, -14] }, fov: 36 },
  { armies: ['pre'], tu: { at: EDGE, ry: PI, pose: stand({ face: F({ ...scared, open: .3 }), cloud: C({ grey: .75, expand: .4 }) }) }, cam: { g: [-.9, .82, -15.3] }, look: { g: [0, .65, -14] }, fov: 36, timer: '02:59:41' } ] },
{ n: 18, t: '00:20–00:21', name: 'Две армии друг против друга', camera: 'быстрый пролёт над долиной', voice: '«Сегодня битва при Сэкигахаре».', env: 'main', preset: 'morning', k: [
  { armies: ['pre', 'koba'], cam: { g: [-125, 38, -150] }, look: { g: [20, 0, -168] }, fov: 50, focus: { g: [0, 0, -165] }, shadowR: 130 },
  { armies: ['pre', 'koba'], cam: { g: [-85, 14, -162] }, look: { g: [25, 0, -170] }, fov: 52, focus: { g: [0, 0, -168] }, shadowR: 120 } ] },
{ n: 19, t: '00:21–00:22', name: 'Сглатывает, сжимает рукояти', camera: 'крупно, наезд', voice: '', env: 'main', preset: 'morning', k: [
  { armies: ['pre'], tu: { at: EDGE, ry: PI, pose: onSwords({ gripL: .3, face: F({ ...scared, mouth: 'flat' }), cloud: C({ grey: .7 }) }) }, cam: { t: [.25, .72, .95] }, look: { t: [.05, .55, 0] }, fov: 34 },
  { armies: ['pre'], tu: { at: EDGE, ry: PI, pose: onSwords({ gripL: 1.2, armR: [-.5, -.3, -.1], elbowR: 1.2, face: F({ ...scared, mouth: 'frown', smile: .3, browIn: -.7 }), cloud: C({ grey: .8 }) }) }, cam: { t: [.2, .7, .72] }, look: { t: [.05, .55, 0] }, fov: 34 } ] },
{ n: 20, t: '00:22–00:23', name: 'Долину накрывает туман', camera: 'камера поднимается над персонажем', voice: '', env: 'main', preset: 'morning', k: [
  { armies: ['pre'], tu: { at: EDGE, ry: PI, pose: onSwords({ cloud: C({ grey: .8 }) }) }, cam: { t: [.3, 2.6, -1.4] }, look: { t: [0, 0, 8] }, fov: 44, shadowR: 20 },
  { armies: ['pre'], preset: 'fog', tu: { at: EDGE, ry: PI, pose: onSwords({ cloud: C({ grey: .8 }) }) }, cam: { t: [.3, 11, -4] }, look: { g: [0, 0, -110] }, fov: 50, shadowR: 30 } ] },
// ===== СЦЕНА 3 — ТИШИНА
{ n: 21, t: '00:23–00:24', name: 'Скольжение над травой в тумане', camera: 'медленно вперёд', voice: '«Две армии стоят совсем рядом…»', env: 'main', preset: 'fog', k: [
  { armies: ['pre'], show: ['westLine', 'eastLine'], cam: { g: [-9, 1.05, -140] }, look: { g: [-22, 1.3, -157] }, fov: 46, focus: { g: [0, 0, -150] }, shadowR: 40 },
  { armies: ['pre'], show: ['westLine', 'eastLine'], cam: { g: [-10, 1.1, -144] }, look: { g: [-22, 1.35, -160] }, fov: 46, focus: { g: [0, 0, -150] }, shadowR: 40 } ] },
{ n: 22, t: '00:24–00:25', name: 'Шеренга синих в тумане (слева, лицом вправо)', camera: 'проезд вбок', voice: '', env: 'main', preset: 'fog', k: [
  { armies: ['pre'], show: ['westLine'], cam: { g: [-14, 1.5, -141] }, look: { g: [-22, 1.6, -149] }, fov: 44, focus: { g: [-22, 0, -152] }, shadowR: 25 },
  { armies: ['pre'], show: ['westLine'], cam: { g: [-14, 1.5, -151] }, look: { g: [-22, 1.6, -159] }, fov: 44, focus: { g: [-22, 0, -158] }, shadowR: 25 } ] },
{ n: 23, t: '00:25–00:26', name: 'Противник: силуэты и красные флаги (справа)', camera: 'неподвижно', voice: '«…но не видят друг друга».', env: 'main', preset: 'fog', k: [
  { armies: ['pre'], show: ['eastLine'], cam: { g: [10, 1.5, -139] }, look: { g: [22, 1.8, -154] }, fov: 44, focus: { g: [22, 0, -155] }, shadowR: 25 },
  { armies: ['pre'], show: ['eastLine'], cam: { g: [10, 1.5, -139.4] }, look: { g: [22, 1.8, -154.4] }, fov: 43, focus: { g: [22, 0, -155] }, shadowR: 25 } ] },
{ n: 24, t: '00:26–00:27', name: 'Тучка в тумане поворачивает голову', camera: 'крупно, неподвижно', voice: '', env: 'main', preset: 'fog', k: [
  { armies: ['pre'], tu: { at: [-18, -150], ry: 0, pose: onSwords({ face: F({ brow: .6 }), cloud: C({ grey: .5 }) }) }, cam: { t: [0, .74, 1.15] }, look: { t: [0, .62, 0] }, fov: 34 },
  { armies: ['pre'], tu: { at: [-18, -150], ry: 0, pose: onSwords({ head: [0, .75, 0], face: F({ brow: .8, lookX: .9 }), cloud: C({ grey: .8 }) }) }, cam: { t: [0, .74, 1.15] }, look: { t: [0, .62, 0] }, fov: 34 } ] },
{ n: 25, t: '00:27–00:28', name: 'Рука воина на рукояти', camera: 'крупно, неподвижно', voice: '', env: 'main', preset: 'fog', k: [
  { armies: ['pre'], show: ['westLine'], cam: { o: 'westLine.1', t: [.9, 1.25, 1.5] }, look: { o: 'westLine.1', t: [.1, 1.0, 0] }, fov: 32, focus: { g: [-22, 0, -151] } },
  { armies: ['pre'], show: ['westLine'], cam: { o: 'westLine.1', t: [.8, 1.2, 1.3] }, look: { o: 'westLine.1', t: [.1, 1.0, 0] }, fov: 31, focus: { g: [-22, 0, -151] } } ] },
{ n: 26, t: '00:28–00:29', name: 'Обе армии ждут, туман плывёт', camera: 'статичный общий план', voice: '', env: 'main', preset: 'fog', k: [
  { armies: ['pre'], show: ['westLine', 'eastLine'], cam: { g: [-42, 4, -146] }, look: { g: [22, 1, -158] }, fov: 50, focus: { g: [0, 0, -155] }, shadowR: 60 },
  { armies: ['pre'], show: ['westLine', 'eastLine'], cam: { g: [-42, 4, -146.6] }, look: { g: [22, 1, -158.6] }, fov: 50, focus: { g: [0, 0, -155] }, shadowR: 60 } ] },
{ n: 27, t: '00:29–00:30', name: 'Глаза Тучки, взгляд на шорох', camera: 'экстремально крупно', voice: '', env: 'main', preset: 'fog', k: [
  { armies: ['pre'], tu: { at: [-18, -150], ry: 0, pose: onSwords({ face: F({ brow: .7 }), cloud: C({ grey: .8 }) }) }, cam: { t: [0, .67, .88] }, look: { t: [0, .665, 0] }, fov: 26 },
  { armies: ['pre'], tu: { at: [-18, -150], ry: 0, pose: onSwords({ face: F({ brow: .9, lookX: 1, browIn: -.4 }), cloud: C({ grey: .85 }) }) }, cam: { t: [0, .67, .8] }, look: { t: [0, .665, 0] }, fov: 26 } ] },
{ n: 28, t: '00:30–00:31', name: 'Залп аркебуз в тумане', camera: 'общий план, лёгкая тряска', voice: '', env: 'main', preset: 'fog', star: 1, k: [
  { armies: ['pre'], show: ['teppo', 'eastLine'], cam: { g: [2, 1.7, -136] }, look: { g: [15, 1.4, -153] }, fov: 46, focus: { g: [16, 0, -156] }, shadowR: 25, timer: '00:00:00' },
  { armies: ['pre'], show: ['teppo', 'eastLine'], volley: 1, cam: { g: [2, 1.75, -136] }, look: { g: [15, 1.45, -153] }, fov: 46, roll: .02, focus: { g: [16, 0, -156] }, shadowR: 25, flash: .25 } ] },
{ n: 29, t: '00:31–00:32', name: 'Армии наступают, туман рвётся', camera: 'быстрый отъезд', voice: '«И битва начинается».', env: 'main', preset: 'fog', k: [
  { armies: ['pre'], show: ['westLine'], cam: { g: [-30, 1.8, -146] }, look: { g: [-10, 1.6, -152] }, fov: 46, focus: { g: [-20, 0, -150] }, shadowR: 40 },
  { armies: ['advance'], preset: 'morning', cam: { g: [-62, 14, -128] }, look: { g: [0, 0, -165] }, fov: 52, focus: { g: [-20, 0, -160] }, shadowR: 90 } ] },
{ n: 30, t: '00:32–00:34', name: 'Тучка бежит вместе с армией', camera: 'проезд спиной вперёд, Тучка по центру', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['advance'], show: ['westRun'], westRunPose: 1, tu: { at: [-9, -150.5], ry: W, pose: run(1, { face: F({ brow: -.3, browIn: .8, mouth: 'o', open: .4 }) }) }, cam: { t: [0, .85, 2.6] }, look: { t: [0, .6, 0] }, fov: 42, shadowR: 20 },
  { armies: ['advance'], show: ['westRun'], westRunPose: 1, tu: { at: [-7.4, -150.5], ry: W, pose: run(-1, { face: F({ brow: -.3, browIn: .8, mouth: 'o', open: .5 }) }) }, cam: { t: [-.3, .8, 2.3] }, look: { t: [0, .6, 0] }, fov: 42, shadowR: 20 } ] },
// ===== СЦЕНА 4 — ВОЙСКО ЖДЁТ
{ n: 31, t: '00:34–00:35', name: 'Синяя армия наступает вправо', camera: 'широкий проезд', voice: '«Твоя армия держится…»', env: 'main', preset: 'day', k: [
  { armies: ['advance', 'koba'], cam: { g: [-28, 12, -112] }, look: { g: [-18, 0, -175] }, fov: 54, focus: { g: [-20, 0, -160] }, shadowR: 80 },
  { armies: ['advance', 'koba'], cam: { g: [-18, 12, -114] }, look: { g: [-8, 0, -177] }, fov: 54, focus: { g: [-20, 0, -160] }, shadowR: 80 } ] },
{ n: 32, t: '00:35–00:36', name: 'Тучка смотрит на врага, поднимает руку', camera: 'средний план', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['advance'], show: ['westRun'], tu: { at: FRONT, ry: W, pose: stand({ face: F({ brow: -.2, browIn: .6 }), cloud: C({ bright: .2 }) }) }, cam: { g: [-8.6, .9, -147.8] }, look: { g: [-7.6, .6, -150] }, fov: 40 },
  { armies: ['advance'], show: ['westRun'], tu: { at: FRONT, ry: W, pose: stand({ armR: [-2.6, 0, -.2], elbowR: .3, gripR: 1, face: F({ brow: -.3, browIn: .8, mouth: 'o', open: .6 }), cloud: C({ bright: .3 }) }) }, cam: { g: [-8.6, .9, -147.8] }, look: { g: [-7.6, .7, -150] }, fov: 40 } ] },
{ n: 33, t: '00:36–00:38', name: 'Холм слева: войско Кобаякавы', camera: 'быстрый зум к холму', voice: '«Пока».', env: 'main', preset: 'day', star: 1, k: [
  { armies: ['advance', 'koba'], cam: { g: [-12, 2.2, -140] }, look: { g: [-125, 3, -278] }, fov: 42, focus: { g: [-90, 0, -230] }, shadowR: 120 },
  { armies: ['advance', 'koba'], cam: { g: [-12, 2.2, -140] }, look: { g: [-128, 3, -278] }, fov: 9, focus: { g: [-130, 0, -276] }, shadowR: 40 } ] },
{ n: 34, t: '00:38–00:39', name: 'Подозрение на лице', camera: 'крупно', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['advance', 'koba'], tu: { at: FRONT, ry: HILL, pose: stand({ head: [-.25, 0, 0], face: F({ lookY: .5, brow: .3, smile: .6 }) }) }, cam: { t: [.25, .72, .95] }, look: { t: [0, .66, 0] }, fov: 32 },
  { armies: ['advance', 'koba'], tu: { at: FRONT, ry: HILL, pose: stand({ head: [-.25, .1, .1], face: F({ lookY: .5, brow: -.4, browIn: .7, blink: .35, mouth: 'flat' }), cloud: C({ grey: .3 }) }) }, cam: { t: [.25, .72, .9] }, look: { t: [0, .66, 0] }, fov: 32 } ] },
{ n: 35, t: '00:39–00:40', name: 'Холм: воины не двигаются', camera: 'статичный общий план', voice: '«На холме стоят пятнадцать тысяч воинов…»', env: 'main', preset: 'day', k: [
  { armies: ['koba'], show: ['kobaFront', 'koba'], cam: { g: [-72, 12, -205] }, look: { g: [-128, 3, -276] }, fov: 32, focus: { g: [-125, 0, -272] }, shadowR: 40 },
  { armies: ['koba'], show: ['kobaFront', 'koba'], cam: { g: [-72, 12, -205.4] }, look: { g: [-128, 3, -276.4] }, fov: 32, focus: { g: [-125, 0, -272] }, shadowR: 40 } ] },
{ n: 36, t: '00:40–00:41', name: 'Командир Кобаякава смотрит на поле', camera: 'средний план', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['koba'], show: ['kobaFront', 'koba'], kobaPose: { head: [.15, 0, 0] }, cam: { o: 'koba', t: [.6, 1.5, 2.6] }, look: { o: 'koba', t: [0, 1.4, 0] }, fov: 36, focus: { g: [-120, 0, -276] } },
  { armies: ['koba'], show: ['kobaFront', 'koba'], kobaPose: { head: [.25, -.2, 0] }, cam: { o: 'koba', t: [.5, 1.5, 2.3] }, look: { o: 'koba', t: [0, 1.45, 0] }, fov: 36, focus: { g: [-120, 0, -276] } } ] },
{ n: 37, t: '00:41–00:42', name: 'Лица воинов на холме', camera: 'крупно', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['koba'], show: ['kobaFront'], cam: { o: 'kobaFront.3', t: [.3, 1.7, 1.3] }, look: { o: 'kobaFront.3', t: [0, 1.62, 0] }, fov: 34, focus: { g: [-118, 0, -272] } },
  { armies: ['koba'], show: ['kobaFront'], cam: { o: 'kobaFront.5', t: [-.3, 1.7, 1.3] }, look: { o: 'kobaFront.5', t: [0, 1.62, 0] }, fov: 34, focus: { g: [-118, 0, -275] } } ] },
{ n: 38, t: '00:42–00:43', name: 'Проезд вдоль длинного строя', camera: 'медленный проезд', voice: '«…и ещё не выбрали, за кого они».', env: 'main', preset: 'day', k: [
  { armies: ['koba'], show: ['kobaFront'], cam: { g: [-108, 3, -250] }, look: { g: [-124, 3, -274] }, fov: 40, focus: { g: [-125, 0, -275] }, shadowR: 40 },
  { armies: ['koba'], show: ['kobaFront'], cam: { g: [-102, 3, -258] }, look: { g: [-128, 3, -282] }, fov: 40, focus: { g: [-125, 0, -275] }, shadowR: 40 } ] },
{ n: 39, t: '00:43–00:44', name: 'Тучка снизу, облако темнеет', camera: 'низкий ракурс', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['advance', 'koba'], tu: { at: FRONT, ry: HILL, pose: stand({ head: [-.3, 0, 0], face: F({ lookY: .7, brow: .3 }), cloud: C({ grey: .5 }) }) }, cam: { t: [.35, .18, 1.0] }, look: { t: [0, .85, 0] }, fov: 40 },
  { armies: ['advance', 'koba'], tu: { at: FRONT, ry: HILL, pose: stand({ head: [-.3, 0, 0], face: F({ lookY: .8, lookX: -.4, brow: .7, browIn: -.4 }), cloud: C({ grey: .9 }) }) }, cam: { t: [.3, .16, .95] }, look: { t: [0, .85, 0] }, fov: 40 } ] },
{ n: 40, t: '00:44–00:45', name: 'Лицо командира: решение принято', camera: 'экстремально крупно', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['koba'], show: ['kobaFront', 'koba'], kobaPose: { head: [.1, 0, 0] }, cam: { o: 'koba', t: [.08, 1.62, 1.25] }, look: { o: 'koba', t: [0, 1.66, 0] }, fov: 26, focus: { g: [-120, 0, -276] } },
  { armies: ['koba'], show: ['kobaFront', 'koba'], kobaPose: { head: [.15, .1, 0] }, cam: { o: 'koba', t: [.06, 1.62, 1.1] }, look: { o: 'koba', t: [0, 1.66, 0] }, fov: 26, focus: { g: [-120, 0, -276] } } ] },
{ n: 41, t: '00:45–00:46', name: 'Глаза Тучки → перевод на холм', camera: 'быстрый перевод камеры', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['advance', 'koba'], tu: { at: FRONT, ry: HILL, pose: stand({ head: [-.2, 0, 0], face: F({ brow: 1.1, lookY: .4, mouth: 'o', open: .2 }), cloud: C({ grey: .85, expand: .5 }) }) }, cam: { t: [0, .69, .95] }, look: { t: [0, .67, 0] }, fov: 30 },
  { armies: ['advance', 'koba'], tu: { at: FRONT, ry: HILL, pose: stand({ head: [-.2, 0, 0], face: F({ brow: 1.1, lookY: .4, mouth: 'o', open: .2 }), cloud: C({ grey: .85, expand: .5 }) }) }, cam: { t: [.55, .85, -.5] }, look: { g: [-128, 3, -278] }, fov: 30, focus: { g: [-60, 0, -200] }, shadowR: 120 } ] },
// ===== СЦЕНА 5 — ПРЕДАТЕЛЬСТВО
{ n: 42, t: '00:46–00:48', name: 'Строй с холма бьёт вниз по синим', camera: 'стремительный переход, сопровождение', voice: '«В полдень Кобаякава предаёт своих!»', env: 'main', preset: 'day', star: 1, k: [
  { armies: ['koba', 'advance'], cam: { g: [-72, 12, -205] }, look: { g: [-128, 3, -276] }, fov: 32, focus: { g: [-125, 0, -272] }, shadowR: 50 },
  { armies: ['charge', 'advance'], show: ['dust'], cam: { g: [-58, 12, -196] }, look: { g: [-90, 8, -234] }, fov: 42, focus: { g: [-90, 0, -235] }, shadowR: 50 } ] },
{ n: 43, t: '00:48–00:49', name: 'Шок: облако темнеет, молния', camera: 'быстрый поворот на 180°', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['charge', 'advance'], tu: { at: FRONT, ry: W, pose: stand({ face: F({ brow: .3 }), cloud: C({ grey: .4 }) }) }, cam: { t: [0, .8, 1.5] }, look: { t: [0, .62, 0] }, fov: 36 },
  { armies: ['charge', 'advance'], show: ['dust'], tu: { at: FRONT, ry: HILL, pose: stand({ armL: [-.4, 0, .9], armR: [-.4, 0, -.9], elbowL: .5, elbowR: .5, face: F({ brow: 1.2, browIn: -.6, mouth: 'o', open: 1 }), cloud: C({ grey: 1, bolt: 1, expand: .6 }) }) }, cam: { t: [.25, .8, 1.5] }, look: { t: [0, .66, 0] }, fov: 36 } ] },
{ n: 44, t: '00:49–00:50', name: 'Равновесие рушится', camera: 'широкий проезд', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['collapse'], show: ['dust'], cam: { g: [-18, 24, -118] }, look: { g: [-45, 0, -190] }, fov: 56, focus: { g: [-40, 0, -180] }, shadowR: 100 },
  { armies: ['collapse'], show: ['dust'], cam: { g: [-30, 24, -118] }, look: { g: [-55, 0, -192] }, fov: 56, focus: { g: [-40, 0, -180] }, shadowR: 100 } ] },
{ n: 45, t: '00:50–00:51', name: 'Тучка понимает: исход меняется', camera: 'крупно, медленный наезд', voice: '', env: 'main', preset: 'day', k: [
  { armies: ['collapse'], tu: { at: FRONT, ry: HILL, pose: stand({ face: F({ brow: .9, browIn: -.5, mouth: 'o', open: .5 }), cloud: C({ grey: .95 }) }) }, cam: { t: [0, .72, 1.0] }, look: { t: [0, .64, 0] }, fov: 32 },
  { armies: ['collapse'], tu: { at: FRONT, ry: HILL, pose: stand({ face: F({ brow: 1, browIn: -.7, mouth: 'o', open: .7, lookY: -.2 }), cloud: C({ grey: 1 }) }) }, cam: { t: [0, .7, .78] }, look: { t: [0, .65, 0] }, fov: 32 } ] },
// ===== СЦЕНА 6 — ПОБЕДИТЕЛЬ
{ n: 46, t: '00:51–00:52', name: 'Поле в золотом свете', camera: 'быстрый отлёт вверх', voice: '«Победил Токугава».', env: 'main', preset: 'golden', k: [
  { armies: ['collapse'], cam: { g: [-40, 35, -112] }, look: { g: [-40, 0, -185] }, fov: 52, focus: { g: [-40, 0, -180] }, shadowR: 120 },
  { armies: ['collapse'], cam: { g: [-55, 95, -55] }, look: { g: [-30, 0, -190] }, fov: 54, focus: { g: [-40, 0, -180] }, shadowR: 160 } ] },
{ n: 47, t: '00:52–00:53', name: 'Токугава Иэясу в ставке', camera: 'средний план, низкий ракурс', voice: '', env: 'main', preset: 'golden', star: 1, k: [
  { show: ['tokuCamp', 'ieyasu'], cam: { o: 'ieyasu', t: [.4, .8, 3.0] }, look: { o: 'ieyasu', t: [0, 1.45, 0] }, fov: 38, focus: { g: [180, 0, -140] } },
  { show: ['tokuCamp', 'ieyasu'], cam: { o: 'ieyasu', t: [.25, .7, 2.6] }, look: { o: 'ieyasu', t: [0, 1.5, 0] }, fov: 38, focus: { g: [180, 0, -140] } } ] },
{ n: 48, t: '00:53–00:54', name: 'Тучка одна на поле', camera: 'средний план сбоку', voice: '', env: 'main', preset: 'golden', k: [
  { armies: ['collapse'], tu: { at: [-20, -168], ry: W, pose: stand({ body: [.1, 0, 0], head: [.1, 0, 0], face: F({ brow: .5, browIn: -.3, mouth: 'flat' }), cloud: C({ grey: .45 }) }) }, cam: { t: [1.4, .75, 1.3] }, look: { t: [0, .55, 0] }, fov: 36 },
  { armies: ['collapse'], tu: { at: [-20, -168], ry: W, pose: stand({ body: [.2, 0, 0], head: [.25, 0, 0], armL: [0, 0, .08], armR: [0, 0, -.08], face: F({ brow: .6, browIn: -.6, lookY: -.5, mouth: 'frown', smile: .3 }), cloud: C({ grey: .5 }) }) }, cam: { t: [1.3, .72, 1.2] }, look: { t: [0, .52, 0] }, fov: 36 } ] },
{ n: 49, t: '00:54–00:56', name: 'Мирный город: торговец, дети', camera: 'плавный проезд по улице', voice: '«После этой битвы Япония…»', env: 'town', preset: 'town', star: 1, k: [
  { cam: [.6, 1.7, 25], look: [0, 1.5, 0], fov: 46, focus: [0, 0, 10], shadowR: 25 },
  { cam: [.4, 1.7, 15], look: [0, 1.5, -12], fov: 46, focus: [0, 0, 5], shadowR: 25 } ] },
{ n: 50, t: '00:56–00:57', name: 'Панорама города', camera: 'медленный подъём', voice: '«…прожила больше двухсот пятидесяти лет в мире».', env: 'town', preset: 'town', k: [
  { cam: [3, 4, 32], look: [0, 2, 0], fov: 50, focus: [0, 0, 5], shadowR: 35 },
  { cam: [3, 11, 37], look: [0, 1, -5], fov: 50, focus: [0, 0, 5], shadowR: 35 } ] },
{ n: 51, t: '00:57–00:58', name: 'Тучка улыбается в камеру', camera: 'средне-крупно, наезд', voice: '', env: 'town', preset: 'town', k: [
  { tu: { at: [0, 11], ry: 0, pose: stand({ face: F({ smile: .8, brow: .3 }), cloud: C({ bright: .6 }) }) }, cam: { t: [.2, .75, 1.6] }, look: { t: [0, .62, 0] }, fov: 34 },
  { tu: { at: [0, 11], ry: 0, pose: onSwords({ armR: [0, 0, -.35], head: [-.08, 0, .08], face: F({ smile: 1.1, brow: .5 }), cloud: C({ bright: 1 }) }) }, cam: { t: [.15, .72, 1.25] }, look: { t: [0, .64, 0] }, fov: 34 } ] },
// ===== СЦЕНА 7 — ПЕТЛЯ
{ n: 52, t: '00:58–00:59', name: 'Вспышка: шлем викинга', camera: 'крупно, лицом к камере', voice: '«А на чьей стороне стоял ТЫ?»', env: 'flash', preset: 'flash', star: 1, k: [
  { tu: { pos: [0, 0, 0], ry: 0, viking: 1, pose: stand({ face: F({ smile: .7, brow: .4 }), cloud: C({ bright: .5 }) }) }, cam: { t: [0, .72, 1.3] }, look: { t: [0, .66, 0] }, fov: 34, flash: .75 },
  { tu: { pos: [0, 0, 0], ry: 0, viking: 1, pose: stand({ face: F({ smile: .9, brow: .8, browL: .3 }), cloud: C({ bright: .6 }), head: [0, 0, .06] }) }, cam: { t: [0, .7, 1.1] }, look: { t: [0, .66, 0] }, fov: 34 } ] },
{ n: 53, t: '00:59–01:00', name: 'Глаза закрываются → первый кадр', camera: 'экстремально крупно, как в кадре 1', voice: '', env: 'flash', preset: 'flash', star: 1, k: [
  { tu: { pos: [0, 0, 0], ry: 0, viking: 1, pose: stand({ face: F({ blink: .45, browL: .6, browR: -.2, smile: .9 }), cloud: C({ bright: .5 }) }) }, cam: { t: [0, .67, .88] }, look: { t: [0, .665, 0] }, fov: 26 },
  { env: 'main', preset: 'morning', tu: { at: CAMP, dy: .14, rx: -PI / 2, pose: lying({ blink: 1, mouth: 'flat' }) }, cam: { t: [0, .72, -.5] }, look: { t: [0, .14, -.69] }, up: [0, 0, -1], fov: 30 } ] },
];
