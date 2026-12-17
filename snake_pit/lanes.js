'use strict';
// Music map (reference track, 129 BPM):
// 0-2.03 hook | 2.03 DROP | 15.0-16.5 quiet | 16.5 back | 20.5-23.0 sad break | 23.0 DROP 2 | 29.5-31.5 build | 31.5 final | 34 end
const LS = 2.03; // lanes start
const RED = '#ff3b4f';
const CHARM = '#ff4fd8';
const CHARM_TINT = { line: '#24052e', dark: [86, 22, 110], mid: [168, 56, 206], light: [246, 160, 255], belly: [255, 214, 248], band: [255, 120, 226], hoodIn: [255, 196, 246], eye: '#fff0ff' };

const LANES = [
  // ---------------- DISCIPLINE ----------------
  {
    name: 'DISCIPLINE', color: '#ff9a2a',
    m: [[LS, 0], [4.6, 7], [5.4, 8.5], [9.0, 20], [10.2, 23], [15.0, 40], [16.5, 43], [21.0, 63], [21.6, 66], [25.8, 66.4], [26.1, 69], [33.2, 100]],
    act: [[0, 15.0, 'dig'], [15.0, 16.5, 'dig', { rate: 2.2 }], [16.5, 21.6, 'dig'], [21.6, 25.8, 'chip'], [25.8, 33.2, 'dig'], [33.2, 99, 'proud']],
    shades: [15.0, 16.6],
    duck: [[7.15, 7.6], [18.55, 19.0], [31.55, 32.0]],
    snake: [[0, 4.6, 'sleep'], [4.6, 5.3, 'wake'], [5.3, 7.15, 'chase'], [7.15, 7.55, 'strike'], [7.55, 11.9, 'chase'], [11.9, 12.2, 'bite'], [12.2, 15.0, 'chase'], [15.0, 16.5, 'hypno'],
      [16.5, 18.55, 'chase'], [18.55, 18.95, 'strike'], [18.95, 21.6, 'chase'], [21.6, 23.0, 'yawn'], [23.0, 25.8, 'coil'], [25.8, 28.8, 'chase'], [28.8, 29.1, 'bite'], [29.1, 31.55, 'chase'], [31.55, 31.95, 'strike'], [31.95, 33.2, 'chase'], [33.2, 99, 'shock']],
    follow: [[4.6, 0], [5.6, 1]],
    gap: [[5.4, 215], [15.0, 210], [15.6, 290], [16.4, 290], [17.4, 212], [21.6, 212], [23.0, 260], [25.8, 260], [26.6, 212], [33.2, 212]],
    hat: 'hardhat', prop: 'pick', face: 'determined', lamp: true,
    wall: { cracks: [[21.6, 0], [25.8, 1]], broke: 25.85 },
    finish: 33.2,
    cap: [[2.2, "SNAKES CAN'T\n*HEAR.* RIGHT?"], [4.7, '...THEY *CAN.*'], [6.0, '*KEEP* DIGGING.'], [7.3, '*DODGED.*'], [8.6, 'NO PANIC.\nJUST *PROGRESS.*'], [10.6, '*ONE* MORE METER.'],
      [12.0, '*MISSED* AGAIN.'], [13.6, 'STAY *FOCUSED.*'], [15.05, '*HYPNOSIS?*\nNOT TODAY.'], [16.7, 'BACK TO\n*WORK.*'], [18.7, '*DODGED.*\nAGAIN.'], [20.0, 'SAME PACE.\nEVERY *DAY.*'],
      [21.8, '*STONE?*\nSTILL DIG.'], [23.2, 'HE GOT\n*BORED.*'], [24.4, 'ONE HIT\nAT A *TIME.*'], [25.95, '*CRACK.*'], [27.2, 'NO *SHORTCUTS.*'], [28.9, '*NOPE.*'], [30.2, 'ALMOST\n*THERE.*'],
      [31.7, '*TOO SLOW.*'], [33.3, '...RIGHT ON\n*TIME.*']],
    fx: [[4.6, 'dust', 'snakeHead'], [7.3, 'swoosh', 'overStick'], [11.95, 'impact', 'behindStick'], [11.95, 'venom', 'behindStick'], [18.7, 'swoosh', 'overStick'], [28.85, 'impact', 'behindStick'],
      [28.85, 'venom', 'behindStick'], [31.7, 'swoosh', 'overStick'], [33.2, 'flash', '#ffffff', .35]],
  },
  // ---------------- MOTIVATION -> CHARMER MODE ----------------
  {
    name: 'MOTIVATION', color: '#3fa9ff', zoom: [[3.45, 0], [4.9, .1], [4.95, 0]], altName: 'CHARMER MODE', altColor: CHARM, altAt: 23.0,
    m: [[LS, 0], [3.5, 1], [5.4, 1], [9.4, 22], [11.1, 22.5], [15.0, 38], [16.5, 39], [19.2, 47], [20.4, 0], [23.6, 0], [33.2, 100]],
    act: [[0, 3.5, 'chug', { prop: 'can' }], [3.5, 4.95, 'selfie', { prop: 'phone' }], [4.95, 5.4, 'scared'], [5.4, 9.4, 'dig', { rate: 4.6 }], [9.4, 10.6, 'flex'], [10.6, 11.1, 'scared'],
      [11.1, 15.0, 'dig', { rate: 3.8 }], [15.0, 16.5, 'hug', { prop: 'baby' }], [16.5, 17.0, 'scared'], [17.0, 19.2, 'dig', { rate: 4.8 }], [19.2, 20.4, 'dragged'], [20.4, 21.8, 'lieSad'],
      [21.8, 22.4, 'getup'], [22.4, 23.6, 'flute', { prop: 'flute' }], [23.6, 33.2, 'rideFlute', { prop: 'flute' }], [33.2, 99, 'rideCheer']],
    snake: [[0, 4.95, 'sleep'], [4.95, 5.5, 'wake'], [5.5, 9.4, 'chase'], [9.4, 10.6, 'confused'], [10.6, 11.0, 'strike'], [11.0, 15.0, 'chase'], [15.0, 16.45, 'sniff'], [16.45, 17.0, 'hiss'],
      [17.0, 19.2, 'chase'], [19.2, 19.45, 'bite'], [19.45, 20.4, 'drag'], [20.4, 22.4, 'sniff'], [22.4, 23.6, 'charmed'], [23.6, 33.2, 'dig'], [33.2, 99, 'happy']],
    follow: [[4.95, 0], [5.6, 1]],
    gap: [[5.6, 215], [9.4, 215], [9.7, 190], [10.6, 190], [11.6, 212], [15.0, 212], [15.3, 300], [16.3, 300], [16.6, 225], [17.0, 212], [19.15, 205], [19.45, 168], [20.4, 168], [21.8, 205], [23.0, 205]],
    ride: [23.6, 99],
    hat: 'cap', prop: 'shovel', face: 'happy',
    wall: { cracks: [[29.8, 0], [29.95, 1]], broke: 29.96 },
    finish: 33.2,
    cap: [[2.15, "DAY ONE!\nLET'S *GOOO!*"], [3.6, 'PUMP-UP\n*PLAYLIST!*'], [5.0, '...TOO\n*LOUD?*'], [6.7, 'NEW\n*MOTIVATION!*'], [8.1, '*SO* MOTIVATED!'], [9.5, 'QUICK *FLEX.*'],
      [10.7, '*NOPE!*'], [12.4, 'WHO NEEDS\n*SLEEP?*'], [13.7, "...I'M\n*TIRED.*"], [15.05, 'AWWW!\nA *NOODLE!*'], [16.55, '...HI *MOM.*'], [19.25, 'MY *STREAK!!*'],
      [20.6, "...I'LL START\n*MONDAY.*"], [21.9, '...NO.'], [22.45, '*TODAY.*'], [23.1, '*SNAKE*\nCHARMER!'], [25.0, 'DIG, *NOODLE!*'], [26.6, 'NOTHING CAN\n*STOP* US!'],
      [28.0, '*FASTER!*'], [29.3, 'BREAKING\n*THROUGH!*'], [30.6, 'FULL *SEND!*'], [31.9, '*100%* FOCUS!'], [33.3, 'SEE YOU\n*TOMORROW.*']],
    fx: [[4.95, 'dust', 'snakeHead'], [10.75, 'swoosh', 'overStick'], [19.2, 'impact', 'stick'], [19.2, 'blood', 'stick'], [19.2, 'flash', '#ff1f3a', .45], [19.2, 'shake', 9, .5],
      [23.0, 'flash', CHARM, .7], [23.0, 'shake', 10, .6], [23.0, 'ring', 'stick'], [33.2, 'flash', '#ffffff', .35]],
  },
  // ---------------- OBSESSION ----------------
  {
    name: 'OBSESSION', color: '#ff3b4f', zoom: [[26.1, 0], [26.4, .1], [31.3, .1], [31.6, .02], [34, .1]],
    m: [[LS, 0], [6.0, 15], [6.45, 15.6], [10.6, 30], [14.0, 42], [16.5, 47], [20.8, 63], [21.2, 66], [22.8, 66.4], [22.9, 69], [26.4, 83], [28.4, 83], [31.4, 92], [32.1, 92], [34, 96]],
    act: [[0, 21.2, 'punch'], [21.2, 22.35, 'punch', { rate: 9 }], [22.35, 22.9, 'headbutt'], [22.9, 26.4, 'punch'], [26.4, 31.45, 'gone'], [31.45, 32.1, 'fly'], [32.1, 99, 'punch', { rate: 9 }]],
    snake: [[0, 3.2, 'sleep'], [3.2, 3.8, 'wake'], [3.8, 6.0, 'chase'], [6.0, 6.45, 'hold'], [6.45, 11.8, 'chase'], [11.8, 12.15, 'strike'], [12.15, 14.0, 'chase'], [14.0, 16.5, 'sniff'],
      [16.5, 26.0, 'chase'], [26.0, 26.5, 'swallow'], [26.5, 28.4, 'full'], [28.4, 31.4, 'fullDig'], [31.4, 31.75, 'spit'], [31.75, 99, 'dizzy']],
    follow: [[3.2, 0], [3.9, 1]],
    gap: [[3.9, 215], [5.95, 215], [6.05, 168], [6.45, 168], [6.9, 212], [14.0, 212], [14.3, 250], [16.4, 250], [17.0, 212], [26.0, 212], [26.3, 165]],
    hat: 'headband', prop: null, face: 'crazy', stripes: '#e8162e',
    wall: { cracks: [[21.2, 0], [22.85, 1]], broke: 22.9 },
    swallowed: [26.4, 31.45],
    cap: [[2.2, 'FASTER.\n*FASTER.*'], [3.4, '...WHO\n*CARES.*'], [4.8, '*DIG.* DIG. DIG.'], [6.1, '*BUSY.*'], [7.4, "LET GO.\nI'M *WORKING.*"], [8.6, 'NO TIME\nTO *EAT.*'],
      [10.3, "DON'T\n*STOP.*"], [12.0, 'JUST A\n*SCRATCH.*'], [14.3, 'NEW\n*SHOELACE.*'], [15.8, 'HE CAN\n*STAY.*'], [17.4, 'MORE. *MORE!*'], [19.0, '*FASTER!!*'], [20.2, 'NO *BREAKS.*'],
      [21.3, '*PUNCH* HARDER!'], [22.4, 'USING MY\n*HEAD.*'], [24.2, '*NOTHING*\nSTOPS ME.'], [26.55, '...*GULP.*'], [27.6, "IT'S *DARK*\nIN HERE."], [28.9, 'STILL\n*DIGGING.*'],
      [30.2, '*PUNCH!* PUNCH!'], [31.5, '*PTOO!*'], [32.4, '...*AGAIN.*']],
    fx: [[3.2, 'dust', 'snakeHead'], [6.02, 'impact', 'stickArm'], [6.02, 'blood', 'stickArm'], [11.85, 'impact', 'onStick'], [11.85, 'blood', 'stick'], [11.85, 'shake', 6, .3],
      [22.9, 'shake', 8, .4], [26.3, 'shake', 9, .45], [26.3, 'flash', '#ff1f3a', .4], [31.45, 'shake', 9, .4], [31.45, 'slime', 'snakeMouth'], [31.45, 'flash', '#b8ff5a', .3]],
  },
  // ---------------- LUCK ----------------
  {
    name: 'LUCK', color: '#b27bff', zoom: [[3.3, 0], [5.55, .16], [5.62, 0], [27.0, 0], [34, .08]],
    m: [[LS, 0], [5.6, 0], [9.4, 22], [10.0, 25], [11.0, 26], [14.8, 38], [16.5, 39], [17.3, 39], [20.5, 46], [23.0, 47], [27.0, 65], [34, 65]],
    act: [[0, 3.4, 'walk'], [3.4, 5.6, 'nap'], [5.6, 9.4, 'surf'], [9.4, 10.0, 'fly'], [10.0, 11.0, 'eat', { prop: 'coin' }], [11.0, 14.8, 'spoon'], [14.8, 16.5, 'lie'],
      [16.5, 17.2, 'throw', { prop: 'egg' }], [17.2, 20.5, 'spoon'], [20.5, 23.0, 'pet'], [23.0, 27.0, 'surf'], [27.0, 99, 'sitChill']],
    snake: [[0, 5.6, 'sleep'], [5.6, 6.0, 'wake'], [6.0, 9.4, 'carry', { eyes: 'shock' }], [9.4, 12.2, 'dizzy'], [12.2, 16.3, 'coil'], [16.3, 17.25, 'chase'], [17.25, 17.5, 'bite'],
      [17.5, 20.5, 'happy'], [20.5, 23.0, 'happy'], [23.0, 27.0, 'carry', { eyes: 'happy' }], [27.0, 31.5, 'coil'], [31.5, 99, 'happy']],
    hat: 'clover', prop: 'spoon', face: 'happy',
    cap: [[2.3, 'IS THIS A\n*BEANBAG?*'], [3.6, '...SO\n*COMFY.*'], [5.65, "WAIT. BEANBAGS\n*DON'T MOVE.*"], [7.3, "I'M *SURFING!*"], [8.5, 'LEFT! *LEFT!*'], [10.0, '*JACKPOT!*'],
      [11.6, '*SPOON* POWER.'], [13.1, '*EGGS?*'], [14.9, 'IT *TICKLES!*'], [16.6, '*CATCH!*'], [17.7, '*GULP.*'], [19.0, '...HE *LIKES* ME.'], [21.0, 'GOOD\n*NOODLE!*'],
      [23.4, "WE'RE BEST\n*FRIENDS!*"], [25.4, '*WHEEE!*'], [27.3, "...WHY'D WE\n*STOP?*"], [29.4, 'WE LIVE\nHERE *NOW.*'], [31.7, '*SLURP.*']],
    fx: [[3.4, 'dust', 'stick'], [9.4, 'shake', 6, .3], [9.4, 'dust', 'snakeHead'], [10.0, 'coins', 'stickHand']],
  },
];

