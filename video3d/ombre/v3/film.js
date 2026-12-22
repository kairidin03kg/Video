// Движок фильма: сцены (декорации) строятся по требованию, кадры по таймкодам озвучки,
// актёры — рисованные плоскости, камера плавная, поверх — 2D-графика (цифры, пузыри).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeCut } from './cut.js';
import { CHARS, shadowOf, kid } from './rig2d.js';
import { io, sm, seg, lerp, cl } from './motion.js';

export async function createFilm(canvas, W, H, story) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.autoClear = false;
  const cam = new THREE.PerspectiveCamera(36, W / H, .03, 200);
  const pm = new THREE.PMREMGenerator(r); const envTex = pm.fromScene(new RoomEnvironment(), .04).texture;
  const ENV = await (await fetch('env_full.json')).json(); const amp = t => ENV.v[Math.max(0, Math.min(ENV.v.length - 1, Math.round(t * ENV.fps)))] || 0;
  // HUD
  const hc = document.createElement('canvas'); hc.width = W; hc.height = H; const hg = hc.getContext('2d'); const htex = new THREE.CanvasTexture(hc); htex.colorSpace = THREE.SRGBColorSpace;
  const hscene = new THREE.Scene(), hcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const hq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: htex, transparent: true, depthTest: false, toneMapped: false })); hscene.add(hq);

  if (story.setAmp) story.setAmp(amp);
  const stages = {};
  function stage(name) {
    if (stages[name]) return stages[name];
    const S = story.sets[name](); const scene = new THREE.Scene(); scene.add(S.root); scene.environment = envTex; scene.environmentIntensity = .3;
    const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = S.shadowBox || 4.5;
    Object.assign(sun.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: .5, far: 40 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 6; sun.shadow.blurSamples = 16;
    const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, .6), key = new THREE.DirectionalLight(0xffffff, .7), lamp = new THREE.PointLight(0xffd8a0, 0, 7, 1.6), lamp2 = new THREE.PointLight(0xffd8a0, 0, 7, 1.6);
    key.position.set(3, 3.5, 4); scene.add(sun, sun.target, hemi, key, lamp, lamp2);
    const st = { S, scene, sun, hemi, key, lamp, lamp2, actors: {} }; stages[name] = st; return st;
  }
  function applyLight(st, L) {
    const { S, sun, hemi, key, lamp, lamp2 } = st; st.scene.background = new THREE.Color(L.bg);
    const sp = L.sunPos || S.sun.pos, stt = L.sunTarget || S.sun.target; sun.position.set(...sp); sun.target.position.set(...stt); sun.intensity = L.sunI; sun.color.set(L.sunC); sun.visible = L.sunI > 0.01;
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; key.intensity = L.key ?? .7; if (L.keyC) key.color.set(L.keyC);
    for (const [lp, LL] of [[lamp, L.lamp], [lamp2, L.lamp2]]) { if (LL) { lp.position.set(...LL.pos); lp.color.set(LL.col); lp.intensity = LL.i; lp.distance = LL.d || 7; } else lp.intensity = 0; }
    st.scene.environmentIntensity = L.env ?? .3; r.toneMappingExposure = L.exposure ?? .92;
  }
  const CAST = { hero: [CHARS.hero, 1.32], shadow: [shadowOf(CHARS.hero), 1.34, { opacity: .92, order: 1 }], mom: [CHARS.mom, 1.74], dad: [CHARS.dad, 1.82], ines: [CHARS.ines, 1.36], noe: [CHARS.noe, 1.06], prof: [CHARS.prof, 1.72] };
  for (let i = 0; i < 24; i++) CAST['kid' + i] = [kid(i), 1.26 + (i % 4) * .04];
  Object.assign(CAST, story.cast || {});
  function actor(st, name) { if (st.actors[name]) return st.actors[name]; const [C, h, o] = CAST[name]; const X = makeCut(C, h, o || {}); st.scene.add(X.root); st.actors[name] = X; return X; }

  const shots = story.shots; shots.sort((a, b) => a.t0 - b.t0);
  const shotAt = t => { let i = 0; while (i + 1 < shots.length && shots[i + 1].t0 <= t) i++; return i; };
  const tmpL = new THREE.Vector3();
  function render(t) {
    const i = shotAt(t), sh = shots[i], t1 = shots[i + 1] ? shots[i + 1].t0 : story.end, u = cl((t - sh.t0) / (t1 - sh.t0));
    const st = stage(sh.set); const L = { ...(st.S[sh.light || 'light']) }; if (sh.lightFn) sh.lightFn(t, L, u); applyLight(st, L);
    const ctx = { t, u, t0: sh.t0, t1, amp, cam, st, S: st.S, A: n => actor(st, n) };
    // актёры
    const cast = sh.act ? sh.act(t, ctx) : {}; for (const n in st.actors) st.actors[n].visible = false;
    // камера (нужна до обновления актёров)
    const c = sh.cam(t, u, ctx); cam.position.set(...c.p); tmpL.set(...c.l);
    // лёгкое «дыхание» камеры: оператор живой, но без тряски
    const hb = (sh.hand ?? 1) * .006; cam.position.x += Math.sin(t * .9) * hb; cam.position.y += Math.sin(t * 1.3 + 1) * hb * .7; tmpL.x += Math.sin(t * .7 + 2) * hb * .5;
    if (sh.shake) { const k = typeof sh.shake === 'function' ? sh.shake(t) : sh.shake; cam.position.x += Math.sin(t * 61) * k; cam.position.y += Math.sin(t * 47 + 1) * k; }
    cam.lookAt(tmpL); if (c.roll) cam.rotateZ(c.roll); cam.fov = c.fov || 36; cam.updateProjectionMatrix();
    for (const n in cast) { const a = cast[n]; if (!a) continue; const X = actor(st, n); X.visible = true; X.pos.set(a.x, a.y || 0, a.z); X.yaw = a.yaw ?? 0; X.sitY = a.sitY ?? null; X.flat = a.flat || 0; X.alpha = a.alpha ?? 1; X.pull = a.pull ?? 0; X.scale = a.scale ?? 1; X.blobOn = a.blob ?? true; X.shadowCast = a.cast ?? true; X.flatYaw = a.fy ?? null;
      const P = { t, ...(a.P || {}) }; if (a.turn != null) P.turn = a.turn; X.mat.color.set(a.tint ?? L.tint ?? 0xffffff); X.update(P, cam); }
    for (const n in st.actors) if (!st.actors[n].visible) st.actors[n].root.visible = false;
    if (st.S.tick) st.S.tick(t, cam, ctx, sh); if (sh.tick) sh.tick(t, ctx);
    r.clear(); r.render(st.scene, cam);
    // HUD и переходы
    hg.clearRect(0, 0, W, H); let used = false;
    if (sh.hud) { sh.hud(hg, t, W, H, ctx); used = true; }
    const fadeA = Math.max(sh.fadeIn ? 1 - seg(t, sh.t0, sh.t0 + sh.fadeIn) : 0, sh.fadeOut ? seg(t, t1 - sh.fadeOut, t1) : 0, story.globalFade ? story.globalFade(t) : 0);
    if (fadeA > 0) { hg.fillStyle = `rgba(10,8,20,${fadeA})`; hg.fillRect(0, 0, W, H); used = true; }
    if (sh.flash) { const f = 1 - seg(t, sh.flash, sh.flash + .35); if (t >= sh.flash && f > 0) { hg.fillStyle = `rgba(255,250,220,${f})`; hg.fillRect(0, 0, W, H); used = true; } }
    if (used) { htex.needsUpdate = true; r.toneMapping = THREE.NoToneMapping; r.render(hscene, hcam); r.toneMapping = THREE.NeutralToneMapping; }
  }
  return { render, cam, stage, renderer: r };
}

