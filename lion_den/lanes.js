'use strict';
// Music map (reference track, 129 BPM):
// 0-2.03 hook | 2.03 DROP | 15.0-16.5 quiet | 16.5 back | 20.5-23.0 sad break | 23.0 DROP 2 | 29.5-31.5 build | 31.5 final | 34 end
const LS = 2.03; // lanes start
const RED = '#ff3b4f';
const RIDE_DX = -60, RIDE_GY = 98; // stick on lion back (scaled px)

function wolfAt(t, segs) { return seg(t, segs); }

const LANES = [
  // ---------------- DISCIPLINE ----------------
  {
    name: 'DISCIPLINE', color: '#ff9a2a',
    m: [[LS, 0], [4.6, 7], [5.4, 8.5], [9.0, 20], [10.2, 23], [15.0, 40], [16.5, 43], [21.0, 63], [21.6, 66], [25.8, 66.4], [26.1, 69], [33.2, 100]],
    act: [[0, 15.0, 'dig'], [15.0, 16.5, 'shh'], [16.5, 21.6, 'dig'], [21.6, 25.8, 'chip'], [25.8, 33.2, 'dig'], [33.2, 99, 'proud']],
    duck: [[7.15, 7.6], [18.55, 19.0], [31.55, 32.0]],
    wolf: [[0, 4.6, 'sleep'], [4.6, 5.3, 'wake'], [5.3, 7.2, 'chase'], [7.2, 7.6, 'swipe'], [7.6, 11.9, 'chase'], [11.9, 12.2, 'bite'], [12.2, 15.0, 'chase'], [15.0, 16.5, 'sniff'],
      [16.5, 18.6, 'chase'], [18.6, 18.95, 'swipe'], [18.95, 21.6, 'chase'], [21.6, 23.0, 'yawn'], [23.0, 25.8, 'sit'], [25.8, 28.8, 'chase'], [28.8, 29.1, 'bite'], [29.1, 31.6, 'chase'], [31.6, 31.95, 'swipe'], [31.95, 33.2, 'chase'], [33.2, 99, 'shock']],
    follow: [[4.6, 0], [5.6, 1]],
    gap: [[5.4, 215], [15.0, 210], [15.6, 330], [16.4, 330], [17.4, 212], [21.6, 212], [23.0, 260], [25.8, 260], [26.6, 212], [33.2, 212]],
    hat: 'hardhat', prop: 'pick', face: 'determined', lamp: true,
    ice: { cracks: [[21.6, 0], [25.8, 1]], broke: 25.85 },
    finish: 33.2,
    cap: [[2.2, "SHH... THE KING\n*IS SLEEPING.*"], [4.7, '...NOT *ANYMORE.*'], [6.0, '*KEEP* DIGGING.'], [7.3, '*MISSED.*'], [8.5, 'NO *PANIC.*'], [9.6, 'STEAK?\n*NO THANKS.*'],
      [11.0, 'EYES ON\nTHE *GOAL.*'], [12.3, '*MISSED* AGAIN.'], [13.7, 'ONE MORE\n*METER.*'], [15.05, '*SHHH...*'], [16.7, 'BACK TO\n*WORK.*'], [18.7, '*TOO SLOW,*\nKITTY.'],
      [20.2, '*NO DAYS* OFF.'], [21.8, '*ROCK?*\nSTILL DIG.'], [23.2, "HE'S *SLEEPY.*"], [24.4, 'ONE HIT\nAT A *TIME.*'], [25.95, '*CRACK.*'], [27.2, 'SAME PACE.\nEVERY *DAY.*'],
      [28.9, '*NOPE.*'], [30.2, 'ALMOST\n*THERE.*'], [31.7, '*DODGED.*'], [33.3, '...RIGHT ON\n*TIME.*']],
    fx: [[4.6, 'dust', 'wolfHead'], [7.25, 'claws', 'overStick'], [11.95, 'impact', 'behindStick'], [18.65, 'claws', 'overStick'], [28.85, 'impact', 'behindStick'], [31.65, 'claws', 'overStick'], [33.2, 'flash', '#ffffff', .35]],
  },
  // ---------------- MOTIVATION -> BEAST MODE ----------------
  {
    name: 'MOTIVATION', color: '#3fa9ff', zoom: [[3.45, 0], [4.9, .1], [4.95, 0]], altName: 'BEAST MODE', altColor: '#ff8a1a', altAt: 23.0,
    m: [[LS, 0], [3.5, 1], [5.4, 1], [9.4, 22], [11.6, 22.5], [15.0, 38], [16.5, 39], [19.2, 47], [20.4, 0], [23.6, 0], [33.2, 100]],
    act: [[0, 3.5, 'chug', { prop: 'can' }], [3.5, 4.95, 'selfie', { prop: 'phone' }], [4.95, 5.4, 'scared'], [5.4, 9.4, 'dig', { rate: 4.6 }], [9.4, 10.5, 'eat', { prop: 'honey' }],
      [10.5, 11.6, 'tug', { prop: 'honey' }], [11.6, 15.0, 'dig', { rate: 3.8 }], [15.0, 16.5, 'hug', { prop: 'pup' }], [16.5, 17.0, 'scared'], [17.0, 19.2, 'dig', { rate: 4.8 }],
      [19.2, 20.4, 'dragged'], [20.4, 21.8, 'lieSad'], [21.8, 22.5, 'getup'], [22.5, 23.0, 'howl'], [23.0, 23.6, 'power'], [23.6, 33.2, 'ride'], [33.2, 99, 'rideCheer']],
    wolf: [[0, 4.95, 'sleep'], [4.95, 5.5, 'wake'], [5.5, 9.4, 'chase'], [9.4, 10.5, 'eat'], [10.5, 11.6, 'tug'], [11.6, 15.0, 'chase'], [15.0, 16.5, 'sniff'], [16.5, 17.0, 'roar'],
      [17.0, 19.2, 'chase'], [19.2, 19.45, 'bite'], [19.45, 20.4, 'drag'], [20.4, 22.5, 'snap'], [22.5, 23.0, 'shock'], [23.0, 23.6, 'confused'], [23.6, 33.2, 'dig'], [33.2, 99, 'happy']],
    follow: [[4.95, 0], [5.6, 1]],
    gap: [[5.6, 215], [9.3, 215], [9.6, 165], [11.6, 165], [12.2, 212], [15.0, 212], [15.3, 300], [16.4, 300], [17.0, 212], [19.15, 205], [19.45, 168], [20.4, 168], [21.8, 200], [23.6, 200]],
    ride: [23.6, 99],
    hat: 'cap', prop: 'shovel', face: 'happy',
    ice: { cracks: [[29.8, 0], [29.95, 1]], broke: 29.96 },
    finish: 33.2,
    cap: [[2.15, "DAY ONE!\nLET'S *GOOO!*"], [3.6, 'PUMP-UP\n*PLAYLIST!*'], [5.0, '...TOO\n*LOUD?*'], [6.7, 'NEW\n*MOTIVATION!*'], [8.1, '*SO* MOTIVATED!'], [9.5, 'OOH,\n*STEAK!*'], [10.6, '*MINE!*'],
      [12.4, 'WHO NEEDS\n*SLEEP?*'], [13.7, "...I'M\n*TIRED.*"], [15.05, 'AWWW!\nA *CUB!*'], [16.55, '...HI *MOM.*'], [19.25, 'MY *STREAK!!*'], [20.6, "...I'LL START\n*MONDAY.*"], [21.9, '...NO.'],
      [22.5, '*ROOOAR!*'], [23.1, '*BEAST*\nMODE!'], [25.2, "WHO'S THE\n*KING* NOW?"], [26.6, 'NOTHING CAN\n*STOP* US!'], [28.0, 'GO, *KITTY!*'], [29.3, 'BREAKING\n*THROUGH!*'], [30.6, 'FULL *SEND!*'],
      [31.9, '*100%* FOCUS!'], [33.3, 'SEE YOU\n*TOMORROW.*']],
    fx: [[4.95, 'dust', 'wolfHead'], [11.55, 'honey', 'stickHand'], [19.2, 'impact', 'stick'], [19.2, 'blood', 'stick'], [19.2, 'flash', '#ff1f3a', .45], [19.2, 'shake', 9, .5],
      [23.0, 'flash', '#ff8a1a', .7], [23.0, 'shake', 10, .6], [23.0, 'ring', 'stick'], [33.2, 'flash', '#ffffff', .35]],
  },
  // ---------------- OBSESSION ----------------
  {
    name: 'OBSESSION', color: '#ff3b4f', zoom: [[26.0, 0], [26.3, .04], [34, .05]],
    m: [[LS, 0], [6.0, 15], [6.45, 15.6], [10.6, 30], [14.0, 42], [16.5, 47], [20.8, 63], [21.2, 66], [22.8, 66.4], [22.9, 69], [26.3, 83], [34, 83]],
    act: [[0, 21.2, 'punch'], [21.2, 22.35, 'punch', { rate: 9 }], [22.35, 22.9, 'headbutt'], [22.9, 26.3, 'punch'], [26.3, 32.3, 'hugged'], [32.3, 99, 'hugged', { calm: 1 }]],
    wolf: [[0, 3.2, 'sleep'], [3.2, 3.8, 'wake'], [3.8, 6.0, 'chase'], [6.0, 6.45, 'hold'], [6.45, 11.8, 'chase'], [11.8, 12.15, 'swipe'], [12.15, 14.0, 'chase'], [14.0, 16.5, 'sniff'],
      [16.5, 26.15, 'chase'], [26.15, 28.6, 'hug'], [28.6, 99, 'standSleep']],
    follow: [[3.2, 0], [3.9, 1]],
    gap: [[3.9, 215], [5.95, 215], [6.05, 168], [6.45, 168], [6.9, 212], [14.0, 212], [14.3, 250], [16.4, 250], [17.0, 212], [26.0, 212], [26.3, 98]],
    hat: 'headband', prop: null, face: 'crazy', stripes: '#e8162e',
    ice: { cracks: [[21.2, 0], [22.85, 1]], broke: 22.9 },
    hugAt: 26.3,
    cap: [[2.2, 'FASTER.\n*FASTER.*'], [3.4, '...WHO\n*CARES.*'], [4.8, '*DIG.* DIG. DIG.'], [6.1, '*BUSY.*'], [7.4, "LET GO.\nI'M *WORKING.*"], [8.8, '*JUICY.*'], [10.3, "DON'T\n*STOP.*"],
      [12.0, 'JUST A\n*SCRATCH.*'], [14.3, 'NEW\n*BACKPACK.*'], [15.8, 'HE CAN\n*STAY.*'], [17.4, 'MORE. *MORE!*'], [19.0, '*FASTER!!*'], [20.2, 'NO *BREAKS.*'], [21.3, '*PUNCH* HARDER!'],
      [22.4, 'USING MY\n*HEAD.*'], [24.2, '*NOTHING*\nSTOPS ME.'], [26.45, '...UH *OH.*'], [27.5, '*LION* HUG.'], [28.8, '...LET ME\n*DIG.*'], [30.4, "HE'S\n*ASLEEP.*"], [32.3, '...*WARM*\nTHOUGH.']],
    fx: [[3.2, 'dust', 'wolfHead'], [6.02, 'impact', 'stickArm'], [6.02, 'blood', 'stickArm'], [11.85, 'claws', 'onStick'], [11.85, 'blood', 'stick'], [11.85, 'shake', 6, .3],
      [22.9, 'shake', 8, .4], [26.3, 'impact', 'stick'], [26.3, 'shake', 7, .4], [26.3, 'flash', '#ffffff', .3]],
  },
  // ---------------- LUCK ----------------
  {
    name: 'LUCK', color: '#b27bff', zoom: [[3.3, 0], [5.55, .16], [5.62, 0], [27.0, 0], [34, .08]],
    m: [[LS, 0], [5.6, 0], [9.4, 22], [10.0, 25], [11.0, 26], [14.8, 38], [16.5, 39], [17.3, 39], [20.5, 46], [23.0, 47], [27.0, 65], [34, 65]],
    act: [[0, 3.4, 'walk'], [3.4, 5.6, 'nap'], [5.6, 9.4, 'rideHold'], [9.4, 10.0, 'fly'], [10.0, 11.0, 'eat', { prop: 'honey' }], [11.0, 14.8, 'spoon'], [14.8, 16.5, 'lie'],
      [16.5, 17.2, 'throw', { prop: 'honey' }], [17.2, 20.5, 'spoon'], [20.5, 23.0, 'pet'], [23.0, 27.0, 'ride'], [27.0, 31.5, 'sitChill'], [31.5, 99, 'nap']],
    wolf: [[0, 5.6, 'sleep'], [5.6, 6.0, 'wake'], [6.0, 9.4, 'carry', { eyes: 'shock' }], [9.4, 16.5, 'eat'], [16.5, 17.2, 'chase'], [17.2, 18.6, 'chase'], [18.6, 20.5, 'chase'], [20.5, 23.0, 'happy'],
      [23.0, 27.0, 'carry'], [27.0, 31.5, 'sit'], [31.5, 99, 'sleep']],
    hat: 'clover', prop: 'spoon', face: 'happy',
    cap: [[2.3, 'FLUFFY\n*PILLOW!*'], [3.6, '...SO\n*COMFY.*'], [5.65, "WAIT. PILLOWS\n*DON'T MOVE.*"], [7.3, 'LION\n*TAXI!*'], [8.5, 'LEFT! *LEFT!*'], [10.0, 'FREE\n*STEAK!*'], [11.6, '*SPOON* POWER.'],
      [13.1, '*YUM.*'], [14.9, 'IT *TICKLES!*'], [16.6, '*FETCH!*'], [18.2, '*EASY.*'], [19.6, "HE'S *BACK!*"], [21.0, 'GOOD\n*KITTY!*'], [23.4, "WE'RE BEST\n*FRIENDS!*"], [25.4, '*WHEEE!*'],
      [27.3, "...WHY'D WE\n*STOP?*"], [29.4, 'WE LIVE\nHERE *NOW.*'], [31.7, '*NAP* TIME.']],
    fx: [[3.4, 'dust', 'stick'], [9.4, 'shake', 6, .3]],
  },
];