// ---------- per-lane state ----------
function laneState(i, t) {
  const L = LANES[i];
  const st = { L, t };
  st.m = kf(t, L.m);
  const front = digFront(st.m);
  st.front = front;
  let sx = front - 40, sgy = GR, sdir = 1;
  const A = seg(t, L.act);
  st.act = A;
  const sseg = seg(t, L.snake);
  let wx;
  if (L.follow) {
    const f = kf(t, L.follow, easeInOut);
    const gp = kf(t, L.gap || [[0, 215]]);
    wx = lerp(DEN_X, sx - gp, f);
  } else wx = DEN_X;
  let wdir = 1, tint = null, seat = null; // seat: {kind:'head'|'surf'|'coil', k: 0..1 blend from ground}
  if (i === 1) {
    if (t >= 23.0 && t < 23.6) { const e = easeInOut(clamp((t - 23.0) / .6)); wx = lerp(sx - 205, front - 150, e); }
    if (t >= L.ride[0]) { wx = front - 150; seat = { kind: 'head', k: easeOut(clamp((t - 23.6) / .3)) }; }
    if (t >= 22.9) tint = CHARM_TINT;
  }
  if (i === 2) {
    if (t >= 26.5 && t < 31.4) wx = front - 150;
    else if (t >= 31.4) wx = lerp(digFront(92) - 150, digFront(92) - 280, easeOut(clamp((t - 31.4) / .5)));
    if (t >= 31.45 && t < 32.1) { const k = clamp((t - 31.45) / .65); const x0 = digFront(92) - 40; sx = x0; sgy = GR - Math.sin(k * Math.PI) * 70; }
  }
  if (i === 3) {
    const crash = digFront(22) - 150;
    if (t < 3.4) { sx = lerp(front - 40, DEN_X - 8, clamp((t - LS) / (3.4 - LS))); sdir = -1; st.walkPh = -sx / 60; }
    else if (t < 5.6) { sx = DEN_X - 40; sgy = GR - 66 - Math.sin(t * 2.6) * 3; }
    else if (t < 9.4) { wx = lerp(DEN_X, front - 150, clamp((t - 6.0) / 3.4)); seat = { kind: 'surf', k: easeOut(clamp((t - 5.6) / .4)), from: [DEN_X - 40, GR - 66] }; }
    else if (t < 10.0) { const k = (t - 9.4) / .6; wx = crash; const x0 = crash + 120; sx = lerp(x0, front - 40, k); sgy = GR - 110 - Math.sin(k * Math.PI) * 60 + k * 110; }
    else if (t < 16.3) { wx = crash; }
    else if (t < 17.25) { wx = lerp(crash, sx - 250, easeInOut(clamp((t - 16.3) / .95))); }
    else if (t < 23.0) { wx = sx - lerp(250, 228, clamp((t - 17.25) / 1)); }
    else if (t < 27.0) { wx = front - 150; seat = { kind: 'surf', k: easeOut(clamp((t - 23.0) / .4)), from: [front - 40, GR] }; }
    else { wx = front - 150; seat = { kind: 'head', k: easeOut(clamp((t - 27.0) / .3)), from: [front - 40, GR] }; }
  }
  st.seat = seat;
  st.riding = !!seat;
  let act = A.a, lt = A.lt, k = A.k, ao = A.o;
  if (L.duck) for (const d of L.duck) if (t >= d[0] && t < d[1]) { act = 'duck'; lt = t - d[0]; k = (t - d[0]) / (d[1] - d[0]); }
  st.stick = { wx: sx, gy: sgy, dir: sdir, act, lt, k, o: ao };
  st.snake = { wx, dir: wdir, a: sseg.a, lt: sseg.lt, k: sseg.k, o: sseg.o, tint };
  return st;
}
function snakeVel(i, t) { const a = laneState(i, t - 1 / 30).snake.wx, b = laneState(i, t).snake.wx; return (b - a) * 30; }
