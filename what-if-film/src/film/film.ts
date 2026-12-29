// ФИЛЬМ: «А что, если каждая ложь поднимает тебя на один метр?»  Все склейки привязаны к словам в timeline.json (его пишет voice.py).
import { act, cl, ease, easeOver, lerp, live, push, still, type Cam, type Key } from "../anim";
import { shot, to, type Actor, type Cut, type Film, type V3 } from "../direct";
import { amazed, cheeks, hop, idle, WOW } from "../gestures";
import { gasp, holding, lookUp, shrug, thing } from "../acting";
import { dust, hit } from "../inserts";
import { pose, stance, type Pose, type Spec } from "../puppet";
import { close, insert, medium } from "../shots";
import { CLASSMATE, FRIEND, GROWN_UP, HERO, PILOT } from "./cast";
import T from "./timeline.json";
type Line = { id: string; who: string; text: string; s: number; e: number; env: number[] };
const L = Object.fromEntries((T.lines as Line[]).map((l) => [l.id, l])), F = (s: number) => Math.round(s * 30);
/** кадр начала слова i в реплике */
const w = (id: string, i = 0) => { const l = L[id], q = l.text.split(" "), n = (k: number) => q.slice(0, k).join(" ").length; return F(l.s + (l.e - l.s) * (n(i) / l.text.length)); };
const end = (id: string) => F(L[id].e);
/** рот по громкости голоса */
const talk = (p: Pose, f: number, ...ids: string[]): Pose => { for (const id of ids) { const l = L[id], i = f - F(l.s); if (i >= 0 && i < l.env.length) { const e = ((l.env[i] ?? 0) + (l.env[i - 1] ?? 0)) / 2, m = e > 0.15 ? "open" : e > 0.085 ? "half" : e > 0.035 ? "o" : "rest"; return { ...p, face: { ...p.face, mouth: m } }; } } return p; };

// ---------- ВЫСОТА: каждая ложь вверх, каждая правда вниз
type Step = { f: number; h: number; d: number };
const UP: Step[] = [{ f: w("p1"), h: 1, d: 13 }, { f: w("p3"), h: 3, d: 14 }, { f: w("p5"), h: 5, d: 14 }, { f: w("p7"), h: 7, d: 14 }, { f: w("p10"), h: 10, d: 15 }, { f: w("p20"), h: 20, d: 18 }, { f: w("p50"), h: 50, d: 24 }, { f: end("t1") + 3, h: 20, d: 17 }, { f: end("t2") + 3, h: 8, d: 16 }, { f: end("t3") + 5, h: 0, d: 17 }];
const LAND = UP[9].f + UP[9].d, T1 = w("p1b");
const H = (f: number) => { let h = 0; for (const s of UP) { const t = (f - s.f) / s.d; if (t <= 0) break; h = t >= 1 ? s.h : s.h > h ? lerp(h, s.h, easeOver(t, 0.05)) : lerp(h, s.h, t * t); } return Math.max(0, h + (h > 0.3 ? Math.sin(f * 0.09) * 0.035 : 0)); };
const HT = (f: number) => lerp(0, 1, f < T1 ? 0 : easeOver((f - T1) / 13, 0.08)) + (f > T1 + 13 ? Math.sin(f * 0.09) * 0.03 : 0);
const OPEN = w("rule", 4), C_ASK = w("ask") - 3;                                    // холодное открытие: он уже в воздухе
const openH = (f: number) => lerp(1, 2, easeOver((f - 16) / 13, 0.06)) + Math.sin(f * 0.09) * 0.03;
const since = (f: number) => { let r = f - 16; if (f >= C_ASK) r = 99; for (const s of UP) if (f >= s.f) r = f - s.f; if (f >= T1) r = f - T1; return r; };
/** на пружинящем взлёте цифра не проскакивает цель */
const cap = (f: number) => { let i = -1; UP.forEach((s, k) => { if (f >= s.f) i = k; }); return i < 0 ? 0 : Math.max(UP[i].h, UP[i - 1]?.h ?? 0); };
const pill = (f: number) => ({ text: `${Math.round(f < C_ASK ? openH(f) : f >= T1 ? HT(f) : Math.min(H(f), cap(f)))} м`, since: since(f) });

