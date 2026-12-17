// Ядро фильма: шот-лист (DSL), камера, актёры, свет/грейд, плашки, эффекты.
// Шот: S(at, set, {v, cam:[z0,x0,y0,z1,x1,y1], A:[актёры], under, fg, draw, fx, grade}).
// at: целое — начало реплики №at; дробное (9.5) — середина реплики 9; {t: сек} — абсолютное время.
(function () {
  const W = 1920, H = 1080, PI = Math.PI;
  const { clamp, lerp, ease, hash } = U;
  const INK = '#14101a', YEL = '#ffd23f';
  const L = globalThis.LINES;
  const SHOTS = [], TAGS = [], WORDS = [], HITS = [];
  const atT = (at) => {
    if (typeof at === 'object') return at.t;
    const i = Math.floor(at), f = at - i, l = L[i];
    return f ? l.s + f * (l.e - l.s) : Math.max(0, l.s - 0.1);
  };
  const S = (at, set, o = {}) => { SHOTS.push({ t0: atT(at), set, ...o }); };
  const T = (t) => ({ t });
  const tag = (at, until, text, o = {}) => TAGS.push({ t0: atT(at), t1: typeof until === 'number' && until > 200 ? until : atT(until), text, o });
  const word = (at, dur, text, o = {}) => WORDS.push({ t0: atT(at), t1: atT(at) + dur, text, o });
  const hit = (at, o = {}) => HITS.push({ t: atT(at), ...o });
  // актёр: rex(x, y, s, anim, extra)
  const act = (who) => (x, y, s, anim, o = {}) => ({ who, x, y, s, anim, ...o });
  const C = (z0, x0, y0, z1 = z0 * 1.07, x1 = x0, y1 = y0) => [z0, x0, y0, z1, x1, y1];

  let CUR_KEY = null;
  function talkAt(t, who) {
    for (const l of L) if (l.w === who && t >= l.s && t <= l.e) return hash(Math.floor(t * 11), 3) > 0.35 ? 1 : 0;
    return 0;
  }
  // мировая точка запястья актёра (для предметов в мире)
  function poseOf(a, tl, t) {
    const fn = typeof a.anim === 'function' ? a.anim : (Anim.ANIM[a.anim] || Anim.ANIM.stand);
    const p = Object.assign({}, fn(tl, a.o || {}), a.p || {});
    p.who = a.who; if (a.flip) p.flip = true;
    if (!p.light && CUR_KEY) { const dx = CUR_KEY[0] - a.x, dy = CUR_KEY[1] - (a.y - 400 * (a.s || 1)); const d = Math.hypot(dx, dy) || 1; p.light = [dx / d * (a.flip ? -1 : 1), Math.min(0.2, dy / d) - 0.3]; }
    if (a.talk) { p.talk = talkAt(t, a.talk); if (!a.p || !a.p.expr) p.expr = p.expr && p.expr !== 'talk' && !p.talk ? p.expr : 'talk'; }
    return p;
  }
  function placeOf(a, p, tl) {
    const s = a.s || 1, fx = a.flip ? -1 : 1;
    const vx = typeof a.vx === 'function' ? a.vx(tl) : (a.vx || 0) * tl;
    const x = a.x + vx + (p._dx || 0) * s * fx, y = a.y - (a.pelvis ? 0 : Toon.groundY(p) * s) + (p._dy || 0) * s + (a.dy ? a.dy(tl) : 0);
    return [x, y, s];
  }
  function drawActor(ctx, a, tl, t) {
    if (a.from != null && tl < a.from) return; if (a.until != null && tl > a.until) return;
    const p = poseOf(a, tl, t);
    if (p._rot) p.rot = p._rot;
    if (a.prop) p.prop = a.prop;
    if (a.overlay) p.overlay = a.overlay;
    const [x, y, s] = placeOf(a, p, tl);
    if (a.alpha != null) ctx.globalAlpha = typeof a.alpha === 'function' ? a.alpha(tl) : a.alpha;
    Toon.draw(ctx, x, y, s, p);
    ctx.globalAlpha = 1;
    a._last = { x, y, s, p };
  }
  // мировая позиция кулака актёра в последнем кадре
  function wristAt(a, tl, t, side) { const p = poseOf(a, tl, t); const [x, y, s] = placeOf(a, p, tl); let w = Toon.wristPos(p, side); w = [w[0] * (a.flip ? -1 : 1), w[1]]; const r = (p._rot || 0) * (a.flip ? -1 : 1); if (r) w = [w[0] * Math.cos(r) - w[1] * Math.sin(r), w[0] * Math.sin(r) + w[1] * Math.cos(r)]; return [x + w[0] * s, y + w[1] * s]; }
  function wristW(a, side) { const { x, y, s, p } = a._last; const w = Toon.wristPos(p, side); return [x + w[0] * s * (p.flip ? -1 : 1), y + w[1] * s]; }

  // ---------- камера ----------
  function camAt(sh, tl, dur) {
    const c = sh.cam || C(1, 960, 540, 1.06, 960, 540);
    const u = (sh.camEase || ease.inOutQuad)(clamp(tl / Math.max(0.01, dur)));
    const kick = sh.kick === false ? 1 : 1 + 0.06 * (1 - ease.outCubic(clamp(tl / 0.32)));
    const z = Math.max(1, lerp(c[0], c[3], u) * kick);
    const x = clamp(lerp(c[1], c[4], u), W / (2 * z), W - W / (2 * z)), y = clamp(lerp(c[2], c[5], u), H / (2 * z), H - H / (2 * z));
    return { z, x, y };
  }
  function shakeAt(t, t0, amp, dur = 0.5) {
    const k = clamp(1 - (t - t0) / dur); if (k <= 0 || t < t0) return [0, 0, 0];
    const f = Math.floor(t * 40);
    return [(hash(f, 1) - 0.5) * amp * k, (hash(f, 2) - 0.5) * amp * k, (hash(f, 3) - 0.5) * 0.01 * k];
  }
  const toScreen = (cam, p) => [(p[0] - cam.x) * cam.z + W / 2, (p[1] - cam.y) * cam.z + H / 2];

  // ---------- свет и грейд «как у конкурента»: холодные края, тёплый ключ на герое ----------
  function grade(ctx, cam, key, o = {}) {
    const k = toScreen(cam, key);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    let g = ctx.createRadialGradient(k[0], k[1], 150 * cam.z, k[0], k[1], 1500);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, o.cool || '#5b6a96');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'soft-light';
    g = ctx.createRadialGradient(k[0], k[1], 0, k[0], k[1], 900);
    g.addColorStop(0, o.warm || 'rgba(255,170,95,0.55)'); g.addColorStop(1, 'rgba(255,170,95,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    g = ctx.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 1.02);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(4,4,12,${o.vig != null ? o.vig : 0.5})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // ---------- эффекты экрана ----------
  function speedLines(ctx, t, a = 1, cx = W / 2, cy = H / 2) {
    const f = Math.floor(t * 24);
    ctx.save(); ctx.globalAlpha = 0.5 * a; ctx.strokeStyle = '#fff';
    for (let i = 0; i < 46; i++) {
      const ang = hash(i, f, 7) * PI * 2, r0 = 520 + hash(i, f, 8) * 300, r1 = r0 + 260 + hash(i, f, 9) * 500;
      ctx.lineWidth = 2 + hash(i, f, 10) * 6;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * 0.62); ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1 * 0.62); ctx.stroke();
    }
    ctx.restore();
  }
  function flash(ctx, t, t0, d = 0.35, a = 1, col = '255,255,255') { if (t < t0) return; const k = clamp(1 - (t - t0) / d); if (k > 0) { ctx.fillStyle = `rgba(${col},${k * a})`; ctx.fillRect(0, 0, W, H); } }
  function pastTone(ctx, t) {
    ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,0.5)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,190,120,0.4)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function rewindFx(ctx, t, t0) {
    const k = clamp(1 - (t - t0) / 1.2); if (k <= 0) return;
    const f = Math.floor(t * 30);
    ctx.save();
    for (let i = 0; i < 8; i++) { const y = hash(f, i, 5) * H; ctx.fillStyle = `rgba(255,255,255,${0.25 * k})`; ctx.fillRect(0, y, W, 4 + hash(f, i, 6) * 18); }
    ctx.globalAlpha = k;
    G.text(ctx, '◀◀  REWIND', W - 90, 110, { size: 60, align: 'right', baseline: 'middle', color: '#fff', weight: 900, fam: 'Arial Black, Arial', boil: 0, stroke: INK, strokeW: 10 });
    ctx.restore();
  }
  function breath(ctx, x, y, tl, s = 1, dir = 1) { // пар изо рта
    for (let k = 0; k < 2; k++) {
      const ph = ((tl + k * 1.6) % 3.2) / 3.2; if (ph > 0.6) continue;
      const u = ph / 0.6;
      for (let i = 0; i < 9; i++) { const px = x + dir * (20 + u * 140 + i * 14) * s, py = y - u * 30 * s + Math.sin(i * 3) * 10 * s, r = (16 + u * 50 + i * 5) * s;
        const g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(225,235,255,${0.2 * (1 - u)})`); g.addColorStop(1, 'rgba(225,235,255,0)'); ctx.fillStyle = g; ctx.fillRect(px - r, py - r, 2 * r, 2 * r); }
    }
  }
  function particles(ctx, t, kind, o = {}) {
    if (kind === 'motes') { // пыль в луче света
      for (let i = 0; i < 50; i++) { const x = (hash(i, 1) * W + t * (10 + hash(i, 2) * 20)) % W, y = (hash(i, 3) * H + Math.sin(t * 0.7 + i) * 30) % H; ctx.fillStyle = `rgba(255,230,190,${0.15 + 0.2 * hash(i, 4)})`; ctx.fillRect(x, y, 3, 3); }
    }
    if (kind === 'embers') {
      for (let i = 0; i < 60; i++) { const sp = 60 + hash(i, 2) * 120, y = H - ((t * sp + hash(i, 1) * H * 1.3) % (H * 1.3)), x = hash(i, 3) * W + Math.sin(t + i) * 40; ctx.fillStyle = `rgba(255,${150 + hash(i, 5) * 80 | 0},80,${0.5 * hash(i, 4) + 0.2})`; ctx.fillRect(x, y, 4, 4); }
    }
    if (kind === 'rain') {
      ctx.strokeStyle = 'rgba(190,210,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < 220; i++) { const x = (hash(i, 1) * W * 1.2 + t * 300) % (W * 1.2) - 100, y = (hash(i, 2) * H + t * 1600 * (0.8 + hash(i, 3) * 0.4)) % H; ctx.moveTo(x, y); ctx.lineTo(x - 12, y - 46); }
      ctx.stroke();
    }
    if (kind === 'snow') {
      for (let i = 0; i < 120; i++) { const y = (hash(i, 2) * H + t * (40 + hash(i, 3) * 60)) % H, x = (hash(i, 1) * W + Math.sin(t + i) * 30) % W; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(x, y, 1.5 + hash(i, 4) * 3, 0, PI * 2); ctx.fill(); }
    }
  }

  // ---------- плашки и слова ----------
  function tagCard(ctx, text, x, y, t, t0, { fill = YEL, size = 62, align = 'left', rot = -0.03, color = INK } = {}) {
    const k = UI.pop(t, t0, 0.3, 2.4); if (k <= 0) return;
    const fresh = clamp(1 - (t - t0) / 1.2), s = k * (1 + 0.18 * fresh);
    ctx.save(); ctx.font = `900 ${size}px Arial Black, Arial`;
    const w = ctx.measureText(text).width + size * 1.1, h = size * 1.6;
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); if (align === 'right') ctx.translate(-w, 0); if (align === 'center') ctx.translate(-w / 2, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(8, 10, w, h, h * 0.24); ctx.fill();
    ctx.beginPath(); ctx.roundRect(0, 0, w, h, h * 0.24); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
    G.text(ctx, text, w / 2, h * 0.54, { size, align: 'center', baseline: 'middle', color, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    ctx.restore();
  }
  function bigWord(ctx, text, t, t0, t1, { x = W / 2, y = H / 2, size = 190, color = '#fff', sub = '', strike = null, rot = -0.02 } = {}) {
    if (t < t0) return;
    const u = clamp((t - t0) / 0.2), s = lerp(1.7, 1, ease.outCubic(u)), a = clamp(u * 2) * clamp((t1 - t) / 0.15);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot);
    G.text(ctx, text, 6, 10, { size, align: 'center', baseline: 'middle', color: 'rgba(0,0,0,0.45)', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    G.text(ctx, text, 0, 0, { size, align: 'center', baseline: 'middle', color, weight: 900, fam: 'Arial Black, Arial', boil: 0, stroke: INK, strokeW: 18 });
    if (sub) G.text(ctx, sub, 0, size * 0.8, { size: size * 0.36, align: 'center', baseline: 'middle', color: YEL, weight: 900, fam: 'Arial Black, Arial', boil: 0, stroke: INK, strokeW: 10 });
    if (strike != null && t > t0 + strike) {
      ctx.font = `900 ${size}px Arial Black, Arial`; const w = ctx.measureText(text).width * 0.6, v = ease.outCubic(clamp((t - t0 - strike) / 0.15));
      ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w, 20); ctx.lineTo(-w + 2 * w * v, -20); ctx.stroke();
      ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 20; ctx.stroke();
    }
    ctx.restore();
  }
  const fmt = (v) => Math.round(v).toLocaleString('en-US');

  // ---------- кадр ----------
  let IDX = 0;
  function shotAt(t) {
    if (IDX >= SHOTS.length || SHOTS[IDX].t0 > t) IDX = 0;
    while (IDX + 1 < SHOTS.length && SHOTS[IDX + 1].t0 <= t) IDX++;
    return IDX;
  }
  function render(ctx, t) {
    const i = shotAt(t), sh = SHOTS[i], t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : SCORE.DURATION, tl = t - sh.t0, dur = t1 - sh.t0;
    const fx = sh.fx || '';
    const set = SETS[sh.set] || SETS.dark;
    CUR_KEY = sh.key || set.key;
    const cam = camAt(sh, tl, dur);
    let [sx, sy, sr] = [0, 0, 0];
    const amp = /shake3/.test(fx) ? 60 : /shake2/.test(fx) ? 34 : /shake/.test(fx) ? 16 : 0;
    if (amp) { const s = shakeAt(t, sh.t0 + (sh.shakeAt || 0), amp, sh.shakeDur || 0.6); sx += s[0]; sy += s[1]; sr += s[2]; }
    if (/rumble/.test(fx)) { const f = Math.floor(t * 30); sx += (hash(f, 11) - 0.5) * 8; sy += (hash(f, 12) - 0.5) * 8; }
    for (const h of HITS) if (t >= h.t && t < h.t + 0.6) { const s = shakeAt(t, h.t, h.amp || 40, h.dur || 0.5); sx += s[0]; sy += s[1]; sr += s[2]; }
    ctx.save();
    ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(sr + (sh.roll ? sh.roll(tl) : 0)); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
    ctx.drawImage(SetKit.layer(sh.set in SETS ? sh.set : 'dark', sh.v || ''), 0, 0, W, H);
    if (set.live) set.live(ctx, t, sh.v || '', tl);
    if (sh.under) sh.under(ctx, tl, t, sh);
    const A = sh.A || [];
    for (const a of A) drawActor(ctx, a, tl, t);
    if (sh.fg) sh.fg(ctx, tl, t, sh);
    ctx.restore();
    if (sh.draw) { ctx.save(); ctx.translate(sx, sy); sh.draw(ctx, tl, t, sh); ctx.restore(); }
    if (sh.grade !== false) grade(ctx, cam, sh.key || set.key, sh.grade || set.grade || {});
    if (/past/.test(fx)) pastTone(ctx, t);
    if (/speed/.test(fx)) speedLines(ctx, t, clamp(1 - tl / dur * 0.6));
    for (const k of ['motes', 'embers', 'rain', 'snow']) if (fx.includes(k)) particles(ctx, t, k);
    if (sh.post) sh.post(ctx, tl, t, cam);
    if (/rewind/.test(fx)) rewindFx(ctx, t, sh.t0);
    if (/flash/.test(fx)) flash(ctx, t, sh.t0 + (sh.flashAt || 0), 0.4, 0.9);
    for (const h of HITS) if (h.flash !== false) flash(ctx, t, h.t, 0.25, h.flash || 0.5, h.col || '255,240,220');
    for (const g of TAGS) if (t >= g.t0 && t < g.t1) tagCard(ctx, g.text, g.o.x != null ? g.o.x : 60, g.o.y != null ? g.o.y : 54, t, g.t0, g.o);
    for (const w of WORDS) if (t >= w.t0 && t < w.t1) bigWord(ctx, typeof w.text === 'function' ? w.text(t - w.t0) : w.text, t, w.t0, w.t1, w.o);
    if (t < 0.25) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.25})`; ctx.fillRect(0, 0, W, H); }
  }

  globalThis.Film = { S, T, C, tag, word, hit, act, rex: act('rex'), brick: act('brick'), sam: act('sam'), mom: act('mom'), vale: act('vale'), mina: act('mina'), thief: act('thief'), soldier: act('soldier'),
    SHOTS, TAGS, WORDS, HITS, render, atT, wristW, wristAt, breath, flash, speedLines, fmt, bigWord, tagCard, toScreen, W, H, INK, YEL, L };
})();
