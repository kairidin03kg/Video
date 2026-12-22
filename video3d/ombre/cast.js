// Внешность персонажей (опции makeHero) и общие помощники постановки.
export const LOOK = {
  hero: {},
  heroPack: { noPack: false },
  noe: { hood: 0xffc233, hoodD: 0xe0a010, jog: 0x3a6ad0, eye: ['#1a3a8a', '#3a7ae0', '#a0d0ff'] },
  mom: { hair: 'bun', hairCol: 0x7a3a1a, hood: 0x5ac0a0, hoodD: 0x3aa080, jog: 0x3a3a5a, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#3a6a2a', '#5aa04a', '#b0e0a0'] },
  dad: { hair: 'short', hairCol: 0x5a4a3a, hood: 0x2a4a8a, hoodD: 0x1a3a6a, jog: 0x2a2a36, skin: 0xf0c8a8, skinHex: '#f0c8a8', eye: ['#3a2010', '#6a4a30', '#a08060'] },
  ines: { hair: 'tails', hairCol: 0x1a1210, hood: 0x9a5ae0, hoodD: 0x7a3ac0, jog: 0x2a2a44, skin: 0xc68a5e, skinHex: '#c68a5e', eye: ['#2a1608', '#5a3818', '#a07040'] },
  papi: { hair: 'short', hairCol: 0xeeeeee, hood: 0x8a5a3a, hoodD: 0x6a4a2a, jog: 0x4a4a50, skin: 0xf4cfb0, skinHex: '#f4cfb0', eye: ['#3a4a6a', '#6a8ab0', '#b0c8e0'] },
  prof: { hair: 'bun', hairCol: 0x4a4a52, hood: 0x8a9a3a, hoodD: 0x6a7a2a, jog: 0x3a3a3a, skin: 0xffe1c8, skinHex: '#ffe1c8', eye: ['#3a2010', '#7a4a20', '#c08a50'] },
};
export const KIDLOOKS = [
  { hair: 'short', hairCol: 0x2a1a10, hood: 0x3a7bd5, hoodD: 0x2a5aa5, jog: 0x6a5a40, skin: 0xe8b48c, skinHex: '#e8b48c', eye: ['#3a2010', '#7a4a20', '#c08a50'] },
  { hair: 'spiky', hairCol: 0xe0a030, hood: 0x44b05a, hoodD: 0x2f8a44, jog: 0x30364a, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#1d5a2a', '#3aa050', '#9fe0a0'] },
  { hair: 'tails', hairCol: 0x5a2a12, hood: 0xf08ac0, hoodD: 0xd06aa0, jog: 0x4a3a6a, skin: 0xffe1c8, skinHex: '#ffe1c8', eye: ['#5a2a8a', '#9a5ad0', '#d8b0ff'] },
  { hair: 'short', hairCol: 0x111111, hood: 0xffb020, hoodD: 0xe09010, jog: 0x2a2a3a, skin: 0xc68a5e, skinHex: '#c68a5e', eye: ['#2a1608', '#5a3818', '#a07040'] },
  { hair: 'bun', hairCol: 0x2a1a10, hood: 0x8a62f0, hoodD: 0x6a42d0, jog: 0x30304a, skin: 0xe8b48c, skinHex: '#e8b48c', eye: ['#1a2a6a', '#3a5ad0', '#a0c0ff'] },
  { hair: 'spiky', hairCol: 0x8a4a1a, hood: 0x22b8c8, hoodD: 0x1890a0, jog: 0x3a3a52, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#1a4a2a', '#2a9a5a', '#90e0b0'] },
  { hair: 'tails', hairCol: 0xe0b040, hood: 0xff7060, hoodD: 0xe05040, jog: 0x2a3a5a, skin: 0xffe1c8, skinHex: '#ffe1c8', eye: ['#1a3a8a', '#3a7ae0', '#a0d0ff'] },
  { hair: 'short', hairCol: 0x3a2214, hood: 0x5a6a7a, hoodD: 0x404e5c, jog: 0x2a2a30, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#3a2010', '#7a4a20', '#c08a50'] },
  { hair: 'bun', hairCol: 0x111111, hood: 0xffd040, hoodD: 0xe0b020, jog: 0x5a3a2a, skin: 0xc68a5e, skinHex: '#c68a5e', eye: ['#2a1608', '#5a3818', '#a07040'] },
  { hair: 'spiky', hairCol: 0x2a1a10, hood: 0xe8344a, hoodD: 0xc0223a, jog: 0x2a2a40, skin: 0xe8b48c, skinHex: '#e8b48c', eye: ['#3a2010', '#7a4a20', '#c08a50'] },
];
export const SC = { kid: .92, hero: 1, noe: .78, adult: 1.3, ines: .97 };