// ---------- помощники камеры
export const V3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
// плавный проезд: позиция и точка взгляда от a к b, с разгоном и торможением
export const dolly = (pa, la, pb, lb, fov = 36, fovB) => (t, u) => { const e = io(u) * .75 + u * .25; return { p: V3(pa, pb, e), l: V3(la, lb, e), fov: lerp(fov, fovB ?? fov, e) }; };
// камера следует за актёром (функция позиции), с отставанием
export const follow = (getPos, off, lookOff = [0, .9, 0], fov = 36) => (t, u, ctx) => { const q = getPos(t - .25, ctx), p = getPos(t, ctx); return { p: [q[0] + off[0], q[1] + off[1], q[2] + off[2]], l: [p[0] + lookOff[0], p[1] + lookOff[1], p[2] + lookOff[2]], fov }; };
// облёт вокруг точки
export const orbit = (c, R, h, a0, a1, fov = 36, ly = 0) => (t, u) => { const a = lerp(a0, a1, io(u) * .7 + u * .3); return { p: [c[0] + Math.sin(a) * R, c[1] + h, c[2] + Math.cos(a) * R], l: [c[0], c[1] + ly, c[2]], fov }; };
export const still = (p, l, fov = 36) => () => ({ p, l, fov });

// ---------- HUD-графика
export function bubble(g, x, y, w, h, text, o = {}) { // облачко-комментарий
  g.save(); g.translate(x, y); const s = o.s ?? 1; g.scale(s, s); g.fillStyle = o.bg || '#ffffff'; g.strokeStyle = '#211a5a'; g.lineWidth = 6; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 26); g.moveTo(-w * .2, h / 2 - 2); g.lineTo(-w * .3, h / 2 + 34); g.lineTo(-w * .05, h / 2 - 2); g.fill(); g.stroke();
  g.fillStyle = o.col || '#211a5a'; g.font = `bold ${o.fs || 44}px "Comic Sans MS", "Trebuchet MS", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 0); g.restore();
}
export function bigNum(g, W, H, n, text, a, x = .5, y = .13) { x = .5; y = .11; // номер правила
  if (a <= 0) return; g.save(); g.globalAlpha = Math.min(1, a); const s = .6 + .4 * Math.min(1, a * 1.5); g.translate(W * x, H * y); g.scale(s, s);
  g.font = 'bold 120px "Arial Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = '#211a5a'; g.strokeText(n, 0, 0); g.fillStyle = '#ffd23a'; g.fillText(n, 0, 0);
  if (text) { g.font = 'bold 46px "Arial Black", sans-serif'; g.lineWidth = 11; g.strokeText(text, 0, 95); g.fillStyle = '#ffffff'; g.fillText(text, 0, 95); }
  g.restore();
}