// ---------- МЕСТА (метры)
const A: V3 = [-3.7, 0, 14.4], TE: V3 = [-5.35, 0, 13.7], FR: V3 = [-2.35, 0, 13.4], MA: V3 = [-1.35, 0, 14.0];
const up = (p: V3, y: number): V3 => [p[0], y, p[2]];
const face = (at: V3, c: Cam, p: V3) => { const y = to(at, c, p); return Math.sign(y || 1) * Math.min(58, Math.max(20, Math.abs(y))); };

// ---------- АКТЁРЫ
const air = (f: number): Pose => ({ legL: { f: 5 + 6 * Math.sin(f * 0.11), k: 16 + 8 * Math.sin(f * 0.11 + 1), foot: 16, toe: 14 }, legR: { f: 5 - 6 * Math.sin(f * 0.11), k: 16 - 8 * Math.sin(f * 0.11 + 1), foot: 16, toe: 14 }, sway: Math.sin(f * 0.13) * 0.4 });
const brow = (at: number): Key[] => [{ at, d: 5, p: { face: { browL: { h: 0.1, r: 8 } } } }, { at: at + 26, d: 7, p: { face: { browL: { h: 0.02, r: 3 } } } }];
type HO = { p?: V3; y?: number; yaw: number; keys?: Key[]; say?: string[]; lid?: number; gaze?: [number, number]; blinks?: number[] };
const star = (f: number, o: HO): Actor => { const y = o.y ?? H(f), P = o.p ?? A, fly = y > 0.06; return { spec: HERO, at: up(P, y), h: 1.4, on: fly ? "the air" : undefined, pose: talk(live(act({ ...stance(HERO)({ yaw: o.yaw, face: { lid: o.lid ?? 0.4, gaze: o.gaze ?? [0, 0] } }), ...(fly ? air(f) : {}) }, o.keys ?? [], f), f, 0, o.blinks ?? []), f, ...(o.say ?? [])) }; };
const kid = (f: number, c: Cam, S: Spec, at: V3, look: V3, seed: number, keys: Key[], o: { lid?: number; say?: string[]; y?: number; yaw?: number; mouth?: any } = {}): Actor => ({ spec: S, at: up(at, o.y ?? 0), h: S.heightM, on: (o.y ?? 0) > 0.06 ? "the air" : undefined, pose: talk(live(act({ ...pose({ yaw: o.yaw ?? face(at, c, look), face: { lid: o.lid ?? 0.2, mouth: o.mouth ?? "rest" } }), ...((o.y ?? 0) > 0.06 ? air(f) : {}) }, keys, f), f, seed, [30 + seed * 17 + Math.floor(f / 120) * 120]), f, ...(o.say ?? [])) });
const gape = (S: Spec, r: number, gx: number, kind: number) => [...amazed(S, r, gx, kind)];
/** все стоят и смотрят вверх: рот открыт уже до начала кадра */
const upLook = (gx: number, seed: number, from: number): Key[] => [{ at: -50, d: 1, p: { face: { ...WOW, gaze: [gx, 1] }, head: [0, 0.04], headTilt: seed % 2 ? 6 : -6 } }, ...idle(seed, from, from + 200)];

const cuts: Cut[] = [], add = (name: string, from: number, m: Pick<Cut, "push" | "on" | "size" | "quiet">, cam: (f: number, t: number) => Cam, what: (f: number, t: number, c: Cam) => any) => cuts.push(shot(name, from, m, (f, t) => (m.push ? push(cam(f, t), m.push, t) : still(cam(f, t), f)), (f, t, c) => ({ sat: 1.2, ...what(f, t, c) })));
const K = (c: Cam): (() => Cam) => () => c;
const HI = { h: 1.4 };
/** крупно лицо героя на его высоте */
const face1 = (name: string, from: number, on: string, o: { p?: V3; side?: 1 | -1; from?: number; turn?: number; say?: string[]; keys?: Key[]; push?: number; lid?: number; gaze?: [number, number]; y?: (f: number) => number; blinks?: number[]; med?: boolean; extra?: (f: number, c: Cam) => Actor[]; heli?: any }) => { const y = o.y ?? H, P = o.p ?? A, Q = (f: number) => (o.med ? medium : close)({ at: up(P, y(f)), ...HI }, { side: o.side, from: o.from, turn: o.turn }); add(name, from, { push: o.push, on, size: "close" }, (f) => Q(f).cam, (f, t, c) => ({ actors: [star(f, { p: P, y: y(f), yaw: Q(f).yaw, say: o.say, keys: o.keys, lid: o.lid, gaze: o.gaze, blinks: o.blinks }), ...(o.extra?.(f, c) ?? [])], heli: o.heli?.(f, t) })); };

