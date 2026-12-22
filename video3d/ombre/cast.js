// Внешность персонажей (опции makeHero) и общие помощники постановки.
export const LOOK = {
  // Герой «Toi»: единственный с облаком-причёской + самый толстый контур (сразу находится в любом кадре)
  hero: { ink: .0085, hood: 0xff2a3a, hoodD: 0xd0102a, jog: 0x2a3a8a, sole: 0x2ad0ff },
  heroPack: { noPack: false, ink: .0085, hood: 0xff2a3a, hoodD: 0xd0102a, jog: 0x2a3a8a },
  // Noé, младший брат: каштановая «шапочка» волос, жёлтый дождевик, веснушки
  noe: { hair: 'bowl', hairCol: 0x7a3e14, hood: 0xffd21a, hoodD: 0xf0b000, jog: 0x2a7ae0, freckles: 1, sole: 0xff5a2a, eye: ['#1a3a8a', '#3a7ae0', '#a0d0ff'], ink: .006 },
  // мама: рыжий хвост, мятный свитер
  mom: { hair: 'pony', hairCol: 0xc2501a, tie: 0xff4a8a, hood: 0x2ad0a0, hoodD: 0x10a880, jog: 0x34345a, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#3a6a2a', '#5aa04a', '#b0e0a0'], headS: .78, tall: 1.14 },
  // папа-водитель: синяя форменная кепка, усы
  dad: { hair: 'short', hairCol: 0x4a3420, capCol: 0x1a4ac0, mustache: 0x4a3020, hood: 0x2a7af0, hoodD: 0x1a5ac0, jog: 0x26304a, skin: 0xf0c8a8, skinHex: '#f0c8a8', eye: ['#3a2010', '#6a4a30', '#a08060'], headS: .78, tall: 1.14 },
  // Inès: пышная афро-причёска, фиолетовая куртка
  ines: { hair: 'afro', hairCol: 0x24160e, hood: 0xb05aff, hoodD: 0x8a3ae0, jog: 0x26305a, skin: 0xc68a5e, skinHex: '#c68a5e', eye: ['#2a1608', '#5a3818', '#a07040'] },
  // дедушка: лысина с белыми боками, белые усы, очки, кардиган
  papi: { hair: 'bald', hairCol: 0xf4f4f4, mustache: 0xffffff, glasses: 0x3a2414, hood: 0xd8843a, hoodD: 0xb0642a, jog: 0x4a4a5a, skin: 0xf4cfb0, skinHex: '#f4cfb0', eye: ['#3a4a6a', '#6a8ab0', '#b0c8e0'], headS: .78, tall: 1.14 },
  // учительница: рыжие кудри, очки, жёлтый жакет
  prof: { hair: 'curly', hairCol: 0xb03a1a, glasses: 0x2a2a44, hood: 0xff5aa8, hoodD: 0xe03a88, jog: 0x3a3a5a, skin: 0xffe1c8, skinHex: '#ffe1c8', eye: ['#3a2010', '#7a4a20', '#c08a50'], headS: .78, tall: 1.14 },
};
export const KIDLOOKS = [
  { hair: 'short', hairCol: 0x2a1a10, hood: 0x3a7bd5, hoodD: 0x2a5aa5, jog: 0x6a5a40, skin: 0xe8b48c, skinHex: '#e8b48c', eye: ['#3a2010', '#7a4a20', '#c08a50'] },
  { hair: 'spiky', hairCol: 0xe0a030, hood: 0x44b05a, hoodD: 0x2f8a44, jog: 0x30364a, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#1d5a2a', '#3aa050', '#9fe0a0'] },
  { hair: 'pony', hairCol: 0x5a2a12, hood: 0xf08ac0, hoodD: 0xd06aa0, jog: 0x4a3a6a, skin: 0xffe1c8, skinHex: '#ffe1c8', eye: ['#5a2a8a', '#9a5ad0', '#d8b0ff'] },
  { hair: 'afro', hairCol: 0x111111, hood: 0xffb020, hoodD: 0xe09010, jog: 0x2a2a3a, skin: 0xc68a5e, skinHex: '#c68a5e', eye: ['#2a1608', '#5a3818', '#a07040'] },
  { hair: 'bun', hairCol: 0x2a1a10, hood: 0x8a62f0, hoodD: 0x6a42d0, jog: 0x30304a, skin: 0xe8b48c, skinHex: '#e8b48c', eye: ['#1a2a6a', '#3a5ad0', '#a0c0ff'] },
  { hair: 'curly', hairCol: 0x8a4a1a, hood: 0x22b8c8, hoodD: 0x1890a0, jog: 0x3a3a52, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#1a4a2a', '#2a9a5a', '#90e0b0'] },
  { hair: 'tails', hairCol: 0xe0b040, hood: 0xff7060, hoodD: 0xe05040, jog: 0x2a3a5a, skin: 0xffe1c8, skinHex: '#ffe1c8', eye: ['#1a3a8a', '#3a7ae0', '#a0d0ff'] },
  { hair: 'bowl', hairCol: 0x3a2214, hood: 0x5ac8ff, hoodD: 0x3aa0e0, jog: 0x2a2a30, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#3a2010', '#7a4a20', '#c08a50'] },
  { hair: 'short', hairCol: 0x111111, hood: 0xffd040, hoodD: 0xe0b020, jog: 0x5a3a2a, skin: 0xc68a5e, skinHex: '#c68a5e', eye: ['#2a1608', '#5a3818', '#a07040'] },
  { hair: 'spiky', hairCol: 0x2a1a10, hood: 0x3ad06a, hoodD: 0x20a850, jog: 0x2a2a40, skin: 0xe8b48c, skinHex: '#e8b48c', eye: ['#3a2010', '#7a4a20', '#c08a50'] },
];
export const SC = { kid: .92, hero: 1, noe: .78, adult: 1.3, ines: .97 };
