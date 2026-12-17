// Toon rig: Rex v2 + остальные персонажи (референс Rex: production/rex/ref_rex_gemini_v2.png).
// Toon.draw(ctx, x, y, s, pose): (x, y) — таз. Toon.groundY(pose) — от таза до пола (в единицах рига).
// Углы сегментов абсолютные: 0 — вниз, +π/2 — вправо, π — вверх, −π/2 — влево.
// pose.who: 'rex' | 'brick' | 'sam' | 'mom' | 'vale' | 'mina' | 'thief' | 'soldier'
(function () {
  const OUT = '#1b1214';
  const BASE = {
    skin: '#f7c6a6', skinSh: '#dc9a7c', skinFar: '#e6b092', skinFarSh: '#c98a6e',
    top: '#963340', topSh: '#6c2029', topFar: '#7f2a34',
    belt: '#4b3029', beltSh: '#2f1d19',
    pants: '#514a4f', pantsSh: '#38323a', pantsFar: '#433d43',
    wrap: '#efe8de', wrapSh: '#c4b9ac',
    iris0: '#3a1a06', iris1: '#b8600f', iris2: '#f0a53a',
    tuft: '#141012', mouth: '#7b2b2e', tongue: '#d8707a',
    hair: '#2a1d18', hairSh: '#170f0c', shoe: '#2a2428', shoeSh: '#151114',
  };
  const CAST = {
    rex: { kind: 'rex', outfit: 'tunic', pants: 'shorts', feet: 'bare', wraps: true, belt: 'rope' },
    brick: { kind: 'human', hair: 'buzz', outfit: 'tank', pants: 'long', feet: 'shoes', bulk: 1.45, brows: 0.3,
      colors: { skin: '#d9a27f', skinSh: '#b37a5c', skinFar: '#c48f6e', skinFarSh: '#a06c50', top: '#6b6f78', topSh: '#4a4d55', topFar: '#5a5d66', pants: '#2c3446', pantsSh: '#1d2331', pantsFar: '#252c3c', hair: '#1c1512', iris1: '#4a5a6a', iris2: '#8fa3b5' } },
    sam: { kind: 'human', hair: 'old', beard: true, glasses: true, outfit: 'shirt', sleeves: 'long', pants: 'long', feet: 'shoes', bulk: 0.95, brows: -0.1,
      colors: { skin: '#e6b496', skinSh: '#c08b70', skinFar: '#d4a184', skinFarSh: '#ad7c62', top: '#6d5440', topSh: '#4b3a2c', topFar: '#5e4837', pants: '#3b3a40', pantsSh: '#28272c', pantsFar: '#323137', hair: '#e8e4df', hairSh: '#bdb7b0', iris1: '#4b3a2a', iris2: '#8a6a4a' } },
    mom: { kind: 'human', hair: 'bob', outfit: 'shirt', sleeves: 'long', pants: 'long', feet: 'shoes', bulk: 0.9, brows: -0.15,
      colors: { skin: '#f3c4a6', skinSh: '#d39c80', skinFar: '#e2b192', skinFarSh: '#c28c71', top: '#d8c3a0', topSh: '#b29a76', topFar: '#c7b18d', pants: '#4f5d74', pantsSh: '#36415a', pantsFar: '#45526a', hair: '#5a3825', hairSh: '#3c2417', iris1: '#5a3a1a', iris2: '#a07040' } },
    vale: { kind: 'human', hair: 'bun', glasses: true, outfit: 'coat', sleeves: 'long', pants: 'long', feet: 'shoes', bulk: 0.95, brows: 0.15,
      colors: { skin: '#f0c9b2', skinSh: '#cf9f86', skinFar: '#dfb59c', skinFarSh: '#bd8e76', top: '#6e7177', topSh: '#4b4e54', topFar: '#5e6167', pants: '#2b2d33', pantsSh: '#1c1d22', pantsFar: '#25272c', hair: '#1d1a1c', iris1: '#3d4b5a', iris2: '#7d93a8' } },
    mina: { kind: 'human', hair: 'pigtails', outfit: 'shirt', sleeves: 'long', pants: 'long', feet: 'shoes', bulk: 0.85, brows: -0.2,
      colors: { skin: '#e9b58f', skinSh: '#c98d6c', skinFar: '#d8a37f', skinFarSh: '#b77f60', top: '#f2c230', topSh: '#c8951a', topFar: '#ddb027', pants: '#3e5fa8', pantsSh: '#2b4378', pantsFar: '#36539a', hair: '#2b1b14', iris1: '#5a3a1a', iris2: '#a07040' } },
    thief: { kind: 'human', hair: 'hood', outfit: 'shirt', sleeves: 'long', pants: 'long', feet: 'shoes', bulk: 1.1, brows: 0.35,
      colors: { skin: '#d8a888', skinSh: '#b5846a', top: '#25262c', topSh: '#141519', topFar: '#1d1e23', pants: '#2f3340', pantsSh: '#1f222c', pantsFar: '#282b37', hair: '#25262c', hairSh: '#141519', iris1: '#3d3d3d', iris2: '#777777' } },
    soldier: { kind: 'human', hair: 'helmet', outfit: 'shirt', sleeves: 'long', pants: 'long', feet: 'shoes', bulk: 1.1, brows: 0.25,
      colors: { skin: '#d9ab8a', skinSh: '#b5866a', top: '#4d5a3e', topSh: '#353f2a', topFar: '#424e35', pants: '#46523a', pantsSh: '#303a27', pantsFar: '#3d4833', hair: '#3f4a33', hairSh: '#2a3222', iris1: '#3d3d3d', iris2: '#777777' } },
  };
  CAST.guy = { kind: 'human', hair: 'buzz', outfit: 'tank', pants: 'long', feet: 'shoes', bulk: 1.15, brows: 0.1,
    colors: { skin: '#c98e6a', skinSh: '#a06a4c', top: '#2f6b5a', topSh: '#1f4a3e', pants: '#3a3a44', pantsSh: '#26262e', hair: '#1a1210', iris1: '#4a3a2a', iris2: '#8a6a4a' } };
  CAST.guy2 = { kind: 'human', hair: 'bob', outfit: 'shirt', pants: 'long', feet: 'shoes', bulk: 1.0, brows: 0,
    colors: { skin: '#f0c2a2', skinSh: '#cf977a', top: '#7a4a8a', topSh: '#56305f', pants: '#2c3446', pantsSh: '#1d2331', hair: '#c8873a', hairSh: '#9a6020' } };
  let C = BASE, CH = CAST.rex;
  let LW = 3.4;
  let LIGHT = [-1, -0.7]; // откуда свет (тень-полумесяц сдвигается к свету)

  // ---------- геометрия ----------
  function spline(pts, n = 10) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), i + t]);
      }
    }
    const l = pts[pts.length - 1]; out.push([l[0], l[1], pts.length - 1]);
    return out;
  }
  function tubePath(ctx, pts, ws, caps = [true, true]) {
    const S = spline(pts), L = [], R = [];
    for (let i = 0; i < S.length; i++) {
      const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const s = S[i][2], i0 = Math.min(ws.length - 1, Math.floor(s)), fr = s - i0;
      const w = (ws[i0] + (ws[Math.min(ws.length - 1, i0 + 1)] - ws[i0]) * fr) / 2;
      L.push([S[i][0] - dy * w, S[i][1] + dx * w]); R.push([S[i][0] + dy * w, S[i][1] - dx * w]);
    }
    ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
    for (const p of L) ctx.lineTo(p[0], p[1]);
    const e = S[S.length - 1], we = ws[ws.length - 1] / 2;
    if (caps[1]) { const a = Math.atan2(L[L.length - 1][1] - e[1], L[L.length - 1][0] - e[0]); ctx.arc(e[0], e[1], we, a, a - Math.PI, true); }
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    const s0 = S[0], w0 = ws[0] / 2;
    if (caps[0]) { const a = Math.atan2(R[0][1] - s0[1], R[0][0] - s0[0]); ctx.arc(s0[0], s0[1], w0, a, a - Math.PI, true); }
    ctx.closePath();
  }
  function shaded(ctx, pathFn, fill, sh, amt = 8, stroke = true, lw = LW) {
    pathFn(); ctx.fillStyle = sh; ctx.fill();
    ctx.save(); pathFn(); ctx.clip(); ctx.translate(LIGHT[0] * amt, LIGHT[1] * amt); pathFn(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
    if (stroke) { pathFn(); ctx.strokeStyle = OUT; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  const ell = (ctx, x, y, rx, ry, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); };
  function line(ctx, pts, w = LW, col = OUT) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  const dir = (a) => [Math.sin(a), Math.cos(a)];
  const add = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];
  function frayTo(ctx, a, b, n, depth, teeth) {
    for (let i = 1; i <= teeth; i++) {
      const u = i / teeth, um = (i - 0.5) / teeth, d = depth * (0.6 + 0.4 * Math.sin(i * 7.3));
      ctx.lineTo(a[0] + (b[0] - a[0]) * um + n[0] * d, a[1] + (b[1] - a[1]) * um + n[1] * d);
      ctx.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u);
    }
  }

  // ---------- голова ----------
  const R = 70;
  function eye(ctx, x, y, rx, ry, o) {
    const { look = [0, 0], lid = 0, wet = 0, pupil = 1 } = o;
    ctx.save(); ctx.translate(x, y);
    const ep = () => ell(ctx, 0, 0, rx, ry);
    ep(); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); ep(); ctx.clip();
    ctx.fillStyle = 'rgba(150,150,190,0.35)'; ell(ctx, 0, -ry * 0.9, rx * 1.2, ry * 0.45); ctx.fill();
    const ix = look[0] * rx * 0.3, iy = look[1] * ry * 0.25 + ry * 0.08, ir = rx * 0.74;
    const g = ctx.createLinearGradient(0, iy - ir, 0, iy + ir);
    g.addColorStop(0, C.iris0); g.addColorStop(0.45, C.iris1); g.addColorStop(1, C.iris2);
    ell(ctx, ix, iy, ir, ir * 1.12); ctx.fillStyle = g; ctx.fill();
    ell(ctx, ix, iy, ir * 0.5 * pupil, ir * 0.58 * pupil); ctx.fillStyle = '#0b0605'; ctx.fill();
    ctx.fillStyle = '#ffffff';
    ell(ctx, ix - ir * 0.36, iy - ir * 0.42, ir * 0.3, ir * 0.3); ctx.fill();
    ell(ctx, ix + ir * 0.4, iy + ir * 0.45, ir * 0.12, ir * 0.12); ctx.fill();
    if (wet > 0) { ctx.globalAlpha = wet; ctx.fillStyle = 'rgba(170,220,255,0.55)'; ell(ctx, 0, ry * 0.75, rx * 1.1, ry * 0.4); ctx.fill(); ctx.globalAlpha = 1; }
    if (lid > 0) { ctx.fillStyle = C.skin; ctx.fillRect(-rx * 1.3, -ry * 1.3, rx * 2.6, ry * 2.3 * lid); }
    ctx.restore();
    ctx.save(); ep(); ctx.strokeStyle = OUT; ctx.lineWidth = LW * 0.7; ctx.stroke();
    const yl = -ry + 2 * ry * lid;
    ctx.beginPath(); ctx.ellipse(0, lid > 0.02 ? yl : 0, rx * 1.02, lid > 0.02 ? ry * 0.25 : ry, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineWidth = LW * 1.6; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  function brow(ctx, x, y, w, ang, thick, side, col = OUT) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang * side);
    ctx.beginPath();
    ctx.moveTo(-w / 2 * side, -thick * 0.25); ctx.quadraticCurveTo(0, -thick * 0.9, w / 2 * side, -thick * 0.55);
    ctx.lineTo(w / 2 * side, thick * 0.45); ctx.quadraticCurveTo(0, thick * 0.05, -w / 2 * side, thick * 0.25); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.restore();
  }
  const EXPR = {
    determined: { ba: 0.32, by: 0, lid: 0.08, m: 'flat' },
    strain: { ba: 0.42, by: 4, lid: 0.42, m: 'grit' },
    sad: { ba: -0.38, by: -6, lid: 0.12, m: 'frown', wet: 0.8 },
    scared: { ba: -0.3, by: -12, lid: 0, m: 'o', pupil: 0.65 },
    smile: { ba: -0.05, by: -6, lid: 0.25, m: 'smile' },
    grin: { ba: 0.2, by: 0, lid: 0.2, m: 'grin' },
    awake: { ba: -0.12, by: -2, lid: 0.32, m: 'flat' },
    shout: { ba: 0.45, by: 2, lid: 0.1, m: 'shout' },
    talk: { ba: 0.1, by: -2, lid: 0.12, m: 'talk' },
    calm: { ba: 0.1, by: -2, lid: 0.18, m: 'flat' },
    closed: { ba: 0.05, by: 0, lid: 1, m: 'flat' },
    surprised: { ba: -0.25, by: -14, lid: 0, m: 'o', pupil: 0.8 },
    cry: { ba: -0.42, by: -8, lid: 0.35, m: 'frown', wet: 1 },
  };
  function mouth(ctx, e, mx, my, open) {
    const m = e.m === 'talk' ? (open > 0.5 ? 'o' : 'flat') : e.m;
    if (m === 'flat') line(ctx, [[mx - R * 0.11, my], [mx, my - R * 0.01], [mx + R * 0.11, my]], LW * 0.75);
    else if (m === 'frown') line(ctx, [[mx - R * 0.1, my + R * 0.03], [mx, my - R * 0.04], [mx + R * 0.1, my + R * 0.03]], LW * 0.75);
    else if (m === 'smile') line(ctx, [[mx - R * 0.14, my - R * 0.04], [mx, my + R * 0.07], [mx + R * 0.14, my - R * 0.04]], LW * 0.8);
    else if (m === 'o') { ell(ctx, mx, my, R * 0.07, R * 0.09 * (e.m === 'talk' ? 0.8 : 1)); ctx.fillStyle = C.mouth; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = LW * 0.7; ctx.stroke(); }
    else if (m === 'grit' || m === 'grin') {
      const mp = () => {
        ctx.beginPath();
        if (m === 'grin') { ctx.moveTo(mx - R * 0.18, my - R * 0.05); ctx.quadraticCurveTo(mx, my + R * 0.16, mx + R * 0.18, my - R * 0.05); ctx.closePath(); }
        else ctx.roundRect(mx - R * 0.17, my - R * 0.06, R * 0.34, R * 0.13, R * 0.05);
      };
      mp(); ctx.fillStyle = '#ffffff'; ctx.fill();
      if (m === 'grit') { line(ctx, [[mx - R * 0.17, my + R * 0.005], [mx + R * 0.17, my + R * 0.005]], LW * 0.5); for (const k of [-0.08, 0, 0.08]) line(ctx, [[mx + k * R, my - R * 0.06], [mx + k * R, my + R * 0.07]], LW * 0.4); }
      mp(); ctx.strokeStyle = OUT; ctx.lineWidth = LW * 0.75; ctx.stroke();
    } else if (m === 'shout') {
      const mp = () => { ctx.beginPath(); ctx.moveTo(mx - R * 0.15, my - R * 0.05); ctx.quadraticCurveTo(mx, my - R * 0.1, mx + R * 0.15, my - R * 0.05); ctx.quadraticCurveTo(mx + R * 0.1, my + R * 0.2, mx, my + R * 0.2); ctx.quadraticCurveTo(mx - R * 0.1, my + R * 0.2, mx - R * 0.15, my - R * 0.05); ctx.closePath(); };
      mp(); ctx.fillStyle = C.mouth; ctx.fill();
      ctx.save(); mp(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - R * 0.2, my - R * 0.11, R * 0.4, R * 0.06); ctx.fillStyle = C.tongue; ell(ctx, mx, my + R * 0.17, R * 0.09, R * 0.06); ctx.fill(); ctx.restore();
      mp(); ctx.strokeStyle = OUT; ctx.lineWidth = LW * 0.75; ctx.stroke();
    }
  }
  // волосы людей: за головой и поверх неё
  function hairBack(ctx) {
    const h = CH.hair;
    if (h === 'bob') shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(-R * 1.12, R * 0.4); ctx.quadraticCurveTo(-R * 1.28, -R * 1.22, 0, -R * 1.14); ctx.quadraticCurveTo(R * 1.28, -R * 1.22, R * 1.12, R * 0.4); ctx.quadraticCurveTo(0, R * 0.25, -R * 1.12, R * 0.4); ctx.closePath(); }, C.hair, C.hairSh, 6);
    if (h === 'bun') shaded(ctx, () => ell(ctx, R * 0.1, -R * 1.05, R * 0.38, R * 0.32), C.hair, C.hairSh, 4);
    if (h === 'pigtails') for (const s of [-1, 1]) shaded(ctx, () => tubePath(ctx, [[s * R * 0.85, -R * 0.2], [s * R * 1.25, R * 0.1], [s * R * 1.2, R * 0.6]], [R * 0.4, R * 0.36, R * 0.22]), C.hair, C.hairSh, 4);
    if (h === 'hood') shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(-R * 1.18, R * 0.95); ctx.quadraticCurveTo(-R * 1.38, -R * 1.28, 0, -R * 1.24); ctx.quadraticCurveTo(R * 1.38, -R * 1.28, R * 1.18, R * 0.95); ctx.closePath(); }, C.hair, C.hairSh, 6);
  }
  function hairFront(ctx, f) {
    const h = CH.hair;
    const cap = (fn) => { ctx.save(); ell(ctx, 0, 0, R, R * 0.97); ctx.clip(); shaded(ctx, fn, C.hair, C.hairSh, 5, false); ctx.restore(); ell(ctx, 0, 0, R, R * 0.97); ctx.strokeStyle = OUT; ctx.lineWidth = LW * 1.1; ctx.stroke(); };
    if (h === 'buzz') cap(() => { ctx.beginPath(); ctx.moveTo(-R * 1.1, -R * 0.22); ctx.quadraticCurveTo(0, -R * 0.62, R * 1.1, -R * 0.22); ctx.lineTo(R * 1.1, -R * 1.2); ctx.lineTo(-R * 1.1, -R * 1.2); ctx.closePath(); });
    if (h === 'old') for (const s of [-1, 1]) shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(s * R * 0.78, -R * 0.58); ctx.quadraticCurveTo(s * R * 1.18, -R * 0.42, s * R * 1.07, R * 0.2); ctx.quadraticCurveTo(s * R * 0.9, R * 0.05, s * R * 0.9, -R * 0.2); ctx.closePath(); }, C.hair, C.hairSh, 3);
    if (h === 'bob' || h === 'pigtails' || h === 'bun') cap(() => { ctx.beginPath(); ctx.moveTo(-R * 1.1, -R * 0.02); ctx.quadraticCurveTo(-R * 0.7, -R * 0.78, f * R * 0.6 + R * 0.1, -R * 0.44); ctx.quadraticCurveTo(R * 0.7, -R * 0.64, R * 1.1, -R * 0.02); ctx.lineTo(R * 1.2, -R * 1.2); ctx.lineTo(-R * 1.2, -R * 1.2); ctx.closePath(); });
    if (h === 'helmet') shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(-R * 1.14, -R * 0.1); ctx.quadraticCurveTo(-R * 1.18, -R * 1.22, 0, -R * 1.18); ctx.quadraticCurveTo(R * 1.18, -R * 1.22, R * 1.14, -R * 0.1); ctx.quadraticCurveTo(0, -R * 0.3, -R * 1.14, -R * 0.1); ctx.closePath(); }, C.hair, C.hairSh, 6);
    if (h === 'hood') { ctx.strokeStyle = OUT; ctx.lineWidth = LW; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.03, R * 1.0, 0, Math.PI * 1.0, Math.PI * 2.0); ctx.stroke(); }
  }
  function head(ctx, view, o) {
    const e = Object.assign({}, EXPR[o.expr || 'determined']);
    if (CH.brows != null && !o.expr) e.ba = CH.brows;
    const f = view === 'three' ? 0.3 : 0; // сдвиг лица вправо в 3/4
    const human = CH.kind === 'human';
    if (!human) { // молния-чуб (за головой)
      ctx.save();
      ctx.translate(R * (0.02 + f * 0.25), -R * 0.82); ctx.rotate(0.22);
      ctx.beginPath();
      ctx.moveTo(-R * 0.22, R * 0.3); ctx.lineTo(-R * 0.16, -R * 0.24); ctx.lineTo(R * 0.24, -R * 0.62);
      ctx.lineTo(R * 0.06, -R * 0.2); ctx.lineTo(R * 0.36, -R * 0.3); ctx.lineTo(R * 0.04, R * 0.34); ctx.closePath();
      ctx.fillStyle = C.tuft; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = LW * 0.6; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore();
    } else hairBack(ctx);
    if (human && CH.hair !== 'hood' && CH.hair !== 'bob') {
      const ears = view === 'three' ? [-1] : [-1, 1];
      for (const s of ears) shaded(ctx, () => ell(ctx, s * R * 0.97, R * 0.12, R * 0.13, R * 0.19), C.skin, C.skinSh, 3);
    }
    const hp = () => ell(ctx, 0, 0, R, R * 0.97);
    shaded(ctx, hp, C.skin, C.skinSh, R * 0.13, false);
    ctx.save(); hp(); ctx.clip();
    ctx.fillStyle = 'rgba(255,240,225,0.4)'; ell(ctx, R * 0.4 * LIGHT[0], -R * 0.62, R * 0.3, R * 0.12, 0.5 * LIGHT[0]); ctx.fill();
    if (o.blush) { ctx.fillStyle = `rgba(240,110,110,${0.35 * o.blush})`; ell(ctx, -R * 0.42 + f * R, R * 0.36, R * 0.16, R * 0.08); ctx.fill(); ell(ctx, R * 0.42 + f * R, R * 0.36, R * 0.14, R * 0.08); ctx.fill(); }
    if (o.sweat) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 3; i++) { ell(ctx, (-0.6 + i * 0.55) * R, (-0.45 + (i % 2) * 0.2) * R + (o.sweat * 9) % 12, R * 0.035, R * 0.06); ctx.fill(); } }
    if (o.dust) { ctx.fillStyle = 'rgba(70,50,45,0.35)'; for (let i = 0; i < 6; i++) { ell(ctx, Math.sin(i * 7.1) * 0.7 * R, Math.cos(i * 3.3) * 0.6 * R, R * 0.07, R * 0.045); ctx.fill(); } }
    ctx.restore();
    hp(); ctx.strokeStyle = OUT; ctx.lineWidth = LW * 1.1; ctx.stroke();
    if (human) hairFront(ctx, f);
    const ey = R * 0.1 + (o.eyeY || 0), look = o.look || [view === 'three' ? 0.5 : 0, 0];
    const sc = human ? 0.8 : 1;
    const eyes = view === 'three'
      ? [[-R * 0.3 + f * R, R * 0.25 * sc, R * 0.31 * sc, 1], [R * 0.36 + f * R, R * 0.21 * sc, R * 0.31 * sc, -1]]
      : [[-R * 0.4, R * 0.28 * sc, R * 0.32 * sc, 1], [R * 0.4, R * 0.28 * sc, R * 0.32 * sc, -1]];
    const lid = o.lid != null ? o.lid : e.lid;
    for (const [ex, rx, ry, side] of eyes) {
      eye(ctx, ex, ey, rx, ry, { look, lid, wet: o.wet != null ? o.wet : (e.wet || 0), pupil: e.pupil || 1 });
      brow(ctx, ex + side * R * 0.02, ey - ry - R * 0.11 + (e.by || 0), rx * 1.9, e.ba, R * (human ? 0.1 : 0.13), side, CH.hair === 'old' ? '#d6d0c8' : OUT);
    }
    if (CH.glasses) {
      ctx.strokeStyle = '#2a2224'; ctx.lineWidth = LW * 0.8;
      for (const [ex, rx, ry] of eyes) { ctx.beginPath(); ctx.roundRect(ex - rx * 1.3, ey - ry * 1.15, rx * 2.6, ry * 2.3, rx * 0.5); ctx.stroke(); }
      line(ctx, [[eyes[0][0] + eyes[0][1] * 1.3, ey - 2], [eyes[1][0] - eyes[1][1] * 1.3, ey - 2]], LW * 0.7, '#2a2224');
    }
    const nx = f * R * 1.05;
    if (human) line(ctx, [[nx - R * 0.03, R * 0.34], [nx + R * 0.05, R * 0.46], [nx - R * 0.03, R * 0.48]], LW * 0.6, '#8a5040');
    else line(ctx, [[nx - R * 0.01, R * 0.42], [nx + R * 0.012, R * 0.45]], LW * 0.45, '#9a5a44');
    const mx = f * R * 0.95, my = R * 0.64;
    if (CH.beard) shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(-R * 0.72 + f * R * 0.5, R * 0.4); ctx.quadraticCurveTo(-R * 0.62, R * 1.25, mx, R * 1.32); ctx.quadraticCurveTo(R * 0.62, R * 1.25, R * 0.72 + f * R * 0.5, R * 0.4); ctx.quadraticCurveTo(mx, R * 0.82, -R * 0.72 + f * R * 0.5, R * 0.4); ctx.closePath(); }, C.hair, C.hairSh, 4);
    mouth(ctx, e, mx, my + (CH.beard ? R * 0.04 : 0), o.talk || 0);
    if (o.tear != null && o.tear !== false) { // слеза катится по щеке
      const tx = eyes[0][0] - R * 0.05, ty = ey + R * 0.25 + o.tear * R * 0.45;
      ctx.fillStyle = 'rgba(175,225,255,0.95)'; ctx.beginPath(); ctx.moveTo(tx, ty - R * 0.09); ctx.quadraticCurveTo(tx + R * 0.06, ty + R * 0.02, tx, ty + R * 0.06); ctx.quadraticCurveTo(tx - R * 0.06, ty + R * 0.02, tx, ty - R * 0.09); ctx.fill();
      ctx.strokeStyle = 'rgba(60,120,170,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }

  // ---------- руки/ноги ----------
  function hand(ctx, p, a, kind, far) {
    if (kind === 'none') return;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-a);
    const fill = far ? C.skinFar : C.skin, sh = far ? C.skinFarSh : C.skinSh;
    if (kind === 'open') {
      const hp = () => { ctx.beginPath(); ctx.moveTo(-11, -4); ctx.lineTo(-13, 18); ctx.quadraticCurveTo(-12, 30, -5, 30); ctx.lineTo(10, 30); ctx.quadraticCurveTo(15, 28, 14, 16); ctx.lineTo(12, -4); ctx.closePath(); };
      shaded(ctx, hp, fill, sh, 3);
      for (const x of [-5, 1, 7]) line(ctx, [[x, 18], [x, 29]], LW * 0.4);
      shaded(ctx, () => { ctx.beginPath(); ctx.ellipse(-14, 8, 5, 10, 0.5, 0, Math.PI * 2); }, fill, sh, 2);
    } else {
      const fp = () => { ctx.beginPath(); ctx.roundRect(-14, -2, 28, 30, 10); };
      shaded(ctx, fp, fill, sh, 4);
      for (const y of [9, 17]) line(ctx, [[0, y], [9, y + 1], [14, y + 4]], LW * 0.45);
      line(ctx, [[-10, 4], [-3, 12], [5, 10]], LW * 0.5);
    }
    ctx.restore();
  }
  function arm(ctx, sh, A, far, B) {
    const [ua, fa, hk = 'fist'] = A;
    const el = add(sh, ua, 72), wr = add(el, fa, 66);
    const fill = far ? C.skinFar : C.skin, shc = far ? C.skinFarSh : C.skinSh;
    const long = CH.sleeves === 'long';
    if (long) {
      shaded(ctx, () => tubePath(ctx, [add(el, fa, 30), wr], [18 * B, 17 * B]), fill, shc, 3);
      shaded(ctx, () => tubePath(ctx, [add(sh, ua, -6), el, add(el, fa, 48)], [36 * B, 31 * B, 28 * B]), far ? C.topFar : C.top, C.topSh, 5);
    } else shaded(ctx, () => tubePath(ctx, [sh, el, wr], [27 * B, 22 * B, 19 * B]), fill, shc, 5);
    if (CH.wraps) {
      const w0 = add(el, fa, 44), w1 = add(el, fa, 62);
      shaded(ctx, () => tubePath(ctx, [w0, w1], [23, 22], [false, false]), C.wrap, C.wrapSh, 3);
      for (const k of [0.3, 0.65]) { const p = add(w0, fa, 18 * k); const n = dir(fa + Math.PI / 2); line(ctx, [[p[0] - n[0] * 10, p[1] - n[1] * 10], [p[0] + n[0] * 10, p[1] + n[1] * 10 + 3]], LW * 0.35, C.wrapSh); }
    }
    hand(ctx, add(wr, fa, 2), fa, hk, far);
    if (!long && CH.outfit !== 'tank') { // короткий рукав
      const n = dir(ua + Math.PI / 2), s0 = add(sh, ua, -4), s1 = add(sh, ua, 34);
      const sp = () => {
        ctx.beginPath(); ctx.moveTo(s0[0] - n[0] * 17 * B, s0[1] - n[1] * 17 * B);
        ctx.quadraticCurveTo(s0[0] - dir(ua)[0] * 14, s0[1] - dir(ua)[1] * 14, s0[0] + n[0] * 17 * B, s0[1] + n[1] * 17 * B);
        const b = [s1[0] + n[0] * 22 * B, s1[1] + n[1] * 22 * B], a = [s1[0] - n[0] * 22 * B, s1[1] - n[1] * 22 * B];
        ctx.lineTo(b[0], b[1]); if (CH.outfit === 'tunic') frayTo(ctx, b, a, dir(ua), 6, 4); else ctx.lineTo(a[0], a[1]); ctx.closePath();
      };
      shaded(ctx, sp, far ? C.topFar : C.top, C.topSh, 5);
    }
    return wr;
  }
  function leg(ctx, hip, L, far, front, B) {
    const [ta, sa, fa = 0] = L;
    const kn = add(hip, ta, 100), an = add(kn, sa, 92);
    const fill = far ? C.skinFar : C.skin, shc = far ? C.skinFarSh : C.skinSh;
    if (CH.pants === 'long') shaded(ctx, () => tubePath(ctx, [add(hip, ta, 20), kn, add(an, sa, 4)], [46 * B, 38 * B, 33 * B], [true, false]), far ? C.pantsFar : C.pants, C.pantsSh, 6);
    else shaded(ctx, () => tubePath(ctx, [add(hip, ta, 40), kn, an], [30 * B, 25 * B, 21 * B]), fill, shc, 5);
    foot(ctx, an, fa, far, front);
    return { kn, an };
  }
  function foot(ctx, an, fa, far, front) {
    ctx.save(); ctx.translate(an[0], an[1]); ctx.rotate(fa);
    const shoe = CH.feet === 'shoes';
    const fill = shoe ? C.shoe : far ? C.skinFar : C.skin, shc = shoe ? C.shoeSh : far ? C.skinFarSh : C.skinSh;
    if (front) {
      const fp = () => { ctx.beginPath(); ctx.moveTo(-12, -6); ctx.quadraticCurveTo(-24, 8, -20, 16); ctx.quadraticCurveTo(0, 22, 22, 16); ctx.quadraticCurveTo(26, 6, 12, -6); ctx.closePath(); };
      shaded(ctx, fp, fill, shc, 3);
      if (!shoe) for (const x of [-12, -5, 2, 9]) line(ctx, [[x, 12], [x + 1, 17]], LW * 0.35);
    } else {
      const fp = () => { ctx.beginPath(); ctx.moveTo(-10, -8); ctx.quadraticCurveTo(-16, 10, -8, 14); ctx.lineTo(34, 15); ctx.quadraticCurveTo(42, 12, 36, 4); ctx.quadraticCurveTo(16, 0, 10, -8); ctx.closePath(); };
      shaded(ctx, fp, fill, shc, 3);
      if (!shoe) line(ctx, [[30, 9], [33, 14]], LW * 0.35);
    }
    ctx.restore();
  }

  // ---------- корпус ----------
  function body(ctx, P, view, B) {
    const k = (view === 'three' ? 0.86 : 1) * B;
    const top = P.neck;
    const sw = 44 * k, hw = 44 * k;
    const hem = CH.outfit === 'coat' ? 110 : CH.outfit === 'tunic' ? -8 : -16;
    const flare = CH.outfit === 'coat' ? 18 : 8;
    const sl = [top[0] - sw, top[1] + 8], sr = [top[0] + sw, top[1] + 8];
    const hl = [-hw - flare, hem], hr = [hw + flare, hem];
    const tun = () => {
      ctx.beginPath(); ctx.moveTo(sl[0], sl[1]);
      ctx.quadraticCurveTo(top[0], top[1] - 6, sr[0], sr[1]);
      ctx.quadraticCurveTo(sr[0] + 6, (sr[1] + hr[1]) / 2, hr[0], hr[1]);
      if (CH.outfit === 'tunic') frayTo(ctx, hr, hl, [0, 1], 8, 7); else ctx.quadraticCurveTo(0, hem + 6, hl[0], hl[1]);
      ctx.quadraticCurveTo(sl[0] - 6, (sl[1] + hl[1]) / 2, sl[0], sl[1]); ctx.closePath();
    };
    shaded(ctx, tun, C.top, C.topSh, 12);
    line(ctx, [[top[0] - 16 * k, top[1] + 50], [top[0] - 8 * k, top[1] + 80], [-12 * B, hem - 6]], 2.5, C.topSh);
    line(ctx, [[top[0] + 22 * k, top[1] + 44], [top[0] + 26 * k, top[1] + 74], [22 * B, hem - 6]], 2.5, C.topSh);
    if (CH.outfit === 'coat') {
      line(ctx, [[top[0] + 4, top[1] + 30], [top[0] + 2, top[1] + 80], [4, hem]], LW * 0.7);
      shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(top[0] - 24, top[1] + 2); ctx.lineTo(top[0] - 2, top[1] + 46); ctx.lineTo(top[0] - 34, top[1] + 30); ctx.closePath(); }, C.topFar, C.topSh, 2);
      shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(top[0] + 24, top[1] + 2); ctx.lineTo(top[0] + 6, top[1] + 46); ctx.lineTo(top[0] + 34, top[1] + 30); ctx.closePath(); }, C.topFar, C.topSh, 2);
    } else if (CH.outfit === 'tank') {
      shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(top[0] - 20 * B, top[1] + 4); ctx.quadraticCurveTo(top[0], top[1] + 34, top[0] + 20 * B, top[1] + 4); ctx.closePath(); }, C.skin, C.skinSh, 2);
    } else line(ctx, [[top[0] - 16, top[1] + 2], [top[0] + (view === 'three' ? 6 : 0), top[1] + 16], [top[0] + 16 + (view === 'three' ? 8 : 0), top[1] + 2]], LW * 0.8);
    if (CH.belt === 'rope') {
      const by = -34;
      shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(-hw - 4, by - 8); ctx.quadraticCurveTo(0, by - 2, hw + 4, by - 8); ctx.lineTo(hw + 4, by + 4); ctx.quadraticCurveTo(0, by + 10, -hw - 4, by + 4); ctx.closePath(); }, C.belt, C.beltSh, 3);
      const kx = view === 'three' ? 14 : 4;
      shaded(ctx, () => tubePath(ctx, [[kx, by], [kx - 6, by + 26], [kx - 2, by + 50]], [8, 7, 7]), C.belt, C.beltSh, 2);
      shaded(ctx, () => tubePath(ctx, [[kx + 3, by], [kx + 10, by + 24], [kx + 8, by + 44]], [8, 7, 7]), C.belt, C.beltSh, 2);
      shaded(ctx, () => ell(ctx, kx, by, 10, 8), C.belt, C.beltSh, 2);
    }
  }
  function shorts(ctx, P, view, B) {
    const k = (view === 'three' ? 0.88 : 1) * B;
    if (CH.pants === 'shorts') for (const [side, L] of [[-1, P.legL], [1, P.legR]]) {
      const far = view === 'three' && side < 0;
      const hip = [side * 26 * k, 4], end = add(hip, L[0], 92), n = dir(L[0] + Math.PI / 2);
      shaded(ctx, () => tubePath(ctx, [[hip[0] - side * 6, hip[1] - 22], hip, end], [54 * k, 52 * k, 48 * k], [true, false]), far ? C.pantsFar : C.pants, C.pantsSh, 6);
      ctx.beginPath();
      const a = [end[0] - n[0] * 23 * k, end[1] - n[1] * 23 * k], b = [end[0] + n[0] * 23 * k, end[1] + n[1] * 23 * k];
      ctx.moveTo(a[0], a[1]); frayTo(ctx, a, b, dir(L[0]), 6, 5);
      ctx.strokeStyle = OUT; ctx.lineWidth = LW * 0.6; ctx.stroke();
    }
    shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(-46 * k, -22); ctx.lineTo(46 * k, -22); ctx.lineTo(28 * k, 18); ctx.lineTo(-28 * k, 18); ctx.closePath(); }, C.pants, C.pantsSh, 6, false);
  }

  // ---------- сборка ----------
  const DEF = {
    view: 'front', lean: 0, tilt: 0,
    armL: [-0.12, -0.05, 'fist'], armR: [0.12, 0.05, 'fist'],
    legL: [-0.12, -0.03, 0], legR: [0.12, 0.03, 0],
    armLBehind: false, armRBehind: false, torsoSq: 1, headScale: 1,
  };
  function setup(P) {
    CH = CAST[P.who || 'rex'] || CAST.rex;
    C = Object.assign({}, BASE, CH.colors || {}, P.colors || {});
    LW = P.lw || 3.4;
    LIGHT = (P.light || [-1, -0.7]).slice();
    if (P.flip) LIGHT[0] = -LIGHT[0];
  }
  function draw(ctx, x, y, s, pose = {}) {
    const P = Object.assign({}, DEF, pose);
    setup(P);
    const B = CH.bulk || 1;
    const view = P.view, three = view === 'three';
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (P.flip ? -1 : 1), s); if (P.rot) ctx.rotate(P.rot);
    if (P.shadow !== false) { const g = groundY(P); ctx.fillStyle = 'rgba(10,6,20,0.28)'; ell(ctx, 0, g, 110 * B, 14); ctx.fill(); }
    const tl = 160 * P.torsoSq;
    const neck = add([0, -6], Math.PI + P.lean, tl);
    P.neck = neck;
    const k = (three ? 0.86 : 1) * B;
    const shL = [neck[0] - 40 * k, neck[1] + 16], shR = [neck[0] + 40 * k, neck[1] + 16];
    const hipL = [-26 * k, 4], hipR = [26 * k, 4];
    const J = { neck, shL, shR, wristL: wristPos(P, -1), wristR: wristPos(P, 1), ground: groundY(P) };
    if (P.under) P.under(ctx, J);
    if (P.armLBehind || three) arm(ctx, shL, P.armL, true, B);
    if (P.armRBehind) arm(ctx, shR, P.armR, false, B);
    leg(ctx, hipL, P.legL, three, !three || P.footFront, B);
    leg(ctx, hipR, P.legR, false, !three || P.footFront, B);
    shorts(ctx, P, view, B);
    shaded(ctx, () => tubePath(ctx, [[neck[0], neck[1] + 10], [neck[0], neck[1] - 22]], [21 * B, 19 * B]), C.skin, C.skinSh, 3);
    body(ctx, P, view, B);
    if (P.prop) P.prop(ctx, J);
    if (!P.armLBehind && !three) arm(ctx, shL, P.armL, false, B);
    if (!P.armRBehind) arm(ctx, shR, P.armR, false, B);
    ctx.save(); ctx.translate(neck[0] + (three ? 6 : 0), neck[1] - 18 - R * 0.9 * P.headScale); ctx.rotate(P.tilt); ctx.scale(P.headScale, P.headScale);
    ctx.fillStyle = 'rgba(80,30,25,0.35)'; ell(ctx, 0, R * 0.9, R * 0.35, R * 0.12); ctx.fill();
    head(ctx, view, P);
    ctx.restore();
    if (P.overlay) P.overlay(ctx, J);
    ctx.restore();
  }
  function groundY(pose = {}) {
    const P = Object.assign({}, DEF, pose);
    const f = (L) => 4 + Math.cos(L[0]) * 100 + Math.cos(L[1]) * 92 + 14;
    return Math.max(f(P.legL), f(P.legR));
  }
  // где окажется кулак (для хвата предметов), в координатах рига
  function wristPos(pose, side) {
    const P = Object.assign({}, DEF, pose), B = (CAST[P.who || 'rex'] || CAST.rex).bulk || 1, k = (P.view === 'three' ? 0.86 : 1) * B;
    const neck = add([0, -6], Math.PI + P.lean, 160 * P.torsoSq);
    const sh = side < 0 ? [neck[0] - 40 * k, neck[1] + 16] : [neck[0] + 40 * k, neck[1] + 16];
    const A = side < 0 ? P.armL : P.armR;
    return add(add(add(sh, A[0], 72), A[1], 66), A[1], 16);
  }
  // смешать две позы: числа и массивы чисел плавно, остальное — по половине
  function mix(a, b, u) {
    const o = Object.assign({}, a, u >= 0.5 ? b : {});
    for (const key of Object.keys(b)) {
      const va = a[key] != null ? a[key] : DEF[key], vb = b[key];
      if (typeof vb === 'number' && typeof va === 'number') o[key] = va + (vb - va) * u;
      else if (Array.isArray(vb) && Array.isArray(va)) o[key] = vb.map((v, i) => (typeof v === 'number' && typeof va[i] === 'number') ? va[i] + (v - va[i]) * u : (u >= 0.5 ? v : va[i]));
    }
    return o;
  }
  function headOnly(ctx, x, y, s, o = {}) {
    setup(o);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); head(ctx, o.view || 'front', o); ctx.restore();
  }
  globalThis.Toon = { draw, groundY, wristPos, mix, head: headOnly, R, CAST, BASE, DEF, OUT };
  globalThis.Rex = globalThis.Toon;
})();