// ==================== РАСКАДРОВКА ====================
// 1-2 правило: он уже висит, а ему всё равно
add("open: he hangs over the yard", 0, { push: 2.5, on: "А", size: "full" }, K({ pos: [-2.6, 0.75, 20.0], look: [-3.75, 1.85, 13.5], fov: 41 }), (f, _t, c) => ({ actors: [star(f, { y: openH(f), yaw: 28, keys: brow(24) }), kid(f, c, GROWN_UP, TE, A, 3, gape(GROWN_UP, 6, 0.6, 0)), kid(f, c, FRIEND, FR, A, 1, gape(FRIEND, 10, -0.5, 2)), kid(f, c, CLASSMATE, MA, A, 2, gape(CLASSMATE, 15, -0.6, 4))] }));
face1("open: his face", OPEN, "ложь", { y: openH, side: -1, turn: 34, from: 12, keys: [...brow(OPEN + 12)], gaze: [-0.3, -0.5], push: 2 });
// 3-4 вопрос
add("where is the homework", C_ASK, { on: "Учительница", size: "full" }, K({ pos: [-3.3, 1.05, 18.6], look: [-4.45, 1.0, 13.8], fov: 36 }), (f, _t, c) => ({ actors: [star(f, { yaw: -34, y: 0, gaze: [-0.5, 0.5] }), kid(f, c, GROWN_UP, TE, A, 3, [{ at: C_ASK + 4, d: 8, p: { lean: 5, headTilt: 5, face: { gaze: [0.5, -0.6], browL: { h: 0.05, r: -8 }, browR: { h: 0.05, r: -8 } } } }, { at: C_ASK + 12, d: 8, p: { armL: { to: [0.85, 1.75], bend: 1, hand: "palmUp", wrist: 40, front: true } } }], { mouth: "o" }), kid(f, c, FRIEND, FR, A, 1, idle(1, 0, 400))] }));
add("teacher waits", w("ask", 2), { push: 2, on: "где", size: "close" }, (f) => close({ at: TE, h: 1.78, heads: 3.43 }, { side: 1, from: 14 }).cam, (f, _t, c) => ({ actors: [kid(f, c, GROWN_UP, TE, A, 3, [{ at: w("ask", 2) + 8, d: 5, p: { face: { browL: { h: 0.09, r: 6 } }, headTilt: 5 } }], { yaw: 34, mouth: "line", lid: 0.28 })] }));
// 5-6 первая ложь
face1("lie 1", w("dog") - 3, "Её", { side: -1, turn: 26, from: -10, say: ["dog"], y: () => 0, gaze: [-0.4, 0.4], blinks: [w("dog") + 8], keys: brow(w("dog", 1)) });
add("plus one", w("p1") - 4, { on: "Плюс", size: "full" }, K({ pos: [-2.7, 0.7, 19.6], look: [-3.8, 1.35, 13.8], fov: 38 }), (f, _t, c) => ({ actors: [star(f, { yaw: 30, keys: brow(w("p1") + 14) }), ...dust(A, 1.4, f - w("p1")), kid(f, c, GROWN_UP, TE, A, 3, gape(GROWN_UP, w("p1") + 4, 0.6, 0)), kid(f, c, FRIEND, FR, A, 1, gape(FRIEND, w("p1") + 9, -0.5, 2), { y: hop(f - w("p1"), 3) })] }));
// 7-8 все кричат, ему всё равно
add("everybody screams", w("scream") - 2, { on: "Все", size: "full" }, K({ pos: [-1.0, 1.0, 17.7], look: [-1.75, 1.0, 13.5], fov: 37 }), (f, _t, c) => ({ actors: [kid(f, c, FRIEND, FR, up(A, 1), 1, [...gasp(FRIEND, w("scream") + 1), { at: w("scream") + 2, d: 5, p: { face: { gaze: [-0.6, 0.8] } } }]), kid(f, c, CLASSMATE, MA, up(A, 1), 2, [...gape(CLASSMATE, w("scream") + 6, -0.6, 5)])] }));
face1("he does not care", w("scream", 2), "Тебе", { med: true, side: 1, turn: 40, from: -14, gaze: [0.4, 0.1], push: 2, keys: [{ at: w("scream", 2) + 6, d: 8, p: { headTilt: -6, face: { lid: 0.62 } } }, { at: w("scream", 2) + 24, d: 8, p: { headTilt: 0, face: { lid: 0.42 } } }] });
// 9-11
add("you have no dog", w("nodog") - 3, { on: "У", size: "close" }, (f) => close({ at: TE, h: 1.78, heads: 3.43 }, { side: 1, from: -8 }).cam, (f, _t, c) => ({ actors: [kid(f, c, GROWN_UP, TE, up(A, 1), 3, [{ at: 0, d: 1, p: { face: { gaze: [0.6, 0.6], browL: { h: 0.04, r: -14 }, browR: { h: 0.04, r: -14 } } } }, { at: w("nodog", 2), d: 6, over: 0.06, p: { lean: 6, headTilt: 5 } }], { yaw: 36, say: ["nodog"], lid: 0.1 })] }));
face1("lie 2", w("big") - 3, "Есть", { med: true, side: -1, turn: 30, from: 8, say: ["big"], gaze: [-0.4, -0.5], keys: [...brow(w("big", 1) + 4)] });
add("three metres", w("p3") - 4, { on: "Три", size: "wide" }, K({ pos: [-2.4, 0.55, 20.6], look: [-3.7, 2.35, 13.5], fov: 45 }), (f, _t, c) => ({ actors: [star(f, { yaw: 24, gaze: [0, -0.3] }), kid(f, c, GROWN_UP, [-5.6, 0, 14.6], up(A, 3), 3, gape(GROWN_UP, w("p3") + 3, 0.6, 2)), kid(f, c, FRIEND, [-2.2, 0, 14.9], up(A, 3), 1, gape(FRIEND, w("p3") + 8, -0.6, 5)), kid(f, c, CLASSMATE, [-1.0, 0, 14.4], up(A, 3), 2, gape(CLASSMATE, w("p3") + 13, -0.6, 4))] }));
// 12-14
add("aren't you scared", w("fear") - 3, { push: 2, on: "Подруга", size: "full" }, (f) => { const c = medium({ at: FR, h: 1.34 }, { side: -1, from: 10 }).cam; return { ...c, look: [c.look[0] + 0.3, c.look[1], c.look[2]] }; }, (f, _t, c) => ({ actors: [kid(f, c, FRIEND, FR, A, 1, [...upLook(-0.5, 1, w("fear")), { at: w("fear") + 6, d: 8, p: cheeks(FRIEND) }], { yaw: -34 }), kid(f, c, CLASSMATE, [-1.45, 0, 12.9], A, 2, upLook(-0.5, 2, w("fear")), { yaw: -30 })] }));
face1("no", w("no") - 5, "Нет", { side: 1, turn: 24, from: 16, say: ["no"], gaze: [0.2, -0.7], lid: 0.45 });
add("five", w("p5") - 3, { on: "Пять", size: "wide" }, K({ pos: [-5.6, 1.0, 21.2], look: [-3.9, 3.85, 13.4], fov: 45 }), (f, _t, c) => ({ actors: [star(f, { yaw: -26, gaze: [0, -0.2] }), kid(f, c, FRIEND, [-5.6, 0, 16.6], up(A, 4), 1, gape(FRIEND, w("p5") + 5, 0.4, 1)), kid(f, c, CLASSMATE, [-3.4, 0, 16.9], up(A, 4), 2, gape(CLASSMATE, w("p5") + 10, -0.2, 0))] }));
// 15-17 мяч
const BP: V3 = [3.15, 0, 4.0], by = () => 3.35 + 0;
add("insert: the ball", w("ball") - 3, { on: "На", size: "insert" }, () => insert([1.75, 4.24, 2.86], 0.75, { from: -10 }).cam, () => { const i = insert([1.75, 4.24, 2.86], 0.75, { from: -10 }); return { blur: i.blur, focus: i.focus }; });
add("he sees the ball", w("ball", 4), { push: 2, on: "Он", size: "full" }, K({ pos: [2.4, 4.5, 8.7], look: [2.45, 4.25, 3.2], fov: 31 }), (f) => ({ actors: [star(f, { p: BP, y: by() + Math.sin(f * 0.09) * 0.03, yaw: -44, gaze: [-0.6, 0.1], keys: [{ at: w("ball", 5), d: 7, p: { headYaw: -10, headTilt: 5 } }, ...brow(w("ball", 6)), { at: w("ball", 7), d: 6, p: { headYaw: 52, headTilt: -3, face: { gaze: [0.5, 0.5] } } }] })] }));
face1("lie 3", w("notme") - 3, "Это", { p: BP, y: by, side: 1, turn: 36, from: 6, say: ["notme"], gaze: [0.7, 0.8], keys: brow(w("notme", 3)) });
// 18-20 часы
const CP: V3 = [1.95, 0, 4.2];
add("seven: the clock", w("p7") - 4, { on: "Семь", size: "full" }, K({ pos: [0.6, 7.0, 11.4], look: [0.95, 7.45, 3], fov: 32 }), (f) => ({ actors: [star(f, { p: CP, y: Math.max(5.2, H(f)), yaw: -38, keys: [{ at: w("p7", 2), d: 7, p: { headYaw: -12, face: { gaze: [-0.7, -0.6] } } }] })] }));
add("insert: nine o'clock", w("p7", 4), { on: "Уже", size: "insert", quiet: true }, K({ pos: [-1.3, 6.2, 6.0], look: [0, 7.02, 1.7], fov: 34 }), () => ({}));
face1("lie 4", w("late") - 3, "Я", { p: CP, side: -1, turn: 28, from: -12, say: ["late"], keys: [{ at: w("late", 1), d: 7, p: { headTilt: 5 } }, ...brow(w("late", 2))] });
// 21-23 флагшток и кот
add("ten: over the flagpole", w("p10") - 4, { push: 2, on: "Десять", size: "wide" }, (f) => ({ pos: [-4.0, 11.3, 16.6], look: [-7.9, 9.6, 9.5], fov: 36 }), (f) => ({ actors: [star(f, { p: [-7.5, 0, 9.9], y: Math.max(8, H(f)), yaw: -24, gaze: [-0.4, -0.9], lid: 0.45 })] }));
const CAT: V3 = [-4.9, 9.12, -2.0];
add("the cat on the roof", w("cat") - 3, { on: "На", size: "full" }, K({ pos: [-5.2, 11.0, 7.8], look: [-5.75, 10.35, 0], fov: 33 }), (f) => ({ actors: [star(f, { p: [-6.7, 0, 1.9], yaw: 42, gaze: [0.7, -0.6], keys: [{ at: w("cat", 2), d: 7, p: { headYaw: 10, headTilt: -4 } }] }), { cat: { shock: 0.5, look: [-0.8, 0.5], tail: Math.sin(f * 0.15) }, at: CAT, h: 0.95 }] }));
add("insert: the cat knows", w("cat", 4), { push: 2, on: "Даже", size: "insert" }, () => insert([CAT[0], CAT[1] + 0.5, CAT[2]], 0.75, { from: -12 }).cam, (f) => { const i = insert([CAT[0], CAT[1] + 0.5, CAT[2]], 0.75, { from: -12 }); return { blur: 8, focus: i.focus, actors: [{ cat: { shock: f > w("cat", 6) ? 0 : 0.25, look: [-0.9, 0.3], tail: Math.sin(f * 0.2) }, at: CAT, h: 0.95 }] }; });
// 24-26 мегафон
const mega = (f: number, c: Cam, from: number, say?: string[]): Actor => kid(f, c, GROWN_UP, TE, up(A, 9), 3, [{ at: from - 20, d: 1, p: { face: { gaze: [0.5, 0.9], browL: { h: 0.05, r: -16 }, browR: { h: 0.05, r: -16 } }, armL: holding({ spec: GROWN_UP, h: 1.78 }, "megaphone", 1, 1.1) } }, { at: w("mega", 1) + 2, d: 9, over: 0.05, p: { armL: { to: [1.02, 2.2], bend: -1, hand: "grip", wrist: 10, front: true, hold: { name: "megaphone", scale: 1.15, rot: -20 } }, lean: -5, headTilt: -6 } }], { yaw: 42, say, lid: 0.1, mouth: "open" });
add("the megaphone", w("mega") - 3, { on: "Учительница", size: "full" }, K({ pos: [-3.4, 0.95, 18.6], look: [-4.2, 1.15, 13.6], fov: 35 }), (f, _t, c) => ({ actors: [mega(f, c, w("mega")), kid(f, c, FRIEND, [-3.3, 0, 13.5], up(A, 9), 1, [...upLook(0.1, 1, w("mega")), { at: w("mega", 1) + 8, d: 7, p: cheeks(FRIEND) }], { yaw: -30 })] }));
add("come down", w("down") - 3, { push: 3, on: "Немедленно", size: "close" }, () => ({ pos: [-3.7, 1.35, 16.5], look: [-5.05, 1.6, 13.7], fov: 36 }), (f, _t, c) => ({ actors: [mega(f, c, w("down"), ["down"])] }));
face1("lie 5", w("coming") - 3, "Уже", { side: -1, turn: 30, from: 4, say: ["coming"], gaze: [-0.3, -0.8], lid: 0.45, keys: brow(w("coming", 1)) });
// 27-28 двадцать
add("they look up", w("p20") - 4, { on: "Двадцать", size: "full" }, K({ pos: [-3.5, 1.7, 17.8], look: [-3.55, 1.05, 13.6], fov: 38 }), (f, _t, c) => ({ actors: [kid(f, c, GROWN_UP, [-4.9, 0, 13.6], up(A, 20), 3, [{ at: 0, d: 1, p: { face: { gaze: [0.4, 0.6] } } }, ...lookUp(w("p20") - 3, 0.4), ...gape(GROWN_UP, w("p20") - 2, 0.4, 2)], { yaw: 28 }), kid(f, c, FRIEND, [-3.5, 0, 14.0], up(A, 20), 1, gape(FRIEND, w("p20") + 1, 0, 0), { yaw: 20 }), kid(f, c, CLASSMATE, [-2.3, 0, 13.7], up(A, 20), 2, gape(CLASSMATE, w("p20") + 4, -0.3, 4), { yaw: -28 })] }));
add("twenty metres", w("p20", 1), { on: "метров", size: "wide" }, (f) => ({ pos: [-1.6, 21.9, 20.2], look: [-3.3, 20.35, 13.5], fov: 33 }), (f) => ({ actors: [star(f, { y: Math.max(17, H(f)), yaw: -30, gaze: [-0.3, -0.4] })] }));
// 29-31 вертолёт
const hx = (f: number) => lerp(17, 1.6, ease((f - w("heli") + 4) / 46)), heli = (f: number) => ({ at: [hx(f), 21.1 + Math.sin(f * 0.1) * 0.08, 9.5] as V3, ry: Math.PI + 0.25, rz: lerp(0.16, 0, ease((f - w("heli") - 14) / 34)), pilot: { spec: PILOT, pose: talk(live(act(pose({ yaw: -38, face: { lid: 0.1, gaze: [-0.6, 0] } }), [{ at: w("help"), d: 6, p: { headTilt: -6, face: { browL: { h: 0.08, r: 6 }, browR: { h: 0.08, r: 6 } } } }, { at: w("live") + 12, d: 6, p: { face: { ...WOW, gaze: [-0.6, 0] } } }], f), f, 5, []), f, "help") } });
add("news helicopter", w("heli") - 3, { on: "Прилетает", size: "wide" }, K({ pos: [-2.0, 21.5, 23.5], look: [-1.5, 21.1, 10], fov: 36 }), (f) => ({ actors: [star(f, { p: [-4.6, 0, 14.0], yaw: 34, keys: [{ at: w("heli", 1), d: 8, p: { headYaw: 12, face: { gaze: [0.7, 0.2] } } }] })], heli: heli(f) }));
add("need help?", w("help") - 4, { on: "Вам", size: "close" }, K({ pos: [-0.6, 22.1, 14.2], look: [0.45, 21.85, 9.5], fov: 30 }), (f) => ({ heli: heli(f) }));
face1("lie 6", w("live") - 3, "Я", { p: [-4.6, 0, 14.0], med: true, side: 1, turn: 36, from: -16, say: ["live"], gaze: [0.6, 0.2], keys: brow(w("live", 1)), heli });
// 32-34 пятьдесят
add("fifty", w("p50") - 4, { on: "Пятьдесят", size: "wide" }, (f) => ({ pos: [-1.4, H(f) + 3.4, 21.5], look: [-3.8, H(f) + 0.45, 13.5], fov: 34 }), (f) => ({ actors: [star(f, { yaw: -28, gaze: [-0.2, -0.3] })] }));
add("alone up there", w("truth"), { push: 3, on: "Вниз", size: "wide" }, () => ({ pos: [-6.2, 53.6, 20.5], look: [-3.5, 50.1, 13.0], fov: 38 }), (f) => ({ actors: [star(f, { yaw: 26, gaze: [0, -0.8], lid: 0.45 })] }));
face1("the sigh", w("truth", 4), "Ты", { side: 1, turn: 30, from: 8, push: 2, gaze: [0, -0.3], keys: [{ at: w("truth", 4) + 3, d: 8, p: { head: [0, 0.04], face: { mouth: "o", browL: { h: 0.06, r: 10 }, browR: { h: 0.06, r: 10 } } } }, { at: w("truth", 5) + 4, d: 10, p: { head: [0, -0.03], headTilt: 6, face: { lid: 0.8, mouth: "line" } } }, { at: w("t1") - 8, d: 6, p: { face: { lid: 0.4 }, headTilt: 0 } }] });
// 35-37 правда: он падает, камера за ним
const drop = (o: Pose = {}): Pose => ({ armL: { a: 110, f: 0, a2: 140, f2: 0, hand: "open", pocket: 0 }, armR: { a: 110, f: 0, a2: 140, f2: 0, hand: "open", pocket: 0 }, ...o });
const falls = (i: number): Key[] => [{ at: UP[i].f - 1, d: 6, p: drop() }, ...(i < 9 ? [{ at: UP[i].f + UP[i].d, d: 8, p: { ...stance(HERO)({}), face: undefined, yaw: undefined } as Pose }] : [])];
face1("truth 1", w("t1") - 3, "Домашку", { med: true, side: -1, turn: 28, from: 10, say: ["t1"], gaze: [-0.2, -0.3], keys: falls(7) });
face1("truth 2", w("t2") - 3, "Собаки", { med: true, side: 1, turn: 32, from: -12, say: ["t2"], gaze: [0.2, -0.3], keys: falls(8) });
face1("truth 3", w("t3") - 3, "И", { med: true, side: -1, turn: 24, from: 14, say: ["t3"], gaze: [-0.4, 0.3], keys: [...brow(w("t3", 1)), ...falls(9)] });
// 38-39 приземление
add("landing", LAND - 1, { on: "(бух)", size: "full" }, (f) => { const t = f - LAND, k = t >= 0 && t < 9 ? Math.sin(t * 2.4) * 0.07 * (1 - t / 9) : 0; return { pos: [-2.7, 0.8 + k, 19.4], look: [-3.75, 1.05 + k, 13.8], fov: 37 }; }, (f, _t, c) => ({ actors: [star(f, { yaw: 28, keys: [{ at: -9, d: 1, p: drop() }, { at: LAND, d: 3, p: { squash: 0.8, armL: { a: 40, f: 0, a2: 60, f2: 0, hand: "open", pocket: 0 }, armR: { a: 40, f: 0, a2: 60, f2: 0, hand: "open", pocket: 0 } } }, { at: LAND + 4, d: 7, over: 0.08, p: { squash: 1 } }, { at: LAND + 12, d: 9, p: { armL: { pocket: 1, a: 18, f: 4, a2: -8, f2: 12, hand: "relaxed" }, armR: { pocket: 1, a: 18, f: 4, a2: -8, f2: 12, hand: "relaxed" } } }] }), ...dust(A, 2.0, f - LAND), kid(f, c, GROWN_UP, TE, A, 3, gape(GROWN_UP, LAND + 2, 0.5, 2), { y: hop(f - LAND, 1, 0.16) }), kid(f, c, FRIEND, FR, A, 1, gape(FRIEND, LAND + 5, -0.5, 0), { y: hop(f - LAND, 2, 0.18) }), kid(f, c, CLASSMATE, MA, A, 2, gape(CLASSMATE, LAND + 9, -0.5, 4), { y: hop(f - LAND, 3, 0.18) })] }));
face1("silence", w("ground", 3) - 2, "Тихо", { side: 1, turn: 26, from: -8, push: 2, y: () => 0, blinks: [w("ground", 3) + 8, w("ground", 3) + 16], keys: [{ at: w("ground", 3) + 2, d: 7, p: { face: { gaze: [-0.7, 0.3] }, headTilt: -3 } }] });
// 40-43 финал
add("the teacher smiles", w("smile") - 2, { push: 2, on: "Учительница", size: "close" }, () => close({ at: TE, h: 1.78, heads: 3.43 }, { side: 1, from: 10 }).cam, (f, _t, c) => ({ actors: [kid(f, c, GROWN_UP, TE, A, 3, [{ at: w("smile") + 8, d: 10, p: { headTilt: 6, face: { mouth: "smile", browL: { h: 0.05, r: 8 }, browR: { h: 0.05, r: 8 } } } }], { yaw: 34, lid: 0.25, mouth: "line" })] }));
add("I am not angry", w("angry") - 3, { on: "Я", size: "full" }, K({ pos: [-3.5, 1.1, 18.3], look: [-4.45, 1.12, 13.8], fov: 35 }), (f, _t, c) => ({ actors: [star(f, { yaw: -34, y: 0, gaze: [-0.6, 0.6], keys: brow(w("angry", 2)) }), kid(f, c, GROWN_UP, TE, A, 3, [{ at: 0, d: 1, p: { headTilt: 5, face: { gaze: [0.5, -0.5], browL: { h: 0.05, r: 8 }, browR: { h: 0.05, r: 8 } } } }, { at: end("angry") + 2, d: 5, p: { headTilt: 0, face: { gaze: [0, 0], lid: 0 } } }], { yaw: 32, say: ["angry"], mouth: "smile" }), kid(f, c, FRIEND, FR, TE, 1, idle(1, w("angry") - 40, w("angry") + 200), { yaw: -36 })] }));
add("plus one: the teacher", T1 - 4, { on: "Плюс", size: "full" }, K({ pos: [-3.3, 0.8, 19.8], look: [-4.2, 1.45, 13.8], fov: 38 }), (f, _t, c) => ({ actors: [star(f, { yaw: -36, y: 0, gaze: [-0.6, 0.2], keys: [{ at: T1 + 12, d: 8, p: { headTilt: 6, face: { gaze: [-0.7, 1] } } }] }), ...dust(TE, 1.6, f - T1), kid(f, c, GROWN_UP, TE, A, 3, [{ at: T1 + 5, d: 6, over: 0.06, p: { face: { ...WOW, mouth: "wavy" as any, gaze: [0.3, -1] }, armL: { a: 40, f: 10, a2: 60, f2: 20, hand: "open" }, armR: { a: 40, f: 10, a2: 60, f2: 20, hand: "open" } } }, { at: T1 + 7, d: 1, p: { face: { mouth: "shock" } } }], { y: HT(f), yaw: 30, mouth: "smile" }), kid(f, c, FRIEND, FR, up(TE, 1), 1, gape(FRIEND, T1 + 8, -0.6, 2), { yaw: -34 })] }));
face1("one eyebrow", end("p1b") + 14, "(пауза)", { side: -1, turn: 28, from: 10, y: () => 0, push: 3, gaze: [-0.6, 0.8], keys: [{ at: end("p1b") + 24, d: 6, p: { face: { browL: { h: 0.12, r: 10 }, gaze: [0, 0] }, headTilt: 5 } }, { at: end("p1b") + 24, d: 8, p: { face: { mouth: "smirk" } } }] });

void hit; void thing; void shrug; void cl;
export const FILM: Film = { dur: F(T.dur), pill, cuts };
