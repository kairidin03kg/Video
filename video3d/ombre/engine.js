// Ombre: движок — декорации (sets), план кадров (shots), свет, небо, титры, подкадры.
import * as THREE from 'three';
import { cl, smooth, smoother, seg } from '../part2/pose.js';
import { setEnv } from './act.js';

export const FPS = 30;
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

// ---------- камеры (возвращают {p, l, fov}); u — доля кадра 0..1, t — абсолютное время
export const CAM = {
  dolly: (p0, p1, l0, l1, fov = 35, ease = 1) => (t, u) => { const e = ease ? smooth(u) * .6 + u * .4 : u; return { p: lerp3(p0, p1, e), l: lerp3(l0, l1 || l0, e), fov }; },
  orbit: (tg, r, h, a0, a1, fov = 35, lh = 1) => (t, u, S) => { const c = tgt(S, tg, t); const a = a0 + (a1 - a0) * u; return { p: [c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r], l: [c[0], c[1] + lh, c[2]], fov }; },
  follow: (tg, off, loff = [0, 1, 0], fov = 35, lag = 0) => (t, u, S) => { const c = tgt(S, tg, t - lag), c2 = tgt(S, tg, t); return { p: [c[0] + off[0], c[1] + off[1], c[2] + off[2]], l: [c2[0] + loff[0], c2[1] + loff[1], c2[2] + loff[2]], fov, ch: typeof tg === 'string' }; },
  // крупный план: камера перед лицом актёра под углом side (рад от направления взгляда), с наездом
  face: (tg, d = 1.1, side = .35, fov = 30, h = 1.1, push = .25, dy = 0) => (t, u, S) => { const X = S.cast[tg]; const p = X.last || X.pose(t); const yaw = p.yaw + side, k = X.k; const dd = (d - push * smooth(u)) * k;
    const hy = (p.y || 0) + (h + (p.hipY || 0)) * k; return { p: [p.x + Math.sin(yaw) * dd, hy + dy * k, p.z + Math.cos(yaw) * dd], l: [p.x, hy - .02 * k, p.z], fov, ch: 1 }; },
  ots: (a, b, d = 1.0, side = .5, fov = 34) => (t, u, S) => { const A = tgt(S, a, t), Bp = tgt(S, b, t); const dx = Bp[0] - A[0], dz = Bp[2] - A[2], L = Math.hypot(dx, dz) || 1; const nx = dx / L, nz = dz / L;
    return { p: [A[0] - nx * d + nz * side * (1 + .1 * u), A[1] + 1.25, A[2] - nz * d - nx * side * (1 + .1 * u)], l: [Bp[0], Bp[1] + 1.0, Bp[2]], fov }; },
  fixed: (p, l, fov = 35) => () => ({ p, l, fov }),
  track: (p0, p1, tg, fov = 35, lh = 1) => (t, u, S) => { const c = tgt(S, tg, t); return { p: lerp3(p0, p1, smooth(u) * .5 + u * .5), l: [c[0], c[1] + lh, c[2]], fov }; },
};
function lerp3(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
function tgt(S, tg, t) { if (Array.isArray(tg)) return tg; if (typeof tg === 'function') return tg(t); if (tg[0] === '^') return S.cast[tg.slice(1)].head(t); const X = S.cast[tg]; if (!X) return S.points?.[tg] || [0, 0, 0]; const p = X.last && Math.abs((X.lastT ?? -9) - t) < 1e-6 ? X.last : X.pose(t, S.targets); return [p.x, p.y || 0, p.z]; }

// ---------- небо
function makeSky() { const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, stars: { value: 0 } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform vec3 top,mid,bot,sunDir,sunCol; uniform float stars; varying vec3 vP; float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){ float h=vP.y; vec3 c = h>0.15 ? mix(mid,top,smoothstep(.15,.75,h)) : mix(bot,mid,smoothstep(-.05,.15,h)); float s=max(dot(vP,sunDir),0.);
  c += sunCol*(pow(s,600.)*3.+pow(s,12.)*.35); vec2 g=floor(vP.xz/(vP.y+1.2)*180.); float st=step(.996,h21(g))*smoothstep(.1,.5,h)*stars; c+=vec3(st);
  gl_FragColor=vec4(c,1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), m); s.frustumCulled = false; s.renderOrder = -10; return s; }

