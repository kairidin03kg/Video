// Сцена «Тучка и школьный автобус»: 30 с, 30 к/с, 1920×1080. renderFrame(n) детерминирован, n может быть дробным.
import * as THREE from 'three';
import { makeHero, applyPose } from './hero.js';
import { build, poseAt, W, Winv, EV, FPS, DUR, FRAMES, STOP_X, BUS2_X, timeSpeed } from './motion.js';
import { makeWorld, ROADY } from './world.js';
import { cl, smooth, smoother, seg, easeOut, easeIn } from './pose.js';

export function createScene(canvas, opts = {}) {
  const WIDTH = opts.width || 1920, HEIGHT = opts.height || 1080;
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.setSize(WIDTH, HEIGHT, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe8ff, 60, 260);
  const cam = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, .05, 900); cam.userData.vz = 'камера';

  // --- свет: солнце (тёплое, сбоку-спереди), небо/земля, контровой
  const sunDir = new THREE.Vector3(.55, .62, .56).normalize();
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 2;
  scene.add(sun, sun.target); sun.userData.vz = 'солнце';
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x86c860, 1.05); scene.add(hemi); hemi.userData.vz = 'небо';
  const rim = new THREE.DirectionalLight(0xbfe0ff, .7); rim.position.set(-6, 5, -8); scene.add(rim); rim.userData.vz = 'контровой';

  const world = makeWorld(scene); world.skyM.uniforms.sunDir.value.copy(sunDir);
  const hero = makeHero(); scene.add(hero.root);
  const P = build();
  const pose = w => poseAt(P, w);

  // --- расстановка мира по пути героя
  const pSplash = pose(EV.splash), pJump = pose((EV.takeoff + EV.land) / 2), pLand = pose(EV.land + .12);
  world.puddle(pSplash.footR.x + .05, pSplash.footR.z, .75, .42);
  world.puddle(pJump.x, .35, 1.15, .62);
  world.puddle(pLand.x + .45, .35, .55, .34);
  // разбрызгиватель на газоне у лужи
  const spr = new THREE.Group(); spr.position.set(pJump.x - .4, 0, 1.75); scene.add(spr); spr.userData.vz = 'разбрызгиватель';
  { const base = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, .08, 16), new THREE.MeshToonMaterial({ color: 0x3a9a5a })); base.position.y = .04; spr.add(base);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .18, 8), new THREE.MeshToonMaterial({ color: 0xd0d0d8 })); head.position.y = .15; spr.add(head); spr.userData.head = head; }
  // дома, деревья, заборы — с разрывами под кадры
  let hp = 0; for (let x = -18; x < 95; x += rrStep(hp)) { world.house(x, 14.5 + (hp % 2) * 1.2, Math.PI, hp); world.house(x + 6.5, -20 - (hp % 3) * .8, 0, hp + 2); hp++; }
  function rrStep(i) { return 13 + (i * 37 % 5); }
  for (let x = -20, i = 0; x < 95; x += 7 + (i * 13 % 6), i++) { world.tree(x + 2, 8.5 + (i % 3) * 1.6, .85 + (i % 4) * .1); world.tree(x + 5.5, -12.5 - (i % 2) * 2, .9 + (i % 3) * .1); }
  world.fence(6.5, -25, 95, [[-2, 0], [12, 13.5], [27, 28.5], [41, 42.5], [56, 57.5], [70, 71.5]]);
  world.fence(-11, -25, 95, [[5, 6.5], [20, 21.5], [36, 37.5], [51, 52.5]]);
  // знак остановки
  { const g = new THREE.Group(); g.position.set(STOP_X + 2.2, 0, -.15); scene.add(g); g.userData.vz = 'остановка';
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.6, 10), new THREE.MeshToonMaterial({ color: 0xcfd6de })); pole.position.y = 1.3; g.add(pole);
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ffd21a'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#16161e'; x.font = 'bold 120px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('🚌', 128, 140); x.font = 'bold 44px Inter, sans-serif'; x.fillText('ШКОЛА', 128, 225);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sg = new THREE.Mesh(new THREE.BoxGeometry(.6, .6, .04), [0, 0, 0, 0, new THREE.MeshToonMaterial({ map: t }), new THREE.MeshToonMaterial({ map: t })].map(m => m || new THREE.MeshToonMaterial({ color: 0xffd21a }))); sg.position.y = 2.45; sg.rotation.y = Math.PI / 2 - .4; g.add(sg);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

  // --- автобус: положение двери по времени
  const bus = world.bus; const BUSZ = -.4 - .17 - bus.Wd / 2; bus.root.position.set(0, ROADY, BUSZ);
  const door1 = STOP_X + .15, door2 = BUS2_X - .15;
  function busDoorX(w) { if (w < EV.busLeave) return door1; if (w < EV.busGo) return door1 + (door2 - door1) * smoother(seg(w, EV.busLeave, EV.busLeave + 3.55));
    const d = w - EV.busGo; return door2 + .5 * 2.0 * d * d; }
  const busV = w => (busDoorX(w + .02) - busDoorX(w - .02)) / .04, busA = w => (busV(w + .05) - busV(w - .05)) / .1;
  function doorOpen(w) { if (w < EV.doorsClose1 + .35) return 1 - smooth(seg(w, EV.doorsClose1, EV.doorsClose1 + .35));
    if (w < EV.doorsClose2) return smooth(seg(w, EV.doorsOpen, EV.doorsOpen + .4)); return 1 - smooth(seg(w, EV.doorsClose2, EV.doorsClose2 + .35)); }
  function updBus(w) { const dx = busDoorX(w); bus.root.position.x = dx - bus.doorX; const o = doorOpen(w);
    bus.doors.forEach(h => { h.rotation.y = -h.userData.s * o * 1.45; });
    bus.wheels.forEach(wh => { wh.rotation.z = -(dx - door1) / .5; });
    const a = busA(w); bus.root.rotation.z = cl(-a * .006, -.02, .02); bus.root.position.y = ROADY + Math.abs(a) * .002;
    const stopped = busV(w) < .05; bus.stopArm.rotation.y = -Math.PI / 2 * (stopped ? 1 : 0) * Math.min(1, o * 3 + (w > EV.busBrake && w < EV.busGo ? 1 : 0));
    bus.brakeL.opacity = (w > EV.busBrake && w < EV.busBrake + 1.0) || (w > EV.busLeave - .5 && w < EV.busLeave) ? .85 : 0;
    bus.kids.forEach(k => { const wave = w > EV.doorsOpen && w < EV.busGo + 2 ? 1 : 0; k.userData.hand.position.y = .05 + wave * (.15 + .06 * Math.sin(w * 11 + k.userData.ph)); k.position.y = .55 + 1.52 + wave * .12; k.position.z = 1.225 + .03 + wave * .08; k.rotation.y = .4 * Math.sin(w * .7 + k.userData.ph) * .5; }); }

  // --- частицы: вода (капли) и пыль/дым
  const dropMax = 700, puffMax = 160;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshToonMaterial({ color: 0x8fd6ff }), dropMax); drops.userData.vz = 'брызги'; drops.frustumCulled = false; scene.add(drops);
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1, 2), new THREE.MeshToonMaterial({ color: 0xf3eee4 }), puffMax); puffs.userData.vz = 'пыль'; puffs.frustumCulled = false; scene.add(puffs);
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // удары стоп: моменты касания (для пыли в рывке)
  const strikes = []; { let prevL = 1, prevR = 1; for (let w = 0; w < 25.5; w += 1 / 120) { const p = pose(w); for (const f of ['L', 'R']) { const y = p['foot' + f].y; const pr = f === 'L' ? prevL : prevR; if (pr > .1 && y <= .1) strikes.push({ w, x: p['foot' + f].x, z: p['foot' + f].z }); if (f === 'L') prevL = y; else prevR = y; } } }
  function updParticles(w) {
    let nd = 0; const put = (x, y, z, s) => { if (nd >= dropMax) return; m4.compose(V.set(x, y, z), q0, S.set(s, s * 1.4, s)); drops.setMatrixAt(nd++, m4); };
    // всплеск в первой луже
    const sp = (w0, x0, z0, n, pw) => { const a = w - w0; if (a < 0 || a > 1.2) return; for (let i = 0; i < n; i++) { const th = hash(i + w0) * Math.PI * 2, el = .5 + hash(i * 3.1 + w0) * .9, v = pw * (.5 + hash(i * 7.7 + w0));
        const vx = Math.cos(th) * Math.cos(el) * v + 1.2, vz = Math.sin(th) * Math.cos(el) * v, vy = Math.sin(el) * v * 1.3; const y = vy * a - 4.9 * a * a; if (y < 0) continue; put(x0 + vx * a, y + .02, z0 + vz * a, 1.4 - a); } };
    sp(EV.splash, pSplash.footR.x, pSplash.footR.z, 160, 2.2);
    sp(EV.land + .1, pLand.x + .4, .35, 60, 1.4);
    // разбрызгиватель: веер дуг, качается туда-сюда
    const hx = spr.position.x, hz = spr.position.z; for (let i = 0; i < 300; i++) { const born = Math.floor(w / .012) * .012 - i * .012; const a = w - born; if (a > 1.0) break;
      const sw = Math.sin(born * 1.6) * .9 - .25, v = 3.6 + hash(born * 91) * .8; const vx = Math.sin(sw) * v * .75, vz = -Math.cos(sw) * v * .75, vy = v * .62;
      const y = .2 + vy * a - 4.9 * a * a; if (y < 0) continue; put(hx + vx * a, y, hz + vz * a, .8); }
    // пот при одышке
    if (w > EV.knees0 && w < EV.sigh1) { const hd = hero.J.head.getWorldPosition(new THREE.Vector3()); for (let k = 0; k < 4; k++) { const w0 = EV.knees0 + .3 + k * .45, a = w - w0; if (a < 0 || a > .5) continue; const sx = k % 2 ? 1 : -1;
        put(hd.x + sx * (.2 + a * .6), hd.y + .25 + a * 1.2 - 4.9 * a * a, hd.z + .05, 1.8); } }
    drops.count = nd; drops.instanceMatrix.needsUpdate = true;
    let np = 0; const pp = (x, y, z, s, col) => { if (np >= puffMax) return; m4.compose(V.set(x, y, z), q0, S.set(s, s * .8, s)); puffs.setMatrixAt(np++, m4); };
    for (const st of strikes) { if (st.w < EV.dash || st.w > EV.board) continue; const a = w - st.w; if (a < 0 || a > .7) continue; for (let k = 0; k < 4; k++) { const ang = hash(st.w * 10 + k) * 6.3; pp(st.x - a * .5 + Math.cos(ang) * a * .3, .05 + a * .25, st.z + Math.sin(ang) * a * .3, (.4 + a * 1.6) * (1 - a / .7) + .01); } }
    for (const w0 of [EV.busLeave, EV.busGo]) { const a = w - w0; if (a < 0 || a > 1.6) continue; const ex = busDoorX(w0) - bus.doorX - bus.L / 2 - .3; for (let k = 0; k < 8; k++) { const b = a - k * .12; if (b < 0) continue; pp(ex - b * .8, .25 + b * .5 + ROADY, BUSZ + .6 + hash(k) * .3, (.5 + b * 2) * (1 - b / 1.6) + .01); } }
    puffs.count = np; puffs.instanceMatrix.needsUpdate = true;
    spr.userData.head.rotation.y = Math.sin(w * 1.6) * .9;
  }

  // --- оверлей: титры (рисуются поверх, без размытия)
  const hud = new THREE.Scene(), hudCam = new THREE.OrthographicCamera(-960, 960, 540, -540, -10, 10);
  function textTex(lines, size, fill, stroke) { const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const g = c.getContext('2d'); g.textBaseline = 'middle'; g.lineJoin = 'round';
    const cx = size === 'c' ? 1024 : 40; g.textAlign = size === 'c' ? 'center' : 'left';
    lines.forEach(([t, sz, col], i) => { g.font = `800 ${sz}px "Inter", "DejaVu Sans", sans-serif`; const y = (size === 'c' ? 256 : 150) + i * (sz * .95 + 20);
      g.lineWidth = sz * .2; g.strokeStyle = stroke; g.strokeText(t, cx, y + 8); g.strokeText(t, cx, y); g.fillStyle = col || fill; g.fillText(t, cx, y); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const titles = [
    { t0: 1.05, t1: 3.0, lines: [['ТУЧКА', 150, '#ffffff'], ['опаздывает в школу', 76, '#ffd34a']], x: -880, y: 330 },
    { t0: 6.15, t1: 7.9, lines: [['ПРЫЖОК', 140, '#ffffff'], ['через лужу', 72, '#8fd6ff']], x: -880, y: 330 },
    { t0: 17.55, t1: 19.45, lines: [['СКОРОСТЬ', 140, '#ffffff'], ['последний шанс', 72, '#ff8a5a']], x: -880, y: 330 },
    { t0: 26.3, t1: 30.5, lines: [['ПОЕХАЛИ!', 230, '#ffd34a']], x: 0, y: 40, center: true },
  ].map(T => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1024, 256), new THREE.MeshBasicMaterial({ map: textTex(T.lines, T.center ? 'c' : 0, '#fff', '#1b1230'), transparent: true, depthTest: false, toneMapped: false }));
    m.position.set(T.center ? 0 : T.x + 742, T.y, 0); hud.add(m); T.m = m; return T; });
  const vign = new THREE.Mesh(new THREE.PlaneGeometry(1920, 1080), new THREE.ShaderMaterial({ transparent: true, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy/vec2(960.,540.),0.,1.); }',
    fragmentShader: 'varying vec2 vU; void main(){ vec2 d=vU-.5; float v=smoothstep(.45,.95,length(d*vec2(1.25,1.))); gl_FragColor=vec4(0.05,0.02,0.12,v*.35); }' })); vign.renderOrder = -1; hud.add(vign);
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(1920, 1080), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, toneMapped: false })); hud.add(flash);
  function updHud(t) { titles.forEach(T => { const a = seg(t, T.t0, T.t0 + .25), b = 1 - seg(t, T.t1 - .25, T.t1); const v = Math.min(a, b); T.m.visible = v > 0;
      const pop = T.center ? (1 + .25 * Math.exp(-(t - T.t0) * 6) * Math.cos((t - T.t0) * 18)) : 1; T.m.scale.setScalar((T.center ? 1.15 : 1.45) * pop * (.85 + .15 * easeOut(a)));
      T.m.material.opacity = v; if (!T.center) T.m.position.x = T.x + 742 - 60 * (1 - easeOut(a)); });
    // короткая вспышка на склейке в замедление
    flash.material.opacity = Math.max(0, .5 - Math.abs(t - 6.02) * 4) + Math.max(0, .4 - Math.abs(t - 17.48) * 4); }

  // --- камеры: план кадров (время выхода t)
  const H = new THREE.Vector3(), C = new THREE.Vector3(), Lk = new THREE.Vector3(), Pc = new THREE.Vector3();
  const lerp = (a, b, u) => a + (b - a) * u;
  const shots = [
    { t0: 0, t1: 1.0, name: 'Брызги', f: (t, w, p) => { const x = pSplash.footR.x; Pc.set(x + 1.0 - t * .25, .14, pSplash.footR.z + .95); Lk.set(x, .16, pSplash.footR.z); return 30; } },
    { t0: 1.0, t1: 2.4, name: 'Бег на камеру', f: (t, w, p) => { Pc.set(p.x + 3.6 - (t - 1) * .5, .95, p.z + .35); Lk.set(p.x, H.y - .15, p.z); return 30; } },
    { t0: 2.4, t1: 3.6, name: 'Улица общий', f: (t, w, p) => { const u = (t - 2.4) / 1.2; Pc.set(p.x - 7 + u * 3, 3.6 - u * .5, -9.4); Lk.set(p.x + 9, .9, 0); return 44; } },
    { t0: 3.6, t1: 4.7, name: 'Сбоку низко', f: (t, w, p) => { Pc.set(p.x + .25, .42, p.z + 2.7); Lk.set(p.x + .25, .62, p.z); return 34; } },
    { t0: 4.7, t1: 5.5, name: 'Из-за плеча', f: (t, w, p) => { Pc.set(p.x - 1.7, 1.3, p.z + .55); Lk.set(p.x + 12, .9, -.9); return 36; } },
    { t0: 5.5, t1: 6.02, name: 'Лицо', f: (t, w, p) => { Pc.set(p.x + 1.35, 1.25, p.z + .95); Lk.copy(H); return 24; } },
    { t0: 6.02, t1: 8.1, name: 'Прыжок облёт', f: (t, w, p) => { const u = (t - 6.02) / 2.08, a = lerp(1.25, -.7, smooth(u)); Pc.set(H.x + Math.sin(a) * 2.7, .95 + u * .4, H.z + Math.cos(a) * 2.7); Lk.set(H.x, H.y - .35, H.z); return 34; } },
    { t0: 8.1, t1: 9.4, name: 'Поскользнулась', f: (t, w, p) => { Pc.set(p.x - .2, .75, p.z + 3.2); Lk.set(p.x, .62, p.z); return 34; } },
    { t0: 9.4, t1: 10.4, name: 'За ней к автобусу', f: (t, w, p) => { Pc.set(p.x - 2.6, 1.45, p.z + 2.2); Lk.set(p.x + 4, .95, -.6); return 36; } },
    { t0: 10.4, t1: 11.3, name: 'Дверь закрывается', f: (t, w, p) => { const d = busDoorX(w); Pc.set(d - 3.4, 1.15, 2.9); Lk.set(d - .3, 1.0, -.8); return 34; } },
    { t0: 11.3, t1: 12.4, name: 'Хлоп по двери', f: (t, w, p) => { Pc.set(p.x + 2.3, 1.1, p.z + 1.7); Lk.set(p.x + .2, .9, p.z - .3); return 32; } },
    { t0: 12.4, t1: 13.9, name: 'Автобус уехал', f: (t, w, p) => { Pc.set(p.x - 3.4, .6, p.z + 1.7); Lk.set(p.x + 3, .95, -1.0); return 38; } },
    { t0: 13.9, t1: 14.6, name: 'Одышка', f: (t, w, p) => { Pc.set(p.x + 1.15, .8, p.z + .85); Lk.copy(H); return 26; } },
    { t0: 14.6, t1: 15.6, name: 'Вздох', f: (t, w, p) => { Pc.set(p.x + 2.5, 1.0, p.z + .4 + (t - 14.6) * .2); Lk.set(p.x, .85, p.z); return 30; } },
    { t0: 15.6, t1: 16.3, name: 'Автобус ждёт', f: (t, w, p) => { const d = busDoorX(w); Pc.set(p.x - 1.9, 1.2, p.z + .45); Lk.set(d - 1.5, 1.2, BUSZ); return 34; } },
    { t0: 16.3, t1: 16.95, name: 'Улыбка', f: (t, w, p) => { Pc.set(p.x + 1.25, 1.2, p.z + .35); Lk.copy(H); return 24; } },
    { t0: 16.95, t1: 17.48, name: 'Дети машут', f: (t, w, p) => { const d = busDoorX(w); Pc.set(d - 3.2, 1.5, 1.6); Lk.set(d - 2.2, 1.9, BUSZ + 1); return 32; } },
    { t0: 17.48, t1: 19.48, name: 'Рывок замедление', f: (t, w, p) => { Pc.set(p.x + 1.7, .38, p.z + 1.8); Lk.set(p.x, .8, p.z); return 32; } },
    { t0: 19.48, t1: 21.1, name: 'Рывок к двери', f: (t, w, p) => { Pc.set(p.x - .4, 1.0, p.z + 3.8); Lk.set(p.x + 1, .85, p.z - .4); return 36; } },
    { t0: 21.1, t1: 21.95, name: 'Запрыгнула', f: (t, w, p) => { const d = busDoorX(w); Pc.set(d + 2.3, 1.1, 1.5); Lk.set(d, 1.05, -.3); return 32; } },
    { t0: 21.95, t1: 23.0, name: 'Палец вверх', f: (t, w, p) => { const a = 5.5 + .25; Pc.set(H.x + Math.sin(a) * 2.2, H.y - .35, H.z + Math.cos(a) * 2.2); Lk.set(H.x, H.y - .55, H.z); return 38; } },
    { t0: 23.0, t1: 24.2, name: 'Двери, поехали', f: (t, w, p) => { const d = busDoorX(w); Pc.set(door2 - 2, 1.7, 7.6); Lk.set(d - 1.5, 1.3, BUSZ); return 40; } },
    { t0: 24.2, t1: 30.01, name: 'Кран вверх', f: (t, w, p) => { const u = smooth((t - 24.2) / 5.8), d = busDoorX(w); Pc.set(door2 - 5 + u * 10, 1.6 + u * 15, 5 + u * 9); Lk.set(lerp(d - 2, door2 + 22, u), lerp(1.2, 2, u), lerp(BUSZ, -6, u)); return lerp(40, 48, u); } },
  ];
  const shotAt = t => shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];

  // --- одна выборка (момент t в секундах выхода)
  let curShot = null;
  function poseScene(t) {
    const w = W(t); const p = pose(w); applyPose(hero, p);
    if (w > EV.board) { const d = busDoorX(w) - busDoorX(Math.max(EV.board, Math.min(w, EV.busGo))); hero.root.position.x += d; hero.root.position.y += .3 * smooth(seg(w, EV.board - .2, EV.board + .05)); hero.root.updateMatrixWorld(true); }
    hero.J.head.getWorldPosition(H); H.y += .2;
    updBus(w); updParticles(w);
    world.anim.forEach(a => { if (a.type === 'tree') a.o.rotation.z = Math.sin(w * .9 + a.ph) * .012; });
    const sh = shotAt(t); curShot = sh; const fov = sh.f(t, w, p);
    // ручная камера: мягкий шум
    const n = t * 1.3; Pc.x += Math.sin(n * 1.7) * .012; Pc.y += Math.sin(n * 2.3 + 1) * .01; cam.position.copy(Pc); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(Lk);
    // тень следует за кадром
    const fx = Lk.x * .5 + Pc.x * .5, fz = Math.max(-8, Math.min(6, Lk.z * .5 + Pc.z * .5)); sun.target.position.set(fx, 0, fz); sun.position.set(fx + sunDir.x * 40, sunDir.y * 40, fz + sunDir.z * 40);
    if (sh.name === 'Кран вверх') { Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); } else Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 });
    sun.shadow.camera.updateProjectionMatrix();
    return { w, p };
  }

  // --- накопление подкадров: размытие движения (затвор 180°) + сглаживание (сдвиг на субпиксель)
  const rtOpt = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace, depthBuffer: true };
  const rtS = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, rtOpt), rtA = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, rtOpt), rtB = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, rtOpt);
  const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
  const blendM = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } }, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D a,b; uniform float k; varying vec2 vU; void main(){ gl_FragColor = mix(texture2D(a,vU), texture2D(b,vU), k); }' });
  const outM = new THREE.MeshBasicMaterial({ map: null, depthTest: false }); const fsBlend = new THREE.Mesh(fsGeo, blendM), fsOut = new THREE.Mesh(fsGeo, outM);
  const fsS1 = new THREE.Scene(); fsS1.add(fsBlend); const fsS2 = new THREE.Scene(); fsS2.add(fsOut);
  let SUB = opts.sub || 4;
  const jit = [[.25, .25], [-.25, -.25], [.25, -.25], [-.25, .25], [0, .4], [.4, 0], [0, -.4], [-.4, 0]];
  function renderFrame(n) {
    const t0 = n / FPS; let acc = rtA, oth = rtB;
    for (let i = 0; i < SUB; i++) { const ts = t0 + (SUB > 1 ? (i / SUB - .5) * .5 / FPS : 0);
      // не размываем через склейку
      const sh0 = shotAt(t0); const tt = Math.max(sh0.t0, Math.min(sh0.t1 - 1e-4, ts));
      poseScene(tt);
      const [jx, jy] = SUB > 1 ? jit[i % 8] : [0, 0]; cam.setViewOffset(WIDTH, HEIGHT, jx, jy, WIDTH, HEIGHT);
      r.setRenderTarget(rtS); r.render(scene, cam);
      blendM.uniforms.a.value = oth.texture; blendM.uniforms.b.value = rtS.texture; blendM.uniforms.k.value = 1 / (i + 1);
      r.setRenderTarget(acc); r.render(fsS1, fsCam); [acc, oth] = [oth, acc]; }
    cam.clearViewOffset();
    outM.map = oth.texture; r.setRenderTarget(null); r.autoClear = true; r.render(fsS2, fsCam);
    r.autoClear = false; updHud(t0); r.render(hud, hudCam); r.autoClear = true;
  }
  function setQuality(q) { SUB = typeof q === 'number' ? Math.max(1, Math.round(q)) : q === 'final' ? (opts.finalSub || 6) : q === 'draft' ? 1 : 3; }
  function aimCamera(n) { cam.clearViewOffset(); poseScene(n / FPS); }
  return { renderer: r, scene, camera: cam, renderFrame, setQuality, aimCamera, shots: shots.map(s => ({ name: s.name, start: Math.round(s.t0 * FPS), end: Math.round(s.t1 * FPS) })), FPS, FRAMES, WIDTH, HEIGHT, hero, world, P };
}