// ---------- per-lane state ----------
function laneState(i, t) {
  const L = LANES[i];
  const st = { L, t };
  st.m = kf(t, L.m);
  const front = digFront(st.m);
  st.front = front;
  // stick default: at the dig face
  let sx = front - 40, sgy = GR, sdir = 1;
  const A = seg(t, L.act);
  st.act = A;
  let wseg = seg(t, L.wolf);
  st.wseg = wseg;
  let wx;
  if (L.follow) {
    const f = kf(t, L.follow, easeInOut);
    const gp = kf(t, L.gap || [[0, 215]]);
    wx = lerp(DEN_X, sx - gp, f);
  } else wx = DEN_X;
  let wdir = 1, wglow = null, wtint = null;
  // ---- lane specials ----
  if (i === 1) { // motivation
    if (t >= L.ride[0]) { wx = front - 150; sx = wx + RIDE_DX * WS / WS; }
    if (t >= L.altAt) wglow = '#ff8a1a';
  }
  if (i === 3) { // luck
    if (t < 3.4) { sx = lerp(front - 40, -30, clamp((t - LS) / (3.4 - LS))); sdir = -1; st.walkPh = -sx / 60; }
    else if (t < 5.6) { sx = DEN_X - 40; sgy = GR - 70 - Math.sin(t * 2.6) * 3; }
    else if (t < 9.4) { const e = clamp((t - 5.6) / .4); wx = lerp(DEN_X, front - 150, smooth(5.6, 9.4, t) * 0 + clamp((t - 5.9) / 3.5)); wx = Math.max(wx, DEN_X); wx = lerp(DEN_X, front - 150, clamp((t - 6.0) / 3.4)); sx = wx + RIDE_DX; sgy = GR - RIDE_GY * lerp(.6, 1, e); }
    else if (t < 10.0) { const k = (t - 9.4) / .6; const wx0 = digFront(22) - 150; wx = wx0; sx = lerp(wx0 + RIDE_DX, front - 40, k); sgy = GR - RIDE_GY - Math.sin(k * Math.PI) * 70 + k * RIDE_GY; }
    else if (t < 16.5) { wx = digFront(22) - 150; }
    else if (t < 17.2) { wx = lerp(digFront(22) - 150, sx - 230, clamp((t - 16.5) / .5)); }
    else if (t < 18.6) { wx = lerp(sx - 230, sx - 700, clamp((t - 17.2) / 1.4)); wdir = -1; }
    else if (t < 20.5) { wx = lerp(sx - 700, sx - 240, clamp((t - 18.6) / 1.9)); }
    else if (t < 23.0) { wx = sx - 225; }
    else if (t < 27.0) { const e = clamp((t - 23.0) / .4); wx = front - 150; sx = lerp(front - 40, wx + RIDE_DX, e); sgy = lerp(GR - 40, GR - RIDE_GY, e) - Math.sin(e * Math.PI) * 50; }
    else if (t < 31.5) { wx = front - 150; sx = wx + RIDE_DX; sgy = GR - RIDE_GY; }
    else { wx = front - 150; const e = easeInOut(clamp((t - 31.5) / .5)); sx = wx + RIDE_DX - 10 * e; sgy = GR - lerp(RIDE_GY, 72, e); }
    if (t >= 23.0 && t < 23.4) { /* hop on */ }
  }
  if (i === 2 && t >= L.hugAt) { const e = easeOut(clamp((t - L.hugAt) / .3)); sgy = GR - 34 * e; }
  // ride positions
  const riding = (i === 1 && t >= L.ride[0]) || (i === 3 && ((t >= 5.6 && t < 9.4) || (t >= 23.0 && t < 31.5)));
  if (riding && i === 1) { sgy = GR - RIDE_GY; }
  st.riding = riding;
  // duck overrides
  let act = A.a, lt = A.lt, k = A.k, ao = A.o;
  if (L.duck) for (const d of L.duck) if (t >= d[0] && t < d[1]) { act = 'duck'; lt = t - d[0]; k = (t - d[0]) / (d[1] - d[0]); }
  st.stick = { wx: sx, gy: sgy, dir: sdir, act, lt, k, o: ao };
  // wolf motion: gait from distance
  st.wolf = { wx, dir: wdir, a: wseg.a, lt: wseg.lt, k: wseg.k, o: wseg.o, glow: wglow, tint: wtint };
  return st;
}
// wolf x at time (for velocity)
function wolfVel(i, t) { const a = laneState(i, t - 1 / 30).wolf.wx, b = laneState(i, t).wolf.wx; return (b - a) * 30; }