export function createEngine(canvas, opts, build) {
  const WIDTH = opts.width || 1920, HEIGHT = opts.height || 1080;
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(WIDTH, HEIGHT, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe8ff, 60, 260);
  const cam = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, .02, 800);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x86c860, 1.05); scene.add(hemi);
  const rim = new THREE.DirectionalLight(0xbfe0ff, .6); scene.add(rim, rim.target);
  const sky = makeSky(); scene.add(sky);
  const E = { THREE, scene, cam, sun, hemi, rim, sky, sets: {}, W: WIDTH, H: HEIGHT };
  const { sets, shots, titles } = build(E);
  setEnv(opts.env || []);
  Object.values(sets).forEach(s => { s.root.visible = false; scene.add(s.root); });
  shots.sort((a, b) => a.t0 - b.t0); for (let i = 0; i < shots.length; i++) shots[i].t1 = shots[i].t1 ?? (shots[i + 1] ? shots[i + 1].t0 : 600.7);
  // темп как у конкурента: длинный план режется на части со сменой крупности (общий ↔ средний)
  if (opts.split !== 0) { const add = []; for (const sh of shots) { const d = sh.t1 - sh.t0; if (sh.hook || sh.noSplit || d < 2.2) continue; const m = Math.min(5, Math.max(2, Math.round(d / 1.25)));
      const t1 = sh.t1; const step = d / m; sh.t1 = sh.t0 + step; const fo = sh.fadeOut; delete sh.fadeOut;
      for (let j = 1; j < m; j++) { const c = Object.assign({}, sh, { t0: sh.t0 + step * j, t1: j === m - 1 ? t1 : sh.t0 + step * (j + 1), alt: j % 2 ? (j === 1 ? 1 : 3) : 2, fadeIn: 0, parent: sh }); if (j === m - 1 && fo) c.fadeOut = fo; add.push(c); } }
    shots.push(...add); shots.sort((a, b) => a.t0 - b.t0); }
  const shotAt = t => { let lo = 0, hi = shots.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (shots[m].t0 <= t) lo = m; else hi = m - 1; } return shots[lo]; };

  const P = new THREE.Vector3(), Lk = new THREE.Vector3(), tmp = new THREE.Vector3(); const ray = new THREE.Raycaster();
  // что считается «стеной» для камеры: крупные непрозрачные меши декорации (не актёры, не трава, не лучи света)
  function collidersOf(S) { const cast = new Set(); for (const k in S.cast) S.cast[k].A.root.traverse(o => cast.add(o)); const out = [];
    S.root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || cast.has(o) || o.userData.ink || o.userData.noCol) return; const m = o.material; if (!m || m.transparent || m.isLineBasicMaterial) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const sc = o.getWorldScale(tmp); if (o.geometry.boundingSphere.radius * Math.max(sc.x, sc.y, sc.z) < .25) return; out.push(o); }); return out; }
  let curSet = null;
  function pose(t, sh) {
    // флэш-вперёд (хук): кадр показывает другой момент истории
    if (sh.at != null) { t = sh.at + (t - sh.t0); sh = sh._px || (sh._px = Object.assign({}, sh, { t0: sh.at, t1: sh.at + (sh.t1 - sh.t0), at: null })); }
    const S = sets[sh.set];
    if (curSet !== S) { if (curSet) curSet.root.visible = false; S.root.visible = true; curSet = S; }
    // свет декорации (может зависеть от времени)
    const L = typeof S.light === 'function' ? S.light(t, sh) : S.light;
    scene.background = null; sky.visible = !!L.sky;
    if (L.sky) { const u = sky.material.uniforms; u.top.value.set(L.sky[0]); u.mid.value.set(L.sky[1]); u.bot.value.set(L.sky[2]); u.stars.value = L.stars || 0; u.sunCol.value.set(L.sunCol ?? 0xffe9b0); }
    else scene.background = new THREE.Color(L.bg ?? 0x000000);
    if (L.fog) { scene.fog.color.set(L.fog[0]); scene.fog.near = L.fog[1]; scene.fog.far = L.fog[2]; } else { scene.fog.near = 1e4; scene.fog.far = 1e5; }
    const sd = tmp.set(...(L.sunDir || [.45, .7, .55])).normalize(); sky.material.uniforms.sunDir.value.copy(sd);
    sun.color.set(L.sunC ?? 0xfff1d6); sun.intensity = L.sunI ?? 2.4; hemi.color.set(L.hemi?.[0] ?? 0xcfe6ff); hemi.groundColor.set(L.hemi?.[1] ?? 0x86c860); hemi.intensity = L.hemi?.[2] ?? 1.05;
    rim.color.set(L.rimC ?? 0xbfe0ff); rim.intensity = (L.rimI ?? .6) * 1.3; r.toneMappingExposure = (L.exp ?? 1) * (opts.expK ?? 1.18); hemi.intensity = Math.max(hemi.intensity * 1.15, opts.hemiMin ?? 1.25);
    // актёры
    S.t = t; if (S.pre) S.pre(t);
    for (const k in S.cast) { const X = S.cast[k]; X.apply(t, S.targets); X.lastT = t; }
    if (S.update) S.update(t, sh);
    // камера
    const u = cl((t - sh.t0) / Math.max(.01, sh.t1 - sh.t0)); const c = sh.cam(t, u, S, sh);
    P.set(...c.p); Lk.set(...c.l);
    const n = t * 1.1, amp = sh.shake ?? (c.shake ?? .012); P.x += Math.sin(n * 1.7) * amp + Math.sin(n * 4.1) * amp * .3; P.y += Math.sin(n * 2.3 + 1) * amp * .8; Lk.x += Math.sin(n * 1.3 + 2) * amp * .5;
    if (sh.jolt) { const d = t - sh.jolt; if (d > 0 && d < .6) { const s = Math.exp(-d * 7) * .06; P.x += Math.sin(d * 60) * s; P.y += Math.sin(d * 75) * s; } }
    // шире планы: близкая камера получает более широкий угол и смотрит чуть ниже (виден корпус и соседи)
    if (sh.alt) { const vx = P.x - Lk.x, vz = P.z - Lk.z, dd = Math.hypot(vx, P.y - Lk.y, vz) || 1; const side = (sh.alt === 3 ? -1 : 1) * Math.min(.35, dd * .18);
      c.fov = dd < 2.4 ? Math.min(60, c.fov * 1.45) : c.fov * (sh.alt === 2 ? .7 : .6); if (dd >= 2.4) sh._tight = 1; }
    if (!sh.tight && opts.wide !== 0 && c.ch) { const d0 = P.distanceTo(Lk), mn = opts.minD ?? 1.6; if (d0 < mn) { const f = mn / Math.max(d0, .05); P.set(Lk.x + (P.x - Lk.x) * f, Lk.y + (P.y - Lk.y) * f, Lk.z + (P.z - Lk.z) * f); } }
    if (opts.collide !== 0 && !sh.noCollide) { const cl_ = S._col || (S._col = collidersOf(S)); const dir = tmp.set(P.x - Lk.x, P.y - Lk.y, P.z - Lk.z); const dist = dir.length(); dir.normalize();
      ray.set(Lk, dir); ray.near = .25; ray.far = dist; const h = ray.intersectObjects(cl_, false)[0]; if (h) { const dd = Math.max(.3, h.distance - .1); P.set(Lk.x + dir.x * dd, Lk.y + dir.y * dd, Lk.z + dir.z * dd); } }
    let fov = c.fov; if (!sh.tight && opts.wide !== 0) { const dd = P.distanceTo(Lk); const kf = dd < 1.7 ? 1.3 : dd < 3 ? 1.3 - .05 * (dd - 1.7) / 1.3 : dd < 6 ? 1.25 - .13 * (dd - 3) / 3 : 1.12; fov = Math.min(60, fov * kf); }
    // актёры, закрывающие объект съёмки у самой камеры, на этот кадр прячем (киношный «чит»)
    if (!sh.noCheat) { const vx = Lk.x - P.x, vy = Lk.y - P.y, vz = Lk.z - P.z, L2 = vx * vx + vy * vy + vz * vz;
      for (const k in S.cast) { const X = S.cast[k], q = X.last; if (!q || !X.A.root.visible) continue; const kk = X.k || 1;
        for (const hy of [.55, 1.15]) { const cx = q.x - P.x, cy = (q.y || 0) + (hy + (q.hipY || 0)) * kk - P.y, cz = q.z - P.z; const s_ = (cx * vx + cy * vy + cz * vz) / L2;
          if (s_ <= 0 || s_ > .8) continue; const dx = cx - vx * s_, dy = cy - vy * s_, dz = cz - vz * s_; if (dx * dx + dy * dy + dz * dz < (.45 * kk) ** 2) { X.A.root.visible = false; break; } } } }
    cam.position.copy(P); cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.lookAt(Lk); if (c.roll) cam.rotateZ(c.roll);
    // тень солнца следует за точкой интереса
    const fx = Lk.x * .6 + P.x * .4, fy = Lk.y * .6 + P.y * .4, fz = Lk.z * .6 + P.z * .4; const sw = L.shadowW ?? 8;
    sun.target.position.set(fx, fy, fz); sun.position.set(fx + sd.x * 40, fy + sd.y * 40, fz + sd.z * 40);
    Object.assign(sun.shadow.camera, { left: -sw, right: sw, top: sw, bottom: -sw, near: 1, far: 100 }); sun.shadow.camera.updateProjectionMatrix();
    rim.target.position.set(fx, fy, fz); rim.position.set(fx - sd.x * 30, fy + 18, fz - sd.z * 30 - 10);
    sky.position.copy(cam.position);
  }

  // ---------- титры (HUD): дни недели, звуки-надписи
  const hc = document.createElement('canvas'); hc.width = WIDTH; hc.height = HEIGHT; const hg = hc.getContext('2d'); const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
  const hud = new THREE.Scene(), hudCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const hq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: ht, transparent: true, depthTest: false, toneMapped: false })); hud.add(hq);
  let hudOn = false;
  function drawHud(t) { hg.clearRect(0, 0, WIDTH, HEIGHT); hudOn = false; const s = WIDTH / 1920;
    for (const T of titles) { if (t < T.t0 || t > T.t1) continue; hudOn = true; const u = (t - T.t0) / (T.t1 - T.t0); const ain = smooth(seg(t, T.t0, T.t0 + .18)), aout = 1 - smooth(seg(t, T.t1 - .2, T.t1));
      const pop = 1 + .25 * Math.exp(-(t - T.t0) * 9) * Math.cos((t - T.t0) * 20); hg.save(); hg.globalAlpha = ain * aout;
      const x = (T.x ?? .5) * WIDTH, y = (T.y ?? .2) * HEIGHT; hg.translate(x, y); hg.rotate(T.rot ?? -.04); hg.scale(pop * s, pop * s);
      hg.font = `900 ${T.size || 120}px "Arial Black", Impact, sans-serif`; hg.textAlign = 'center'; hg.textBaseline = 'middle';
      if (T.box) { const w = hg.measureText(T.text).width + 80; hg.fillStyle = T.box; hg.beginPath(); hg.roundRect(-w / 2, -(T.size || 120) * .62, w, (T.size || 120) * 1.24, 26); hg.fill(); }
      hg.lineJoin = 'round'; hg.lineWidth = (T.size || 120) * .16; hg.strokeStyle = T.stroke || '#1a1420'; hg.strokeText(T.text, 0, 0); hg.fillStyle = T.col || '#ffd23a'; hg.fillText(T.text, 0, 0); hg.restore(); }
    ht.needsUpdate = true; }

  // ---------- подкадры (размытие движения + сглаживание)
  const rtOpt = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace, depthBuffer: true };
  const rtS = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, rtOpt), rtA = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, rtOpt), rtB = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, rtOpt);
  const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
  const blendM = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 }, vig: { value: 0 }, fade: { value: 0 } }, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D a,b; uniform float k; varying vec2 vU; void main(){ gl_FragColor = mix(texture2D(a,vU), texture2D(b,vU), k); }' });
  const outM = new THREE.ShaderMaterial({ uniforms: { m: { value: null }, vig: { value: .25 }, fade: { value: 0 }, flash: { value: 0 }, lift: { value: .14 } }, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: 'uniform sampler2D m; uniform float vig,fade,flash,lift; varying vec2 vU; void main(){ vec4 c=texture2D(m,vU); vec2 d=vU-.5; c.rgb*=1.-vig*dot(d,d)*2.2; c.rgb=pow(max(c.rgb,0.),vec3(.86)); c.rgb=c.rgb*(1.-lift)+lift*vec3(.36,.30,.55)*(1.-dot(c.rgb,vec3(.33))); c.rgb=mix(c.rgb,vec3(0.),fade); c.rgb=mix(c.rgb,vec3(1.),flash); gl_FragColor=c; }' });
  const fsBlend = new THREE.Mesh(fsGeo, blendM), fsOut = new THREE.Mesh(fsGeo, outM); const fsS1 = new THREE.Scene(); fsS1.add(fsBlend); const fsS2 = new THREE.Scene(); fsS2.add(fsOut);
  const SUB = opts.sub || 1; const jit = [[.25, .25], [-.25, -.25], [.25, -.25], [-.25, .25]];
  function renderFrame(n) {
    const t0 = n / FPS; const sh = shotAt(t0); let acc = rtA, oth = rtB;
    for (let i = 0; i < SUB; i++) { const ts = Math.max(sh.t0, Math.min(sh.t1 - 1e-4, t0 + (SUB > 1 ? (i / SUB - .5) * .5 / FPS : 0)));
      pose(ts, sh); const [jx, jy] = SUB > 1 ? jit[i % 4] : [0, 0]; if (SUB > 1) cam.setViewOffset(WIDTH, HEIGHT, jx, jy, WIDTH, HEIGHT);
      r.setRenderTarget(rtS); r.render(scene, cam); blendM.uniforms.a.value = oth.texture; blendM.uniforms.b.value = rtS.texture; blendM.uniforms.k.value = 1 / (i + 1);
      r.setRenderTarget(acc); r.render(fsS1, fsCam); [acc, oth] = [oth, acc]; }
    cam.clearViewOffset();
    // затемнение на границах «главы» и вспышки
    let fade = 0, flash = 0; if (sh.fadeIn) fade = Math.max(fade, 1 - smooth(seg(t0, sh.t0, sh.t0 + sh.fadeIn))); if (sh.fadeOut) fade = Math.max(fade, smooth(seg(t0, sh.t1 - sh.fadeOut, sh.t1)));
    if (sh.flash) for (const f of [].concat(sh.flash)) { const d = t0 - f; if (d > 0 && d < .4) flash = Math.max(flash, .8 * Math.exp(-d * 9)); }
    outM.uniforms.m.value = oth.texture; outM.uniforms.fade.value = fade; outM.uniforms.flash.value = flash; outM.uniforms.vig.value = (sh.vig ?? .3) * .5; outM.uniforms.lift.value = opts.lift ?? .14;
    r.setRenderTarget(null); r.autoClear = true; r.render(fsS2, fsCam);
    drawHud(t0); if (hudOn) { r.autoClear = false; r.render(hud, hudCam); r.autoClear = true; }
  }
  return { renderFrame, shots, sets, E, shotAt, FPS };
}
