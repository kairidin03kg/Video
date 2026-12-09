// THE FILM: "What if you could hear everyone's thoughts?" Seven shots, one narrator, thought bubbles
// that pop on the score's beats. Original cast: Leo (orange cap, teal hoodie) and his friend Zara.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, UI = globalThis.UI, Subs = globalThis.Subs, S = globalThis.SCORE, Studio = globalThis.Studio, Shots = globalThis.Shots;
  const { clamp, ease, lerp } = U;
  const { T, BEAT, ev, clock } = S;
  const W = G.W, H = G.H;
  const INK = '#2A2320';
  let VO = null, SUBS = [];

  // ---------- the cast (original designs) ----------
  const CAST = {
    leo: { hairStyle: 'curlytop', hair: '#3B2417', skin: '#C98A62', outfit: 'hoodie', shirt: '#2F8F83', bottoms: 'pants', shorts: '#8FB4E3', headwear: 'cap', headwearColor: '#E0703E', shoes: '#F4F1EA' },
    zara: { hairStyle: 'ponytail', hair: '#1E1A1A', skin: '#8D5A3B', outfit: 'tee', shirt: '#8E6CCF', bottoms: 'pants', shorts: '#2B3A55', glasses: 'round' },
    teacher: { hairStyle: 'bald', facialHair: 'mustache', hair: '#8A8A8A', glasses: 'square', outfit: 'suit', robe: '#6B4A3A', trim: '#C8553D', skin: '#F0C8A0', build: 'heavy' },
    granny: { hairStyle: 'bun', hair: '#D6D6D6', outfit: 'dress', shirt: '#C2566E', glasses: 'round', skin: '#E8B892' },
    suit: { outfit: 'suit', robe: '#2C3550', trim: '#E2B33C', hairStyle: 'short', hair: '#2A2320', skin: '#A86E4B', facialHair: 'stubble' },
    kid: { hairStyle: 'quiff', hair: '#C9772E', outfit: 'tee', shirt: '#E2B33C', bottoms: 'shorts', shorts: '#3D5A8C', freckles: true, skin: '#F3D2B3' },
  };
  globalThis.CAST = CAST;
  const CROWD = [
    { outfit: 'shirt', shirt: '#D9E4F0', bottoms: 'pants', shorts: '#38404F', hairStyle: 'short', hair: '#2A2320', skin: '#E6B48C' },
    { outfit: 'dress', shirt: '#3FA89B', hairStyle: 'long', hair: '#7A4A2A', skin: '#F3D2B3' },
    { outfit: 'hoodie', shirt: '#B9532A', bottoms: 'pants', shorts: '#27305C', hairStyle: 'buzz', skin: '#8D5A3B' },
    { outfit: 'suit', robe: '#4A4A55', hairStyle: 'short', hair: '#9A9A9A', skin: '#C98A62', glasses: 'square' },
    { outfit: 'tee', shirt: '#E8718D', bottoms: 'skirt', shorts: '#2B3A55', hairStyle: 'bun', hair: '#1E1A1A', skin: '#A86E4B' },
    { outfit: 'abaya', hairStyle: 'hijab', hijab: '#5B3A6B', skin: '#E6B48C' },
    { outfit: 'shirt', shirt: '#F2B84B', bottoms: 'pants', shorts: '#3E5C46', hairStyle: 'curly', hair: '#2A2320', skin: '#6E4530' },
  ];

  const talk = (t) => { const m = Subs.mouth(VO, t, 'narrator'); return m.talking ? m : null; };
  const stamp = (t, t0) => (t < t0 ? 0 : 1 + 0.35 * (1 - ease.outCubic(clamp((t - t0) / 0.2))));
  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));

  // ---------- a thought bubble: a cloud with a trail of little puffs down to the thinker ----------
  function thought(ctx, text, x, y, fx, fy, t, t0, t1, { size = 46, rot = 0, seed = 1 } = {}) {
    if (t < t0 || t > t1 + 0.25) return;
    const u = clamp((t - t0) / 0.28), out = clamp((t - t1) / 0.25);
    const k = (0.25 + 0.75 * ease.outBack(u, 2.2)) * (1 - out * 0.3);
    const tw = G.measure(ctx, text, size);
    const w = tw + 90, h = size * 2.1;
    ctx.save();
    ctx.globalAlpha *= clamp(u * 5) * (1 - out);
    // the trail of puffs
    for (let i = 0; i < 3; i++) {
      const p = 0.3 + i * 0.22, r = (7 + i * 6) * k;
      const px = lerp(fx, x, p), py = lerp(fy, y + h / 2, p);
      if (clamp(u * 3 - i * 0.5) <= 0) continue;
      G.ellipse(ctx, px, py, r, r, { fill: '#FFFFFF', lw: 3.5, seed: seed * 7 + i });
    }
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    const n = Math.max(8, Math.round((w + h) / 48));
    const lobes = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.2;
      lobes.push([Math.cos(a) * w * 0.46, Math.sin(a) * h * 0.4, h * 0.3 + G.rnd(seed, i) * 12 + Math.sin(G.t * 3 + i) * 1.5]);
    }
    const blob = (grow, color) => {
      ctx.fillStyle = color; ctx.beginPath();
      ctx.ellipse(0, 0, w / 2 + grow, h / 2 + grow, 0, 0, Math.PI * 2);
      for (const [lx, ly, r] of lobes) { ctx.moveTo(lx + r + grow, ly); ctx.arc(lx, ly, r + grow, 0, Math.PI * 2); }
      ctx.fill();
    };
    ctx.save(); ctx.translate(5, 8); blob(4, 'rgba(20,15,30,0.22)'); ctx.restore();
    blob(4.5, INK);
    blob(0, '#FFFFFF');
    G.text(ctx, text, 0, size * 0.33, { size, align: 'center', color: INK });
    ctx.restore();
  }

  // ---------- small set pieces ----------
  function floor(ctx, y, color, line) {
    G.poly(ctx, [[-60, y], [W + 60, y], [W + 60, H + 60], [-60, H + 60]], { fill: color, lw: 5, seed: 900 + y, hatch: { color: line, gap: 10 } });
  }
  function windowFrame(ctx, x, y, w, h, drawView, seed) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); drawView(); ctx.restore();
    G.rrect(ctx, x, y, w, h, 14, { fill: null, lw: 9, seed });
  }

  // ---------- 1. the hook: Leo wakes up, the title stamps in ----------
  function bedroom(ctx, t) {
    G.bg(ctx, '#F2E4C9');
    windowFrame(ctx, 1240, 150, 460, 380, () => {
      ctx.fillStyle = '#BFE0F2'; ctx.fillRect(1240, 150, 460, 380);
      G.ellipse(ctx, 1600, 250, 60, 60, { fill: '#F7C948', lw: 4, seed: 11 });
      G.poly(ctx, [[1240, 470], [1340, 400], [1450, 450], [1560, 380], [1700, 440], [1700, 540], [1240, 540]], { fill: '#7DB38A', lw: 4, seed: 12 });
    }, 13);
    G.line(ctx, [[1470, 150], [1470, 530]], { lw: 6, seed: 14 });
    G.rrect(ctx, 180, 240, 220, 160, 8, { fill: '#E8718D', lw: 5, seed: 15 }); // a poster
    G.star(ctx, 290, 320, 40, { fill: '#F7C948', seed: 16 });
    floor(ctx, 860, '#C9A27A', 'rgba(90,50,20,0.18)');
    // the bed
    G.rrect(ctx, 260, 640, 900, 200, 20, { fill: '#5C7EB8', lw: 5, seed: 17, hatch: { color: 'rgba(0,0,0,0.12)', gap: 12 } });
    G.rrect(ctx, 220, 520, 60, 360, 16, { fill: '#8A5A3B', lw: 5, seed: 18 });
    G.rrect(ctx, 300, 600, 200, 80, 30, { fill: '#F4F1EA', lw: 5, seed: 19 });
    const awake = t >= T(1);
    const sx = awake ? 0 : 0;
    Ch.person(ctx, {
      x: 560 + sx, y: 700, s: 1.0, pose: 'sit', style: CAST.leo, seed: 100,
      eyes: awake ? (t < T(2) ? 'wide' : 'happy') : 'sleep', mouth: awake ? (t < T(2) ? 'o' : 'grin') : 'sleep',
      brows: awake ? 'up' : 'neutral', blanket: awake ? 0 : 1, look: awake ? Math.sin(t * 2) * 0.6 : 0,
      gesture: t >= T(2) ? 'cheer' : null,
    });
    if (!awake) G.text(ctx, 'z z z', 700, 520 - (t % 1) * 30, { size: 60, color: '#5C7EB8', alpha: 0.8 });
    // sparkles around his head when the power switches on
    if (t >= T(1)) for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + t * 1.5, r = 170 + Math.sin(t * 4 + i) * 12;
      G.star(ctx, 560 + Math.cos(a) * r, 380 + Math.sin(a) * r * 0.6, 18 * clamp((t - T(1)) * 3), { fill: '#F7C948', seed: 30 + i });
    }
    // the title
    const k = stamp(t, ev.title);
    if (k > 0) {
      ctx.save(); ctx.translate(1340, 690); ctx.scale(k, k); ctx.rotate(-0.04);
      G.text(ctx, 'WHAT IF…', 0, 0, { size: 150, align: 'center', fam: 'Bungee', weight: 400, color: '#E0703E', stroke: INK, strokeW: 12 });
      ctx.restore();
      G.text(ctx, "you could hear everyone's thoughts?", 1340, 790, { size: 50, align: 'center', color: INK, alpha: clamp((t - T(1, 1)) * 3) });
    }
  }

  // ---------- 2. the kitchen: the cat's only thought ----------
  function kitchen(ctx, t) {
    G.bg(ctx, '#DDEBEA');
    for (let i = 0; i < 6; i++) G.rrect(ctx, 80 + i * 300, 140, 260, 200, 10, { fill: '#F4F1EA', lw: 5, seed: 40 + i });
    G.rrect(ctx, 60, 560, 1800, 60, 8, { fill: '#B9532A', lw: 5, seed: 47 });
    G.rrect(ctx, 80, 620, 1760, 300, 8, { fill: '#F4F1EA', lw: 5, seed: 48 });
    G.rrect(ctx, 1580, 260, 260, 360, 18, { fill: '#E8E1CF', lw: 5, seed: 49 }); // fridge
    floor(ctx, 920, '#E8D9BC', 'rgba(120,80,40,0.15)');
    const th = S.thoughts.cat;
    const laughing = t >= th[1].t + 0.3;
    Ch.person(ctx, { x: 640, y: 1000, s: 0.95, pose: 'stand', style: CAST.leo, seed: 100, gesture: laughing ? 'clap' : 'think', eyes: laughing ? 'happy' : 'normal', mouth: laughing ? 'grin' : 'smirk', look: 0.6 });
    // the bowl and the cat
    G.ellipse(ctx, 1300, 985, 70, 22, { fill: '#3D7A74', lw: 4, seed: 50 });
    Ch.cat(ctx, { x: 1150, y: 990, s: 1.3, color: '#E2A055', t, look: -0.4, happy: 0.2, meow: th.some((q) => t >= q.t && t < q.t + 0.5) ? 1 : 0 });
    thought(ctx, th[0].text, 1050, 520, 1140, 800, t, th[0].t, S.S.cat[1], { size: 54, seed: 3 });
    thought(ctx, th[1].text, 1420, 400, 1180, 790, t, th[1].t, S.S.cat[1], { size: 70, seed: 4, rot: 0.05 });
  }

  // ---------- 3. the bus: strangers think out loud ----------
  function scenery(ctx, t, x0, y0, w, h) {
    ctx.fillStyle = '#BFE0F2'; ctx.fillRect(x0, y0, w, h);
    const off = (t * 420) % 2400;
    for (let i = 0; i < 14; i++) {
      const bx = ((i * 190 - off) % 2400 + 2400) % 2400 - 200;
      const bh = 120 + G.rnd(i, 3) * 240;
      G.rrect(ctx, bx, y0 + h - bh, 150, bh + 20, 4, { fill: ['#8FA6C1', '#C9B79C', '#9DB59A', '#D2A98A'][i % 4], lw: 4, seed: 60 + i });
    }
    for (let i = 0; i < 8; i++) {
      const tx = ((i * 330 - off * 1.6) % 2640 + 2640) % 2640 - 200;
      G.ellipse(ctx, tx, y0 + h - 40, 60, 70, { fill: '#5E9E6E', lw: 4, seed: 80 + i });
    }
  }
  function busScene(ctx, t) {
    G.bg(ctx, '#DCE5EA');
    windowFrame(ctx, 80, 120, 1760, 430, () => scenery(ctx, t, 80, 120, 1760, 430), 90);
    for (const x of [520, 960, 1400]) G.line(ctx, [[x, 120], [x, 550]], { lw: 10, seed: x });
    for (const x of [300, 740, 1180, 1620]) { G.line(ctx, [[x, 40], [x, 90]], { lw: 5, seed: x + 1 }); G.ellipse(ctx, x, 110, 24, 24, { fill: null, lw: 6, seed: x + 2 }); }
    G.rrect(ctx, 40, 640, 1840, 140, 24, { fill: '#3D5A8C', lw: 5, seed: 95, hatch: { color: 'rgba(255,255,255,0.12)', gap: 14 } }); // seat backs
    floor(ctx, 940, '#5A5560', 'rgba(255,255,255,0.08)');
    G.rrect(ctx, 40, 770, 1840, 70, 14, { fill: '#4D6EA6', lw: 5, seed: 96 }); // the bench
    for (const x of [560, 1380]) G.line(ctx, [[x, 0], [x, 940]], { color: '#E2B33C', lw: 16, seed: x + 5 });
    const [q1, q2, q3] = S.thoughts.bus;
    const sway = Math.sin(t * 2.3) * 0.02;
    const embarrassed = t >= q2.t + 0.2 && t < q3.t;
    Ch.person(ctx, { x: 300, y: 790, s: 0.92, pose: 'sit', style: CAST.granny, seed: 200, rot: sway, eyes: t >= q1.t ? 'wide' : 'normal', mouth: 'flat', brows: t >= q1.t ? 'worried' : 'neutral' });
    Ch.person(ctx, { x: 760, y: 790, s: 0.95, pose: 'sit', style: CAST.leo, seed: 100, rot: sway, eyes: embarrassed ? 'normal' : 'happy', lookY: embarrassed ? 0.8 : 0, look: t >= q3.t ? 0.9 : t >= q1.t ? -0.8 : 0, mouth: embarrassed ? 'wavy' : 'smile', blush: embarrassed ? 0.9 : 0.2, sweat: embarrassed });
    Ch.person(ctx, { x: 1180, y: 790, s: 0.95, pose: 'sit', style: CAST.suit, seed: 300, rot: sway, gesture: 'phone', look: t >= q2.t ? -0.8 : 0, mouth: 'smirk' });
    Ch.person(ctx, { x: 1620, y: 790, s: 0.8, pose: 'sit', style: CAST.kid, seed: 400, rot: sway, eyes: t >= q3.t ? 'happy' : 'normal', mouth: t >= q3.t ? 'grin' : 'smile', knee: [Math.max(0, Math.sin(t * 9)) * 0.3, 0] });
    const end = S.S.bus[1] - 0.25;
    thought(ctx, q1.text, 400, 290, 310, 520, t, q1.t, end, { size: 54, seed: 5 });
    thought(ctx, q2.text, 1120, 230, 1180, 500, t, q2.t, end, { size: 54, seed: 6 });
    thought(ctx, q3.text, 1500, 400, 1610, 560, t, q3.t, end, { size: 54, seed: 7, rot: 0.04 });
  }

  // ---------- 4. the classroom: the teacher thinks the answers ----------
  function classroom(ctx, t) {
    G.bg(ctx, '#EADFC8');
    G.rrect(ctx, 420, 130, 1000, 400, 12, { fill: '#2F5D4A', lw: 7, seed: 110 });
    G.text(ctx, 'SURPRISE TEST', 920, 240, { size: 70, align: 'center', color: '#F4F1EA', fam: 'Bungee', weight: 400 });
    G.text(ctx, 'Q1: ?   Q2: ?   Q3: ?', 920, 360, { size: 54, align: 'center', color: '#F4F1EA' });
    // the wall clock: the hand jumps on every tick of the score
    const n = S.ticks.filter((x) => t >= x).length;
    G.ellipse(ctx, 1660, 250, 100, 100, { fill: '#F4F1EA', lw: 7, seed: 111 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; G.line(ctx, [[1660 + Math.cos(a) * 78, 250 + Math.sin(a) * 78], [1660 + Math.cos(a) * 90, 250 + Math.sin(a) * 90]], { lw: 4, seed: 120 + i }); }
    const a = -Math.PI / 2 + n * (Math.PI * 2 / 60) * 3;
    G.line(ctx, [[1660, 250], [1660 + Math.cos(a) * 80, 250 + Math.sin(a) * 80]], { color: '#C8553D', lw: 5, seed: 140 });
    G.line(ctx, [[1660, 250], [1660, 190]], { lw: 7, seed: 141 });
    floor(ctx, 900, '#C9A27A', 'rgba(90,50,20,0.15)');
    // the teacher
    const th = S.thoughts.exam[0];
    Ch.person(ctx, { x: 1300, y: 960, s: 0.95, pose: 'stand', style: CAST.teacher, seed: 500, gesture: t >= th.t ? 'think' : 'akimbo', eyes: 'normal', mouth: 'flat', look: -0.6 });
    thought(ctx, th.text, 1330, 470, 1300, 600, t, th.t, S.S.exam[1] - 0.25, { size: 50, seed: 8 });
    // Leo at his desk
    const done = t >= ev.aplus;
    Ch.person(ctx, { x: 520, y: 820, s: 0.95, pose: 'sit', style: CAST.leo, seed: 100, gesture: done ? 'cheer' : t >= th.t + 0.5 ? 'typing' : 'think', eyes: done ? 'happy' : 'normal', mouth: done ? 'grin' : t >= th.t + 0.5 ? 'smirk' : 'wavy', look: t >= th.t && !done ? 0.9 : 0, brows: t >= th.t ? 'determined' : 'worried' });
    G.poly(ctx, [[180, 760], [880, 760], [860, 800], [200, 800]], { fill: '#B07A4A', lw: 5, seed: 150 });
    G.rrect(ctx, 220, 800, 620, 180, 8, { fill: '#C68E5A', lw: 5, seed: 151 });
    // the test paper: B, B, B appear as he writes, then the A+
    G.poly(ctx, [[380, 730], [700, 730], [720, 790], [360, 790]], { fill: '#FFFFFF', lw: 4, seed: 152 });
    const k = stamp(t, ev.aplus);
    if (k > 0) {
      ctx.save(); ctx.translate(800, 470); ctx.scale(k * 0.85, k * 0.85); ctx.rotate(-0.12);
      G.ellipse(ctx, 0, -40, 200, 150, { fill: 'rgba(255,255,255,0.92)', stroke: '#D6403A', lw: 12, seed: 160 });
      G.text(ctx, 'A+', 0, 20, { size: 200, align: 'center', fam: 'Bungee', weight: 400, color: '#D6403A' });
      ctx.restore();
      if (t >= ev.aplus) G.confetti(ctx, t, ev.aplus, { n: 90, seed: 9 });
    } else if (t >= th.t + 0.5) {
      const bs = Math.min(3, Math.floor((t - th.t - 0.5) / BEAT) + 1);
      for (let i = 0; i < bs; i++) G.text(ctx, 'B', 450 + i * 90, 782, { size: 50, align: 'center', fam: 'Bungee', weight: 400, color: '#2F5D4A' });
    }
  }

  // ---------- 5. the city: a million voices ----------
  function skyline(ctx) {
    for (let i = 0; i < 12; i++) {
      const x = i * 170 - 40, h = 300 + G.rnd(i, 9) * 380, col = ['#8FA6C1', '#B7A48C', '#7C8FA8', '#C9B79C'][i % 4];
      G.rrect(ctx, x, 780 - h, 160, h + 20, 6, { fill: col, lw: 5, seed: 600 + i });
      for (let r = 0; r < Math.floor(h / 70) - 1; r++) for (let c = 0; c < 3; c++) G.rrect(ctx, x + 22 + c * 44, 820 - h + r * 70, 26, 36, 3, { fill: G.rnd(i, r, c) > 0.6 ? '#F7E3A1' : '#5B6B80', lw: 2, seed: 700 + i * 50 + r * 3 + c });
    }
  }
  function city(ctx, t) {
    G.bg(ctx, '#CFE3EE');
    skyline(ctx);
    floor(ctx, 780, '#B8B2A6', 'rgba(0,0,0,0.1)');
    G.rrect(ctx, -40, 960, W + 80, 140, 0, { fill: '#5A5560', lw: 5, seed: 650 });
    // the crowd walks past both ways
    const t0 = S.S.chaos[0];
    CROWD.forEach((st, i) => {
      const dir = i % 2 ? -1 : 1;
      const w = Ch.walk(t, { x0: dir > 0 ? -200 - i * 260 : W + 200 + i * 220, speed: dir * (230 + i * 20), t0, stride: 230 });
      const x = ((w.x % (W + 600)) + W + 600) % (W + 600) - 300;
      Ch.person(ctx, { x, y: 900 + (i % 3) * 30, s: 0.72, pose: 'walk', walk: w.walk, style: st, seed: 800 + i * 20, sx: dir, eyes: 'normal', mouth: 'flat' });
    });
    // Leo in the middle, overwhelmed
    const over = clamp((t - ev.chaos) / (T(16) - ev.chaos));
    Ch.person(ctx, { x: 960, y: 1010, s: 0.95, pose: 'stand', style: CAST.leo, seed: 100, gesture: t >= T(14) ? 'facepalm' : 'shrug', eyes: t >= T(15) ? 'closed' : 'wide', mouth: t >= T(15) ? 'wavy' : 'o', brows: 'worried', sweat: true, headRot: Math.sin(t * 9) * 0.06 * over });
    // the wall of thoughts
    for (const c of S.chaos) thought(ctx, c.text, c.x, c.y, 960, 560, t, c.t, ev.quiet - 0.05, { size: 44, rot: c.r, seed: 20 + c.seed });
  }

  // ---------- 6. the park: one quiet thought ----------
  function park(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, 800);
    g.addColorStop(0, '#F6C59A'); g.addColorStop(0.6, '#F3A27A'); g.addColorStop(1, '#E7866E');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    G.ellipse(ctx, 1500, 520, 120, 120, { fill: '#FCE6A8', lw: 4, seed: 900 });
    G.poly(ctx, [[-60, 660], [500, 560], [1100, 640], [1600, 560], [1980, 620], [1980, 1140], [-60, 1140]], { fill: '#7FA36A', lw: 5, seed: 901, hatch: { color: 'rgba(0,0,0,0.1)', gap: 10 } });
    G.rrect(ctx, 260, 300, 60, 560, 14, { fill: '#7A4E32', lw: 5, seed: 902 });
    for (let i = 0; i < 5; i++) G.ellipse(ctx, 290 + Math.cos(i * 1.3) * 140, 280 + Math.sin(i * 1.7) * 90, 150, 120, { fill: '#5E9E6E', lw: 5, seed: 910 + i });
    // the bench
    G.rrect(ctx, 600, 690, 760, 40, 10, { fill: '#9B6A44', lw: 5, seed: 920 });
    G.rrect(ctx, 600, 790, 760, 36, 10, { fill: '#9B6A44', lw: 5, seed: 921 });
    for (const x of [640, 1300]) G.rrect(ctx, x, 820, 26, 140, 6, { fill: '#4A3A30', lw: 4, seed: 922 + x });
    const th = S.thoughts.friend[0];
    const warm = t >= T(19, 2);
    Ch.person(ctx, { x: 840, y: 800, s: 0.95, pose: 'sit', style: CAST.leo, seed: 100, eyes: t < th.t ? 'closed' : 'happy', mouth: warm ? 'smile' : 'flat', look: t >= th.t ? 0.9 : 0, blush: warm ? 0.7 : 0.1 });
    Ch.person(ctx, { x: 1130, y: 800, s: 0.95, pose: 'sit', style: CAST.zara, seed: 600, look: -0.9, eyes: 'normal', mouth: warm ? 'smile' : 'flat', brows: warm ? 'neutral' : 'worried' });
    thought(ctx, th.text, 1250, 330, 1140, 520, t, th.t, S.S.friend[1] - 0.2, { size: 54, seed: 12 });
    if (warm) for (let i = 0; i < 3; i++) { const p = ((t - T(19, 2)) * 0.5 + i / 3) % 1; G.heart(ctx, 980 + Math.sin(p * 9 + i) * 40, 520 - p * 260, 0.6 * (1 - p)); }
  }

  // ---------- 7. the end card: next episode ----------
  function endCard(ctx, t) {
    G.bg(ctx, '#1F2A44');
    G.rays(ctx, 960, 560, { n: 32, r0: 120, r1: 1500, color: 'rgba(242,184,75,0.22)', lw: 22, seed: 950, spin: (t - ev.end) * 0.25 });
    G.text(ctx, 'NEXT EPISODE', 960, 170, { size: 50, align: 'center', color: '#F2B84B', fam: 'Bungee', weight: 400 });
    const k = stamp(t, ev.end);
    if (k > 0) {
      ctx.save(); ctx.translate(960, 300); ctx.scale(k, k); ctx.rotate(-0.03);
      G.text(ctx, 'WHAT IF YOU COULD', 0, 0, { size: 90, align: 'center', fam: 'Bungee', weight: 400, color: '#F4F1EA', stroke: INK, strokeW: 10 });
      G.text(ctx, 'PAUSE TIME?', 0, 120, { size: 130, align: 'center', fam: 'Bungee', weight: 400, color: '#E0703E', stroke: INK, strokeW: 12 });
      ctx.restore();
    }
    // Leo frozen mid-jump next to a stopped clock
    Ch.person(ctx, { x: 700, y: 960 - 70, s: 0.85, pose: 'stand', style: CAST.leo, seed: 100, gesture: 'cheer', eyes: 'happy', mouth: 'grin', rot: -0.08 });
    G.ellipse(ctx, 1230, 690, 120, 120, { fill: '#F4F1EA', lw: 8, seed: 960 });
    G.line(ctx, [[1230, 690], [1230, 600]], { lw: 8, seed: 961 }); G.line(ctx, [[1230, 690], [1295, 720]], { lw: 8, seed: 962 });
    G.rrect(ctx, 1190, 540, 80, 30, 8, { fill: '#C8553D', lw: 5, seed: 963 });
    const p = UI.pop(t, T(22, 2));
    if (p > 0) { ctx.save(); ctx.translate(1230, 900); ctx.scale(p, p); UI.pill(ctx, -150, -45, 'SUBSCRIBE', { size: 44, h: 90, bg: '#D6403A', fg: '#FFFFFF' }); ctx.restore(); }
  }

  const film = Shots.film([
    { at: 0, draw: bedroom, cam: Shots.push(1, 1.05) },
    { at: ev.cat, draw: kitchen, in: 'whip', cam: Shots.push(1.04, 1) },
    { at: ev.bus, draw: busScene, in: 'cut', cam: Shots.handheld(5) },
    { at: ev.exam, draw: classroom, in: 'whip', cam: Shots.push(1, 1.06) },
    { at: ev.chaos, draw: city, in: 'flash', cam: (s) => { const a = 3 + s.u * 14; return { x: U.noise1(s.t * 25, 1) * a, y: U.noise1(s.t * 25, 2) * a, zoom: 1 + s.u * 0.08 }; } },
    { at: ev.quiet, draw: park, in: 'cut', cam: Shots.push(1, 1.07) },
    { at: ev.end, draw: endCard, in: 'flash' },
  ]);

  Studio.film({
    fadeOut: 1,
    async init() { VO = await Studio.loadJSON('out/voice.json'); SUBS = Subs.fromVoice(VO, { maxWords: 6 }); },
    draw(ctx, t) {
      film(ctx, t);
      Subs.draw(ctx, t, SUBS, { style: 'pop', size: 54 });
    },
  });
})();
